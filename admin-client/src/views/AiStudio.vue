<script setup>
import {computed, ref, watch, onBeforeUnmount, nextTick} from 'vue';
import {useRoute} from 'vue-router';
import {useAuthStore} from '../stores/auth';
import {useUiFlagsStore} from '../stores/uiFlags';
import {useI18n} from '../composables/useI18n';
import http, {getAccessToken, refreshSession, getSessionVersion} from '../api/http';
import ConsoleGlyph from '../components/ConsoleGlyph.vue';
import AiStudioTask from '../components/AiStudioTask.vue';
import {containsChatSecret, selectChatMessages, dialogueReference, restart as startsNewTopic} from '../utils/studioChatHistory.js';
import {inspectCollection} from '../utils/studioCollection.js';
import StudioSecureForm from '../components/StudioSecureForm.vue';
import AiStudioActions from '../components/AiStudioActions.vue';
import {requiresEnterprise} from '../../../lib/admin/service/studioEdition.mjs';
import uploadLabels from '../locales/ui/studioAttachment.js';
import studioExamples from '../locales/enterprise/studioExamples.js';

defineEmits(['settings']);
const { t, locale } = useI18n();
const standby = ref(false);
const flags = useUiFlagsStore(), auth = useAuthStore(), route = useRoute();
const isAdmin = computed(() => auth.user?.role === 'admin');
const query = ref(''), model = ref(''), thread = ref([]), pending = ref(false);
const notice = ref(''), input = ref(), transcript = ref(), picker = ref(), attachment = ref(null);
const available = ref([]), review = ref(false), imagePicker=ref(), documentPicker=ref();
const uploadLabel=computed(()=>uploadLabels[locale.value]??uploadLabels.ko);
const isDocument=f=>!!f&&/\.(?:pdf|txt|csv)$/i.test(f.name);
const isUpload=f=>isImage(f)||isDocument(f);
const actions = ref([]), catalog = ref();
const advanced = __AIDOT_EDITION__ === 'full' ? studioExamples : null;
const advancedTools = new Set(advanced?.examples?.map(([tool])=>tool) || []);
const isImage = f => !!f && /\.(?:png|jpe?g|webp)$/i.test(f.name);
const tools = computed(() => isAdmin.value ? available.value.filter(tool =>
  ['db','controller','api_test','screen_designer','screen_edit','source_edit','transfer','transfer_test','console'].includes(tool) ||
  (advanced && flags.enterpriseActive && (advancedTools.has(tool) || tool===advanced.workbook))) : []);
const canAttach = computed(() => !!advanced?.workbook && tools.value.includes(advanced.workbook));
const canUpload = computed(() => tools.value.includes('transfer_test'));
const hasDraft = computed(() => !!(query.value.trim() || attachment.value));
// A side question or rejected revision does not supersede the last valid plan.
const context = ref(null);
const lastTask = computed(() => {
  const task = context.value;
  if (!task?.id || !Number.isInteger(task.version) ||
      !['ready','needs_input','done'].includes(task.status) || !tools.value.length ||
      task.tools?.some(tool => !tools.value.includes(tool))) return null;
  return task;
});
const currentTask = computed(() => lastTask.value?.status === 'done' ? null : lastTask.value);
const bookPrompt = computed(() => tools.value.includes('controller') && tools.value.includes('db')
  ? t('aiStudio.createBooksPrompt')
  : t('aiStudio.explainBooksPrompt'));
