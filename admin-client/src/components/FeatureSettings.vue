<script setup>
import {computed, nextTick, onMounted, ref} from 'vue';
import http from '../api/http.js';
import {useUiFlagsStore} from '../stores/uiFlags';
import {useI18n} from '../composables/useI18n';
import BxpScopeEditor from './BxpScopeEditor.vue';
const props=defineProps({focusKey:String});
const emit=defineEmits(['saved','ai-tools']);
const flags=useUiFlagsStore();
const {locale,t}=useI18n();
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const toggles=ref([]), loading=ref(true), busy=ref(''), error=ref(''), feedback=ref('');
const pending=ref([]), models=ref([]), connection=ref({url:'',model:''}), original=ref('');
const bxpPolicy=ref(null);
let bxpEditor;
function setBxpEditor(editor) { bxpEditor=editor; }
const dirty=computed(()=>JSON.stringify([connection.value.url,connection.value.model])!==original.value);
const editableKeys={aiAssistantEnabled:'AI Studio',trace:'Request tracing',traceSampleGet:'Record anonymous GETs',logScanWorker:'Log search worker',logAdmin:'Admin logs',logSql:'SQL file logs',logInternal:'Diagnostic logs',backup:'Backup and restore',secureColumns:'Column encryption',ha:'High availability',mciGenerator:'EAI integration',mciSandbox:'MCI lab',remoteSupport:'Remote support',bxp:'BXP transport',autoInstall:'Install dependencies',autoBuild:'Build console',watchdog:'Watchdog',restartOnExit:'Restart on exit'};
const groups=computed(()=>[
  {title:tr('AI 작업실','AI Studio'),items:toggles.value.filter(v=>v.key==='aiAssistantEnabled')},
  {title:'Enterprise',items:toggles.value.filter(v=>v.scope==='enterprise')},
  {title:tr('서버와 로그','Server and logging'),items:toggles.value.filter(v=>v.scope==='common' && v.key!=='aiAssistantEnabled')}
].filter(g=>g.items.length));
function status(d, refreshBxp=false) {
  toggles.value=d.items; pending.value=d.pendingRestart || [];
  // Saving another feature should leave unfinished BXP rules in place.
  if (refreshBxp || !bxpPolicy.value) {
    const {bxpScope,bxpPrefixes='',bxpRequired}=d;
    bxpPolicy.value={bxpScope,bxpPrefixes,bxpRequired};
  }
}
const message=e=>e.response?.data?.message || e.message;
function accept(c) {
  connection.value=c;original.value=JSON.stringify([c.url,c.model]);
}
async function init(){
  error.value='';loading.value=true;
  try{
    const [list,config]=await Promise.all([http.get('/api/admin/config/features'),http.get('/api/admin/ai-studio/status')]);
    status(list.data.data);accept(config.data.data);
  }catch(e){error.value=message(e)}
  finally{loading.value=false}
  if(props.focusKey && props.focusKey!=='aiAssistantEnabled') {
    await nextTick();
    document.getElementById('module-'+props.focusKey)?.scrollIntoView({block:'center',behavior:'instant'});
  }
}
async function change(it,enabled){
  if(busy.value)return;
  error.value=feedback.value='';
  const savingBxp=it.key==='bxp' && enabled;
  const rules=savingBxp ? bxpEditor?.prepare() : {};
  if(!rules)return;
  busy.value=it.key;
  try{
    const changeSet={[it.key]:enabled,...rules};
    const res=await http.put('/api/admin/config/features',changeSet);
    status(res.data.data,savingBxp);
    await flags.load();emit('saved');
  }catch(e){error.value=message(e)}
  finally{busy.value=''}
}
async function ollama(save){
  const request={url:connection.value.url.trim(),model:connection.value.model.trim()};
  busy.value=save?'save':'check';feedback.value=error.value='';
  try{
    if(save){
      const res=await http.put('/api/admin/ai-studio/settings',request);
      accept(res.data.data);flags.studioRevision++;emit('saved');
      feedback.value=tr('저장했습니다. 다음 대화부터 적용됩니다.','Saved for your next conversation.');
    }else{
      const res=await http.post('/api/admin/ai-studio/check',request);
      models.value=res.data.data.models;
      const found=models.value.some(m=>[request.model,request.model+':latest'].includes(m));
      feedback.value=found?tr('연결됨 · 모델 확인 완료','Connected · model available'):tr('연결됨 · 설치된 모델을 선택하세요.','Connected · choose an installed model.');
    }
  }catch(e){error.value=message(e)}
  finally{busy.value=''}
}
onMounted(init);
</script>
<template>
  <div class="features-pane">
    <div class="d-flex justify-content-between align-items-center">
      <h6 class="fw-bold mb-0">{{tr('기능 관리','Features')}}</h6>
      <small class="text-secondary">{{tr('서버 전체에 적용','Server-wide')}}</small>
    </div>
    <div v-if="loading" role="status" class="py-4 text-secondary"><i class="spinner-border spinner-border-sm"></i></div>
    <div v-if="error" role="alert" class="feature-error alert alert-danger py-2 mt-2">
      {{error}} <button v-if="!toggles.length" class="btn btn-sm" @click="init">{{tr('다시 시도','Retry')}}</button>
    </div>
    <template v-for="section in groups" :key="section.title">
      <h6 v-if="section.items[0].key!=='aiAssistantEnabled'" class="section-header">{{section.title}}</h6>
      <div v-for="item in section.items" :key="item.key" class="feature-block" :class="{highlight:focusKey===item.key}">
        <div class="feature-line">
          <label :for="'module-'+item.key">
            <strong>{{tr(item.label,editableKeys[item.key]||item.label)}}</strong>
            <small v-if="pending.includes(item.key)" class="waiting">{{tr('재시작 대기','Restart pending')}}</small>
            <small v-else-if="item.restart" class="on-restart">{{tr('재시작 필요','Restart needed')}}</small>
            <span v-if="item.key==='bxp'">{{tr('대상 API를 호출하려면 클라이언트에 BXP 어댑터가 필요합니다.','Calls to covered APIs require a BXP client adapter.')}}</span>
            <span v-else-if="item.noteKey">{{t('designer.' + item.noteKey)}}</span>
            <span v-else>{{tr(item.description,item.env)}}</span>
          </label>
          <div class="form-check form-switch m-0">
            <input type="checkbox" role="switch" :id="'module-'+item.key" :data-feature="item.key" class="form-check-input"
                  :checked="item.enabled" :disabled="!!busy" :title="item.env"
                  @change="change(item,!item.enabled);$event.target.checked=item.enabled"/>
          </div>
        </div>
        <div v-if="item.key==='aiAssistantEnabled' && item.enabled" class="ai-conf">
          <div class="connection-title"><i class="bi bi-cpu"></i> {{tr('Ollama 연결','Ollama connection')}}</div>
          <div class="ai-fields">
            <label>{{tr('서버 주소','Server URL')}}
              <input v-model="connection.url" type="url" id="ai-server" autocomplete="off" spellcheck="false" class="form-control form-control-sm"
                :disabled="!!busy || connection.bound" @input="models=[];feedback=''"/>
            </label>
            <label>{{tr('모델','Model')}}
              <input v-model="connection.model" id="studio-model" list="ai-installed-models" class="form-control form-control-sm"
                :disabled="!!busy" autocomplete="off" spellcheck="false" @input="feedback=''"/>
              <datalist id="ai-installed-models"><option v-for="m in models" :key="m" :value="m"/></datalist>
            </label>
          </div>
          <p v-if="connection.bound">{{tr('인증 정보에 연결된 주소는 서버 설정 파일에서 변경하세요.','The URL is bound to credentials in the server configuration.')}}</p>
          <p v-else-if="connection.invalid">{{tr('서버 주소 또는 모델 이름을 다시 설정하세요.','Check the server URL and model name.')}}</p>
          <div class="d-flex align-items-center gap-2 mt-2 flex-wrap">
            <button type="button" class="btn btn-outline-primary btn-sm" data-action="check-model" :disabled="!!busy" @click="ollama(false)">
              <i v-if="busy==='check'" class="spinner-border spinner-border-sm"></i>{{tr('연결 확인','Check connection')}}
            </button>
            <button type="button" data-action="save-model" class="btn btn-primary btn-sm" :disabled="!!busy || !dirty" @click="ollama(true)">{{tr('저장','Save')}}</button>
            <span class="reply" role="status">{{feedback}}</span>
          </div>
          <button v-if="flags.aiSetupAvailable" class="btn btn-sm btn-link p-0 mt-2" @click="emit('ai-tools')">{{tr('MCI 실습 도구 설정','MCI lab settings')}} <i class="bi bi-chevron-right"></i></button>
        </div>
        <BxpScopeEditor v-if="item.key==='bxp'" :ref="setBxpEditor" :saved="bxpPolicy"
                        :enabled="item.enabled" :busy="!!busy" :pending="pending.includes(item.key)"
                        @save="change(item,true)" />
      </div>
    </template>
  </div>
