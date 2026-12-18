<script setup>
import {computed, ref, watch, onBeforeUnmount, nextTick} from 'vue';
import {useRoute} from 'vue-router';
import {useAuthStore} from '../stores/auth';
import {useUiFlagsStore} from '../stores/uiFlags';
import {useI18n} from '../composables/useI18n';
import http,{getAccessToken,refreshSession,getSessionVersion} from '../api/http';
import ConsoleGlyph from '../components/ConsoleGlyph.vue';

defineEmits(['settings']);
const {locale}=useI18n(), tr=(ko,en)=>locale.value==='ko'?ko:en;
const flags=useUiFlagsStore(), auth=useAuthStore(), route=useRoute();
const isAdmin=computed(()=>auth.user?.role==='admin');
const query=ref(''),model=ref(''),thread=ref([]),pending=ref(false),notice=ref(''),input=ref(),transcript=ref();
const prompts=computed(()=>[
  [tr('도서 관리 API','Book API'),tr('도서 목록 조회와 새 도서 등록에 필요한 REST API와 예시 요청을 만들어 줘.','Design a book listing and registration API with example requests.')],
  [tr('SQL 작성','Write SQL'),tr('간식의 이름과 가격을 저장할 MariaDB 테이블과 조회 SQL을 작성해 줘.','Suggest a MariaDB schema and query for snack names and prices.')],
  [tr('테스트 설계','Plan tests'),tr('회원 가입 기능을 테스트할 때 정상과 오류 사례를 표로 정리해 줘.','Prepare success and error cases for a registration form.')]
]);
if(route.query.example==='books')query.value=prompts.value[0][1];
let active;
function stop(){active?.abort()}
onBeforeUnmount(stop);
watch(()=>flags.studioRevision,async ()=>{
  stop();
  try {
    const result=(await http.get('/api/admin/ai-studio/status')).data.data;
    model.value=result.model; notice.value='';
    if(!result.enabled)flags.aiAssistantEnabled=false;
  } catch {notice.value=tr('AI 설정을 확인할 수 없습니다.','Unable to load AI settings.')}
},{immediate:true});
function select(prompt){query.value=prompt;input.value?.focus()}
function reset(){thread.value=[];notice.value='';query.value='';input.value?.focus()}
async function scroll(force=false){
  const box=transcript.value;
  if(!box || (!force && box.scrollHeight-box.scrollTop-box.clientHeight>100))return;
  await nextTick();box.scrollTop=box.scrollHeight;
}
function sendKey(e){
  if(e.isComposing||e.shiftKey||e.keyCode===229)return;
  e.preventDefault();send();
}
async function send(){
  const text=query.value.trim();
  if(pending.value||!text||text.length>4000)return;
  const control=new AbortController(), {signal}=control;
  active=control;pending.value=true;notice.value='';query.value='';
  const user={role:'user',content:text};
  const messages=[user];
  for(let j=thread.value.length-1;j>0 && messages.length<11;j-=2){
    const pair=thread.value.slice(j-1,j+1);
    if(!pair[1].complete)continue;
    if([...messages,...pair].reduce((n,m)=>n+m.content.length,0)>30000)break;
    messages.unshift(...pair.map(({role,content})=>({role,content})));
  }
  thread.value.push(user,{role:'assistant',content:'',complete:false,model:model.value});
  const answer=thread.value.at(-1),version=getSessionVersion();
  scroll(true);
  try {
    const ask=()=>fetch('/api/admin/ai-studio/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+getAccessToken()},body:JSON.stringify({messages}),signal});
    let response=await ask();
    if(response.status===401 && version===getSessionVersion()){
      await refreshSession();
      if(version!==getSessionVersion())throw Error(tr('다시 로그인하세요.','Sign in again.'));
      response=await ask();
    }
    if(!response.ok||!response.body){
      const failure=await response.json().catch(()=>({}));
      throw Error(failure.message||tr('요청을 처리하지 못했습니다.','Could not process the request.'));
    }
    const reader=response.body.getReader(), decoder=new TextDecoder();
    let rest='';
    for(;;){
      const {value,done}=await reader.read(); if(done)break;
      rest+=decoder.decode(value,{stream:true});
      const rows=rest.split('\n');rest=rows.pop();
      for(const row of rows){
        if(!row.trim())continue;
        const e=JSON.parse(row);
        if(e.error)throw Error(e.error);
        if(e.text){answer.content+=e.text;scroll()}
        if(e.done)answer.complete=true;
      }
    }
    if(!answer.complete) throw Error(tr('연결이 종료됐습니다.','The connection closed early.'));
  }catch(e){
    notice.value=signal.aborted?tr('답변을 중지했습니다.','Response stopped.'):e.message;
    if(!answer.content){thread.value.splice(-2);query.value=text}
  }finally{
    active=undefined;pending.value=false;scroll(true);await nextTick();input.value?.focus();
  }
}
</script>
<template>
  <section class="studio">
    <header>
      <button v-if="isAdmin" class="model" @click="$emit('settings')">
        <i class="bi bi-sliders"></i>{{model || 'Ollama'}} <i class="bi bi-chevron-down"></i>
      </button>
      <span v-else>{{ model }}</span>
      <div class="actions">
        <RouterLink v-if="flags.mciLabEnabled && isAdmin" to="/controllers/integration-assistant" class="lab">{{tr('MCI 실습 도구','MCI lab')}} <i class="bi bi-arrow-up-right"/></RouterLink>
        <button class="renew" :disabled="pending" @click="reset"><i class="bi bi-pencil-square"></i> {{tr('새 대화','New chat')}}</button>
      </div>
    </header>
    <div ref="transcript" class="messages" role="log">
      <div v-if="!thread.length" class="welcome">
        <div class="spark"><ConsoleGlyph name="ai-studio"/></div>
        <h2>{{tr('무엇을 만들까요?','What would you like to build?')}}</h2>
        <p>{{tr('원하는 기능을 설명하면 API 구성과 코드 예시를 제안합니다.','Describe a feature to explore API designs and code examples.')}}</p>
        <div class="suggestions">
          <button v-for="p in prompts" :key="p[0]" @click="select(p[1])">{{p[0]}} <i class="bi bi-arrow-up-left"/></button>
        </div>
      </div>
      <div v-else class="dialogue">
        <article v-for="(m,i) in thread" :key="i" :class="m.role">
          <strong v-if="m.role==='assistant'"><ConsoleGlyph name="ai-studio"/>{{m.model}}</strong>
          <div v-if="m.content" class="body">{{m.content}}</div>
          <span v-else-if="pending" class="thinking">{{tr('답변을 준비하고 있습니다.','Preparing your answer…')}}</span>
        </article>
      </div>
    </div>
    <div class="composer">
      <div v-if="notice" class="notice" role="alert">
        {{notice}} <button v-if="isAdmin" @click="$emit('settings')">{{tr('연결 설정','Connection settings')}}</button>
      </div>
      <form @submit.prevent="send">
        <textarea ref="input" v-model="query" maxlength="4000" rows="2" :readonly="pending" :aria-label="tr('AI에게 질문','Ask AI')"
          :placeholder="tr('만들고 싶은 기능이나 궁금한 점을 입력하세요.','Describe a feature or ask a question.')" @keydown.enter="sendKey"></textarea>
        <button type="button" v-if="pending" :aria-label="tr('답변 중지','Stop')" @click="stop"><i class="bi bi-stop-fill"/></button>
        <button v-else type="submit" :disabled="!query.trim()" :aria-label="tr('질문 보내기','Send')"><i class="bi bi-arrow-up"/></button>
      </form>
      <small>{{tr('개인정보와 비밀번호는 입력하지 마세요.','Do not enter personal data or passwords.')}}</small>
    </div>
  </section>
</template>
<style scoped>
.studio{margin:0 auto;max-width:1140px;height:calc(100dvh - 135px);min-height:445px;display:flex;flex-direction:column;background:var(--bs-body-bg);border:1px solid var(--bs-border-color);border-radius:21px;color:var(--bs-body-color);overflow:hidden}
header,.actions,.model,.suggestions,.renew,.assistant strong{display:flex;align-items:center;gap:10px}
header{padding:17px 22px;justify-content:space-between;flex-wrap:wrap}
button,.lab{font:inherit;border:0;background:none;color:inherit;font-size:14px;font-weight:600}
button:disabled{opacity:.55}
.model,.renew,.lab,.suggestions button{border-radius:11px;padding:9px 13px}
.model{background:var(--bs-tertiary-bg);max-width:min(55vw,350px);overflow-wrap:anywhere}
.model i:last-child{font-size:11px}
.model i:first-child,.lab,.notice button,.assistant strong{color:var(--bs-primary)}
.renew,.suggestions button{border:1px solid var(--bs-border-color)}
button:hover:not(:disabled),.lab:hover{background:var(--bs-secondary-bg)}
.messages{flex:1;overflow:auto;overscroll-behavior:contain;min-height:0}
.welcome{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center}
.spark{width:58px;height:58px;display:grid;place-items:center;color:#fff;background:linear-gradient(140deg,#5488f3,#204dcc);border-radius:18px;box-shadow:0 8px 18px #2d5fd426}
.spark :deep(svg){height:32px;width:32px;margin:0}
.welcome h2{font-size:clamp(23px,2.3vw,33px);font-weight:760;letter-spacing:-.04em;margin:20px 0 10px}
.welcome p,.thinking,small{color:var(--bs-secondary-color)}
.suggestions{justify-content:center;flex-wrap:wrap;margin-top:12px}
.suggestions i{margin-left:5px;color:var(--bs-secondary-color)}
.composer,.dialogue{width:min(790px,94%);margin:0 auto}
.dialogue{padding:20px 5px}
article{margin-bottom:25px}
.assistant strong{font-size:13px;gap:2px;margin-bottom:8px}
.body{white-space:pre-wrap;line-height:1.75;overflow-wrap:anywhere}
.user{display:flex;justify-content:flex-end}
.user .body{padding:12px 18px;border-radius:17px 17px 3px 17px;background:var(--bs-primary-bg-subtle);max-width:85%}
.composer{padding:16px 4px;text-align:center}
form{display:flex;align-items:flex-end;gap:12px;padding:15px 16px;border:1px solid var(--bs-border-color);border-radius:18px;box-shadow:0 5px 25px #25478010;margin-bottom:9px}
form:focus-within{border-color:#4676df}
textarea{background:none;outline:none;border:0;resize:none;flex:1;color:inherit;min-width:0;padding:2px}
form button{width:39px;height:39px;background:#285dd9;color:white;display:grid;place-items:center;border-radius:50%;font-size:21px}
form button:hover:not(:disabled){background:#153f9e}
small{font-size:12px}
.notice{color:var(--bs-danger);font-size:14px;text-align:left;margin-bottom:8px}
@media(max-width:710px){.studio{height:calc(100dvh - 110px)}.welcome{padding:12px}header{padding:10px}.model,.renew,.lab,.suggestions button{font-size:12px;padding:7px}.actions{gap:1px}.welcome p{font-size:14px}}
</style>