const testExample = computed(() => ({
  icon:'bi-send', label:t('aiStudio.testApi'),
  text:t('aiStudio.testApiPrompt'),
}));
const screenExample = computed(() => ({
  icon:'bi-window', label:t('aiStudio.createScreen'),
  text:t('aiStudio.createScreenPrompt'),
}));
const nextRequest = computed(() => {
  const task = lastTask.value;
  if (task?.status !== 'done' || task.screen || task.tools?.some(k=>['console','transfer','transfer_test','source_edit'].includes(k) || advancedTools.has(k))) return null;
  if (task.apiResult?.method === 'GET' && task.apiResult.statusCode === 200 && tools.value.includes('screen_designer')) {
    return t('aiStudio.showListPrompt');
  }
  if (task.routes?.length && tools.value.includes('api_test')) {
    return canAttach.value && task.tools?.includes(advanced.workbook)
      ? t('aiStudio.testEaiPrompt')
      : t('aiStudio.testListPrompt');
  }
  return null;
});
const prompts = computed(() => {
  if(standby.value)return actions.value.map(item=>({icon:'bi-heart-pulse',
    label:locale.value==='en'?item.exampleEn:item.label,text:locale.value==='en'?item.exampleEn:item.example}));
  const examples = [];
  if (tools.value.includes('controller') && tools.value.includes('db')) {
    examples.push({
      icon:'bi-braces', label:t('aiStudio.createTable'),
      text:t('aiStudio.createSnackPrompt'),
    });
  } else if (!tools.value.length) {
    examples.push({icon:'bi-book', label:t('aiStudio.bookApi'), text:bookPrompt.value}, {
      icon:'bi-database', label:t('aiStudio.writeSql'),
      text:t('aiStudio.sqlPrompt'),
    });
  }
  if (tools.value.includes('db')) examples.push({
    icon:'bi-database', label:t('aiStudio.inspectTable'),
    text:t('aiStudio.inspectPrompt'),
  });
  if (tools.value.includes('api_test')) examples.push(testExample.value);
  if (tools.value.includes('screen_designer')) examples.push(screenExample.value);
  if (canAttach.value) examples.push({
    icon:'bi-paperclip', label:t('aiStudio.useWorkbook'), attach:true,
    text:t('aiStudio.workbookPrompt'),
  });
  for (const [tool,key,icon] of [['screen_edit','editScreen','bi-columns-gap'],['transfer','transfer','bi-broadcast'],
    ['source_edit','editCode','bi-file-diff'],...(advanced?.examples || [])]) {
    if(tools.value.includes(tool)) examples.push({icon,label:t('aiStudio.'+key),text:t('aiStudio.'+key+'Prompt')});
  }
  if (!tools.value.includes('api_test')) examples.push({
    icon:'bi-chat-left-text', label:t('aiStudio.planTests'),
    text:t('aiStudio.planTestsPrompt'),
  });
  return examples;
});
const placeholder = computed(() => {
  if (currentTask.value?.status === 'ready') return t('aiStudio.editPlaceholder');
  if (currentTask.value) return t('aiStudio.detailsPlaceholder');
  return t('aiStudio.placeholder');
});