</template>
<style scoped>
.features-pane{font-size:14px;line-height:1.55}
.feature-error{position:sticky;top:0;z-index:2}
.section-header{margin:22px 0 1px;font-weight:750;font-size:14px;color:var(--bs-primary)}
.feature-block{border-bottom:1px solid var(--bs-border-color);padding-bottom:3px}
.feature-block.highlight{box-shadow:inset 3px 0 var(--bs-primary);padding-left:13px}
.feature-line{display:flex;gap:14px;justify-content:space-between;align-items:center;padding:12px 0 10px}
.feature-line label{cursor:pointer;flex:1}
.feature-line label span,.ai-conf p{display:block;font-size:12.5px;color:var(--bs-secondary-color);margin:2px 0}
.feature-line input{cursor:pointer;height:20px;width:36px;margin-top:0}
.feature-line small{font-size:11px;padding:3px 6px;border-radius:6px;margin-left:7px;font-weight:600}
.on-restart{background:var(--bs-secondary-bg);color:var(--bs-secondary-color)}
.waiting{background:#fff0cd;color:#835107}
.ai-conf{padding:14px 16px;margin-bottom:13px;background:var(--bs-tertiary-bg);border:1px solid var(--bs-border-color);border-radius:12px}
.connection-title{font-weight:700;margin-bottom:9px}
.ai-fields{display:grid;grid-template-columns:1.5fr 1fr;gap:12px}
.ai-fields label{font-size:12px;color:var(--bs-secondary-color)}
.ai-fields input{margin-top:4px;font-size:13px;min-width:0}
.reply{font-size:12px;color:var(--bs-primary)}
@media(max-width:740px){.ai-fields{grid-template-columns:1fr}}
</style>