let active;
function stop() { active?.abort(); }
onBeforeUnmount(stop);
watch(() => [auth.user?.id, auth.user?.username, isAdmin.value], (user, before) => {
  if (user.some((value, i) => value !== before[i])) {
    stop();
    reset();
  }
});
watch([() => flags.studioRevision, () => auth.user?.id, isAdmin], async (_, before, onCleanup) => {
  stop();
  const controller = new AbortController();
  let timer;
  onCleanup(() => {clearTimeout(timer);controller.abort();});
  available.value = [];
  actions.value = [];
  const refresh=async()=>{
    const result = (await http.get('/api/admin/ai-studio/status', {signal:controller.signal})).data.data;
    if (controller.signal.aborted) return;
    standby.value = !!result.standby;
    model.value = result.model;
    review.value = !!result.confirmBeforeApply;
    available.value = result.enabled && Array.isArray(result.tools) ? result.tools : [];
    actions.value = result.enabled && isAdmin.value && Array.isArray(result.actions) ? result.actions.filter(item=>flags.enterpriseActive||item.tier!=='enterprise') : [];
    if (!result.enabled) flags.aiAssistantEnabled = false;
    if (result.clustered) schedule();
  };
  function schedule(){
    if(controller.signal.aborted)return;
    timer=setTimeout(()=>{
      if(document.hidden||pending.value){schedule();return;}
      refresh().catch(schedule);
    },10000);
  }
  try {
    await refresh();
    notice.value = '';
  } catch {
    if (!controller.signal.aborted) notice.value = t('aiStudio.settingsError');
  } finally {
    if (!controller.signal.aborted && route.query.example === 'books' && !before.length && !query.value && !thread.value.length) {
      query.value = bookPrompt.value;
    }
  }
}, {immediate:true});
watch(canAttach, enabled => { if (!enabled && !isUpload(attachment.value)) attachment.value = null; });
watch(canUpload, enabled => { if (!enabled && isUpload(attachment.value)) attachment.value = null; });
function chooseDocument(event) {
  const file=event.target.files[0];
  event.target.value='';
  if(!canUpload.value || pending.value || !file)return;
  attachment.value=null;
  if(!isDocument(file)||!file.size||file.size>5242880){notice.value=uploadLabel.value.types;return;}
  notice.value='';
  attachment.value=file;
  if(!query.value.trim() && lastTask.value?.table)
    query.value=uploadLabel.value.prompt.replace('{table}',lastTask.value.table);
  input.value?.focus();
}
function chooseImage(event) {
  const file=event.target.files[0];
  event.target.value='';
  if(!canUpload.value || pending.value || !file) return;
  attachment.value=null;
  if(!isImage(file)||!file.size||file.size>5242880){notice.value=t('aiStudio.imageTypes');return;}
  notice.value='';
  attachment.value=file;
  if(!query.value.trim() && lastTask.value?.table)query.value=t('aiStudio.imagePrompt',{table:lastTask.value.table});
  input.value?.focus();
}

function select(prompt) {
  if (pending.value) return;
  query.value = prompt.text;
  if (prompt.attach && !attachment.value) picker.value?.click();
  input.value?.focus();
}
function reset() {
  thread.value = [];
  context.value = null;
  notice.value = query.value = '';
  attachment.value = null;
  input.value?.focus();
}
function chooseFile(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!canAttach.value || pending.value || !file) return;
  attachment.value = null;
  if (!/\.xlsx?$/i.test(file.name) || !file.size || file.size > 2 * 1024 * 1024) {
    notice.value = t('aiStudio.invalidFile');
    return;
  }
  notice.value = '';
  attachment.value = file;
  if (!query.value.trim()) query.value = t('aiStudio.workbookPrompt');
  input.value?.focus();
}
async function encodeFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i=0; i < bytes.length; i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
  return {filename:file.name, fileBase64:btoa(binary)};
}
function requestId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // randomUUID is not available on plain HTTP in a private network.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(bytes, (b,i) => ([4,6,8,10].includes(i) ? '-' : '') + b.toString(16).padStart(2,'0')).join('');
}
async function scroll(force=false) {
  const box = transcript.value;
  if (!box || (!force && box.scrollHeight - box.scrollTop - box.clientHeight > 100)) return;
  await nextTick();
  box.scrollTop = box.scrollHeight;
}
function sendKey(e) {
  if (e.isComposing || e.shiftKey || e.keyCode === 229) return;
  e.preventDefault();
  if (!e.repeat) send();
}
function respondToTask(task, apply) {
  if (task !== currentTask.value || pending.value || hasDraft.value || (apply && task.status !== 'ready')) return;
  send(apply ? t('aiStudio.applyCommand') : t('aiStudio.cancelCommand'));
}
function chooseContext(task, number) {
  if (pending.value || hasDraft.value || task !== currentTask.value || task !== thread.value.at(-1)?.task ||
      task.action !== 'context.choose' || task.status !== 'needs_input' || !/^[1-9]\d?$/.test(number)) return;
  send(number);
}
// Match the supervisor's terminal commands even if the stream fails before its first event.
// This only closes the local review. The server alone decides whether to execute a request.
function closesReview(text) {
  return /^(?:(?:네|예|좋아|그대로|계획대로|확인|지금)[, ]*)?(?:적용|실행|진행|승인|저장|확정|반영|시작|apply|confirm|go ahead)(?:해|해줘|해주세요|해 주세요|합니다|할게|하자|한다|줘|해 줘|하세요|해봐|시켜줘|하기)?[.! ]*$/i.test(text) ||
    /^(?:작업|계획|이전 작업|이번 작업)?\s*(?:취소|중지|멈춰|그만|중단|cancel|stop)(?:해|해줘|해 줘|해주세요|해 주세요|합니다|합니다만)?[.! ]*$/i.test(text);
}
async function readReply(response, answer) {
  const reader = response.body.getReader(), decoder = new TextDecoder();
  const sse = response.headers.get('content-type')?.includes('text/event-stream');
  let rest = '', data = [];
  function accept(raw) {
    if (!raw.trim()) return;
    const event = raw.trim() === '[DONE]' ? {done:true} : JSON.parse(raw);
    if (event.error) {
      if (event.invalidateTask || /유효 시간이 지났|작업이 변경됐|작업의 계획이 변경|계획과 버전이 다|최신 계획을 확인/.test(event.error)) context.value = null;
      throw Error(event.error);
    }
    if (event.progress?.stage === 'review') context.value = null;
    if (event.text && !(event.task?.action==='edition.enterprise' && isAdmin.value && tools.value.length)) answer.content += event.text;
    if (event.progress) {
      answer.progress=event.progress.message;
      const steps=answer.steps??=[];
      if(steps.at(-1)!==answer.progress && steps.length<40) steps.push(answer.progress);
    }
    // A tool reply is never chat history, even if its UI is hidden after a permission change.
    if (event.task) answer.tool = true;
    if (event.task && isAdmin.value && tools.value.length) {
      context.value = null;
      answer.task = event.task;
    }
    if (event.dialogueId) {
      answer.dialogueId = event.dialogueId;
      answer.dialogueChoice = event.dialogueChoice === true;
    }
    if (event.done) answer.complete = true;
    scroll();
  }
  function line(row) {
    if (!sse) return accept(row);
    if (row.startsWith('data:')) data.push(row.slice(5).trimStart());
    else if (!row && data.length) {
      accept(data.join('\n'));
      data = [];
    }
  }
  try {
    for (;;) {
      const {value, done} = await reader.read();
      rest += decoder.decode(value, {stream:!done});
      const lines = rest.split(/\r?\n/);
      rest = lines.pop();
      for (const row of lines) line(row);
      if (done) break;
    }
    if (rest) line(rest);
    if (data.length) line('');
    if (!answer.complete) throw Error(t('aiStudio.connectionLost'));
  } finally {
    await reader.cancel().catch(() => {});
  }
}
function finishForm(m,message,done){
  if(!m.task?.workflow || currentTask.value!==m.task)return;
  context.value=null;
  m.task={...m.task,workflow:undefined,status:done?'done':'cancelled',
    message:done?message:(t('aiStudio.formClosed'))};
}
async function send(text=query.value.trim()) {
  if (pending.value || !text || text.length > 4000) return;
  if(containsChatSecret(text)){
    notice.value=t('aiStudio.formPrivacy');
    return;
  }
  const task = startsNewTopic(text) ? null : lastTask.value, file = (isUpload(attachment.value)?canUpload.value:canAttach.value) && attachment.value;
  if(task?.workflow){
    notice.value=t('aiStudio.formPending');
    return;
  }
  if((flags.enterpriseActive||!requiresEnterprise(text)) && !file && !currentTask.value && isAdmin.value && !standby.value && actions.value.some(a=>a.id==='tester.collection')){
    const result=inspectCollection(text,auth.user,thread.value.at(-1)?.collectionContext,locale.value);
    if(result){
      query.value=notice.value='';
      context.value=null;
      thread.value.push({role:'user',content:text},result);
      scroll(true);
      return;
    }
  }
  if (startsNewTopic(text) || (task && !file && closesReview(text))) context.value = null;
  const control = new AbortController(), {signal} = control;
  const version = getSessionVersion();
  const payload = {messages:selectChatMessages(file ? [] : thread.value, text),locale:locale.value==='en'?'en':'ko'};
  if (!task && !file) payload.dialogueId = dialogueReference(thread.value, text);
  active = control;
  pending.value = true;
  notice.value = query.value = '';
  attachment.value = null;
  thread.value.push({role:'user',content:text,filename:file?.name},
                    {role:'assistant',content:'',complete:false,model:model.value});
  const answer = thread.value.at(-1);
  scroll(true);
  try {
    payload.requestId = requestId();
    if (task) {
      payload.taskId = task.id;
      payload.taskVersion = task.version;
    }
    if (file) payload[isUpload(file)?'upload':'file'] = await encodeFile(file);
    const body = JSON.stringify(payload);
    const ask = () => {
      if (version !== getSessionVersion()) throw Error(t('aiStudio.signInAgain'));
      return fetch('/api/admin/ai-studio/chat', {
        method:'POST', signal, body,
        headers:{'Content-Type':'application/json', Authorization:'Bearer ' + getAccessToken()},
      });
    };
    let response = await ask();
    if (response.status === 401 && version === getSessionVersion() && !signal.aborted) {
      await refreshSession();
      response = await ask();
    }
    if (!response.ok || !response.body) {
      const failure = await response.json().catch(() => ({}));
      throw Error(failure.message || t('aiStudio.requestError'));
    }
    await readReply(response, answer);
    if (answer.task && thread.value.at(-1) === answer) {
      context.value = answer.task;
      if (answer.task.status==='done' && answer.task.action==='settings.model') flags.studioRevision++;
    }
  } catch (e) {
    if (thread.value.at(-1) !== answer) return;
    const reason = !signal.aborted ? e.message : task?.status === 'ready'
      ? t('aiStudio.interruptedChange')
      : t('aiStudio.stopped');
    if (task || answer.task || answer.content || answer.progress) {
      answer.error = reason;
    } else {
      notice.value = reason;
      thread.value.splice(-2);
      query.value = text;
      if (file) attachment.value = file;
    }
  } finally {
    active = undefined;
    pending.value = false;
    scroll(true);
    await nextTick();
    input.value?.focus();
  }
}
</script>

<template>
  <section class="studio">
    <header>
      <button v-if="isAdmin" class="model" @click="$emit('settings')"
              :title="t('aiStudio.aiConnectionSettings')">
        <i class="bi bi-sliders"></i>{{model || 'Ollama'}} <i class="bi bi-chevron-down"></i>
      </button>
      <span v-else>{{model}}</span>
      <div class="actions">
        <button v-if="isAdmin && actions.length" type="button" class="available" :disabled="pending || !!attachment"
          aria-haspopup="dialog" @click="catalog?.open()">
          <i class="bi bi-grid" aria-hidden="true"></i>{{t('aiStudio.availableActions')}}
        </button>
        <button v-if="tools.length" class="mode" @click="$emit('settings')" :title="t('aiStudio.confirmHelp')">
          <i :class="review?'bi bi-shield-check':'bi bi-lightning-charge'"></i>{{t(review?'aiStudio.confirmBeforeApply':'aiStudio.auto')}}
        </button>
        <RouterLink v-if="flags.enterpriseActive && flags.mciLabEnabled && isAdmin" to="/controllers/integration-assistant" class="lab">
          {{t('aiStudio.eaiLab')}} <i class="bi bi-arrow-up-right"></i>
        </RouterLink>
        <button class="renew" :disabled="pending" @click="reset">
          <i class="bi bi-pencil-square"></i>{{t('aiStudio.newChat')}}
        </button>
      </div>
    </header>
    <AiStudioActions v-if="isAdmin && actions.length" ref="catalog" :actions="actions"
      :disabled="pending || !!attachment" @choose="select"/>
    <div class="conversation" :class="{empty:!thread.length}">
      <div ref="transcript" class="messages" role="log" :aria-label="t('aiStudio.chatHistory')">
        <div v-if="!thread.length" class="welcome">
          <div class="spark"><ConsoleGlyph name="ai-studio"/></div>
          <h2>{{t('aiStudio.welcome')}}</h2>
          <p v-if="tools.length">
            {{t(standby?'aiStudio.standbyOnly':review?'aiStudio.welcomeActions':'aiStudio.autoHelp')}}
          </p>
          <p v-else>
            {{t('aiStudio.welcomeChat')}}
          </p>
        </div>
        <div v-else class="dialogue">
          <article v-for="(m,i) in thread" :key="i" :class="m.role">
            <strong v-if="m.role==='assistant'">
              <ConsoleGlyph name="ai-studio"/>
              {{m.task?.source==='standard' ? t('aiStudio.standardPlan') : m.task || m.progress ? t('aiStudio.title') : m.model}}
            </strong>
            <div v-if="m.content" class="body"><span>{{m.content}}</span>
              <span v-if="m.filename" class="filename"><i class="bi bi-paperclip"></i> {{m.filename}}</span>
            </div>
            <details v-if="m.steps?.length" class="steps">
              <summary>{{t('aiStudio.steps')}} · {{m.steps.length}}</summary>
              <ol><li v-for="(step,n) in m.steps" :key="n">{{step}}</li></ol>
            </details>
            <AiStudioTask v-if="m.task && isAdmin" :task="m.task"
              :current="!pending && currentTask===m.task && (m.task.action!=='context.choose' || i===thread.length-1)"
              :has-draft="hasDraft" @choose="chooseContext(m.task,$event)"
              @settings="$emit('settings',$event)"
              @apply="respondToTask(m.task,true)" @cancel="respondToTask(m.task,false)"/>
            <span v-else-if="pending && i===thread.length-1 && !m.content" class="thinking" role="status">
              <i class="spinner-border spinner-border-sm" aria-hidden="true"></i>
              {{m.progress || t('aiStudio.thinking')}}
            </span>
            <StudioSecureForm v-if="m.task?.workflow && isAdmin && !pending && m.task===currentTask && i===thread.length-1"
              :key="m.task.id+'-'+m.task.version" :workflow="m.task.workflow"
              @done="finishForm(m,$event,true)" @cancel="finishForm(m,'',false)"/>
            <p v-if="m.error" class="notice" role="alert">{{m.error}}</p>
          </article>
        </div>
      </div>
      <div class="composer">
        <div v-if="notice" class="notice" role="alert">
          {{notice}}
          <button v-if="isAdmin" @click="$emit('settings')">{{t('aiStudio.connectionSettings')}}</button>
        </div>
        <button v-if="nextRequest && !pending && !hasDraft" class="follow" @click="select({text:nextRequest})">
          <i class="bi bi-arrow-up-left"></i> {{nextRequest}}
        </button>
        <form @submit.prevent="send()">
          <input v-if="canAttach" ref="picker" hidden type="file" accept=".xlsx,.xls" @change="chooseFile"/>
          <input v-if="canUpload" ref="imagePicker" hidden type="file" accept=".jpg,.jpeg,.png,.webp" @change="chooseImage"/>
          <input v-if="canUpload" ref="documentPicker" hidden type="file" accept=".pdf,.txt,.csv" @change="chooseDocument"/>
          <div v-if="attachment" class="attachment">
            <i :class="isImage(attachment)?'bi bi-image':isDocument(attachment)?'bi bi-file-earmark':'bi bi-file-earmark-spreadsheet'"></i>
            <span>{{attachment.name}}</span>
            <button type="button" @click="attachment=null" :aria-label="t('aiStudio.removeFile')"><i class="bi bi-x-lg"></i></button>
          </div>
          <textarea ref="input" v-model="query" maxlength="4000" rows="2" :readonly="pending"
            :aria-label="t('aiStudio.askAi')" :placeholder="placeholder" @keydown.enter="sendKey"></textarea>
          <div class="commands">
            <button v-if="canAttach" type="button" class="attach" :disabled="pending" @click="picker?.click()"
                    :title="t('aiStudio.acceptedFiles')">
              <i class="bi bi-paperclip"></i>{{t('aiStudio.attachWorkbook')}}
            </button>
            <button v-if="canUpload" type="button" class="attach" :disabled="pending" @click="imagePicker?.click()" :title="t('aiStudio.imageTypes')">
              <i class="bi bi-image"></i>{{t('aiStudio.image')}}
            </button>
            <button v-if="canUpload" type="button" class="attach" :disabled="pending" @click="documentPicker?.click()" :title="uploadLabel.types">
              <i class="bi bi-file-earmark"></i>{{uploadLabel.button}}
            </button>
            <button type="button" v-if="pending"  class="send" :aria-label="t('aiStudio.stop')" @click="stop">
              <i class="bi bi-stop-fill"></i>
            </button>
            <button v-else type="submit" class="send" :disabled="!query.trim()" :aria-label="t('aiStudio.send')">
              <i class="bi bi-arrow-up"></i>
            </button>
          </div>
        </form>
        <div v-if="!thread.length" class="suggestions">
          <button v-for="p in prompts" :key="p.label" @click="select(p)">
            <i class="bi" :class="p.icon"></i>{{p.label}}
          </button>
        </div>
        <small>{{t('aiStudio.privacy')}}</small>
      </div>
    </div>
  </section>
</template>

<style scoped>
.studio {margin:0 auto; max-width:1140px; height:calc(100dvh - 135px); min-height:445px; display:flex; flex-direction:column;
  font-family:Pretendard, var(--bs-font-sans-serif); background:var(--bs-body-bg); border:1px solid var(--bs-border-color);
  border-radius:21px; color:var(--bs-body-color); overflow:hidden; letter-spacing:-.012em}
header, .actions, .model, .renew, .thinking, .commands, .attach, .attachment, .suggestions, .suggestions button, .assistant strong {
  display:flex; align-items:center; gap:8px}
header {padding:17px 22px; justify-content:space-between; flex-wrap:wrap}
.actions {min-width:0;flex-wrap:wrap;justify-content:flex-end}
button, .lab {font:inherit; border:0; background:none; color:inherit; font-size:14px; font-weight:600}
button:disabled {opacity:.55}
.available {color:var(--bs-primary-text-emphasis);background:var(--bs-primary-bg-subtle);padding:8px 11px;border-radius:11px}
.available i {margin-right:6px}
.model, .renew, .lab, .suggestions button, .attach {border-radius:11px; padding:8px 13px}
.model {background:var(--bs-tertiary-bg); max-width:min(55vw,350px); overflow-wrap:anywhere}
.model i:last-child {font-size:11px}
.model i:first-child, .lab, .notice button, .suggestions i, .assistant strong {color:var(--bs-primary)}
.renew, .suggestions button {border:1px solid var(--bs-border-color)}
button:hover:not(:disabled), .lab:hover {background:var(--bs-secondary-bg)}
.conversation {min-height:0; flex:1; display:flex; flex-direction:column}
.messages {flex:1; overflow:auto; overscroll-behavior:contain; min-height:0}
.empty {overflow:auto}
.empty .messages {flex:none; margin-top:auto; overflow:visible}
.empty .composer {margin-bottom:auto; padding-block:0 min(58px,5vh)}
.welcome {padding:16px 20px 24px; text-align:center; word-break:keep-all; text-wrap:balance}
.spark {width:54px; height:54px; margin:auto; display:grid; place-items:center; color:#fff;
  background:linear-gradient(140deg,#5488f3,#204dcc); border-radius:17px; box-shadow:0 8px 18px #2d5fd426}
.spark :deep(svg) {height:31px; width:31px; margin:0}
h2 {font-size:clamp(23px,2.3vw,33px); font-weight:760; letter-spacing:-.04em; margin:18px 0 10px}
.welcome p, .thinking, .attach, .filename, small {color:var(--bs-secondary-color)}
.mode,.steps {font-size:13px;color:var(--bs-secondary-color)}
.mode i {margin-right:5px;color:var(--bs-primary)}
.steps {margin:6px 0 10px}
.steps ol {border-left:2px solid var(--bs-border-color);padding-left:28px;line-height:1.85;margin:6px 0 0 6px}
.welcome p {font-size:15px; margin:0}
.suggestions {justify-content:center; flex-wrap:wrap; margin:16px auto}
.suggestions button {border-radius:24px; font-weight:500; padding:8px 14px}
.follow {display:block; text-align:left; margin:0 0 8px; padding:6px 12px; border:1px solid var(--bs-border-color);
  border-radius:16px; font-size:13px; color:var(--bs-primary-text-emphasis); font-weight:500}
.composer, .dialogue {width:min(790px,94%); margin:0 auto}
.dialogue {padding:12px 5px 0}
article {margin-bottom:24px}
.assistant strong {font-size:13px; gap:5px; margin-bottom:6px}
.assistant :deep(.console-glyph) {height:19px; width:19px; margin:0}
.thinking {font-size:14px}
.body {white-space:pre-wrap; line-height:1.7; overflow-wrap:anywhere}
.user {display:flex; justify-content:flex-end}
.user .body {padding:11px 17px; border-radius:17px 17px 3px 17px; background:var(--bs-primary-bg-subtle); max-width:85%}
.filename {display:block; font-size:13px; margin-top:3px}
.composer {padding:12px 4px; text-align:center}
form {padding:14px 14px 11px; border:1px solid var(--bs-border-color); border-radius:18px; box-shadow:0 5px 25px #25478010; margin-bottom:8px}
form:focus-within {border-color:#4676df}
textarea {display:block; width:100%; font-size:16px; background:none; outline:none; border:0; resize:none; color:inherit; padding:2px 4px}
.commands {justify-content:flex-end; margin-top:2px; flex-wrap:wrap; row-gap:4px}
.attach {margin-right:auto; padding:6px 8px; font-size:13px}
.attach i {font-size:18px}
.attachment {width:fit-content; max-width:100%; font-size:13px; border-radius:8px; padding:4px 6px 4px 11px; background:var(--bs-tertiary-bg); margin-bottom:6px}
.attachment span {overflow:hidden; white-space:nowrap; text-overflow:ellipsis}
.attachment button {border-radius:6px}
.send {width:36px; height:36px; background:#285dd9; color:white; display:grid; place-items:center; border-radius:50%; font-size:20px}
.send:hover:not(:disabled) {background:#153f9e}
small {font-size:12px}
.notice {color:var(--bs-danger); font-size:14px; text-align:left; margin-bottom:8px; overflow-wrap:anywhere}
@media(min-width:711px) and (max-height:940px) {
  header {padding:11px 20px}
  .conversation:not(.empty) form {display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:10px 12px}
  .conversation:not(.empty) .commands {margin:0}
  .conversation:not(.empty) textarea {flex:1; min-width:180px}
  .conversation:not(.empty) .attachment {flex:1 0 100%; margin:0}
  .conversation:not(.empty) .attach {font-size:12px}
  .conversation:not(.empty) article {margin-bottom:14px}
  .conversation:not(.empty) .composer {padding-block:8px}
}
@media(max-width:710px) {
  .studio {height:calc(100dvh - 110px)}
  .welcome, header {padding:12px}
  .model, .renew, .lab, .suggestions button, .available, .mode {font-size:12px; padding:7px 9px; gap:5px}
  .actions {gap:3px}
  .welcome p {font-size:14px}
  .empty .composer {padding-bottom:14px}
}
</style>
