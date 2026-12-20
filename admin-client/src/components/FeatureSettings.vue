<script setup>
import copyText from '../locales/ui/FeatureSettings.js';
import studioExamples from '../locales/enterprise/studioExamples.js';
import {computed, nextTick, onMounted, ref} from 'vue';
import http from '../api/http.js';
import {useUiFlagsStore} from '../stores/uiFlags';
import {useI18n} from '../composables/useI18n';
import BxpScopeEditor from './BxpScopeEditor.vue';
const props=defineProps({focusKey:String});
const emit=defineEmits(['saved','ai-tools']);
const flags=useUiFlagsStore();
const advanced=__AIDOT_EDITION__==='full'?studioExamples:null;
const optionNames=new Set(advanced?.examples?.map(([tool])=>tool) || []);
const showTools=computed(()=>!!advanced && flags.enterpriseActive && Object.keys(connection.value.studioTools||{}).length>0);
const {locale,t}=useI18n();
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const toggles=ref([]), loading=ref(true), busy=ref(''), error=ref(''), feedback=ref('');
const pending=ref([]), models=ref([]), connection=ref({url:'',model:''}), original=ref('');
const bxpPolicy=ref(null);
let bxpEditor;
function setBxpEditor(editor) { bxpEditor=editor; }
const dirty=computed(()=>JSON.stringify([connection.value.url,connection.value.model,!!connection.value.confirmBeforeApply,connection.value.studioTools])!==original.value);
const editableKeys={aiAssistantEnabled:'AI Studio',trace:'Request tracing',traceSampleGet:'Record anonymous GETs',logScanWorker:'Log search worker',logAdmin:'Admin logs',logSql:'SQL file logs',logInternal:'Diagnostic logs',backup:'Backup and restore',secureColumns:'Column encryption',ha:'High availability',mciGenerator:'EAI integration',mciSandbox:'EAI Lab',remoteSupport:'Remote support',bxp:'BXP transport',autoInstall:'Install dependencies',autoBuild:'Build console',watchdog:'Watchdog',restartOnExit:'Restart on exit'};
const groups=computed(()=>[
  {title:tr(...copyText.msgAIStudio),items:toggles.value.filter(v=>v.key==='aiAssistantEnabled')},
  {title:'Enterprise',items:toggles.value.filter(v=>v.scope==='enterprise')},
  {title:tr(...copyText.msgServerAndLogging),items:toggles.value.filter(v=>v.scope==='common' && v.key!=='aiAssistantEnabled')}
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
function onStudioToggle(key) {
  feedback.value='';
  const options=connection.value.studioTools;
  if(showTools.value && key===advanced.remote && !options[key] && Object.hasOwn(options,advanced.deployment))
    options[advanced.deployment]=false;
}
function accept(c) {
  c={...c,studioTools:Object.fromEntries(Object.entries(c.studioTools||{}).filter(([key,value])=>optionNames.has(key)&&typeof value==='boolean'))};
  connection.value=c;original.value=JSON.stringify([c.url,c.model,!!c.confirmBeforeApply,c.studioTools]);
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
  const request={url:connection.value.url.trim(),model:connection.value.model.trim(),confirmBeforeApply:!!connection.value.confirmBeforeApply};
  if(save&&showTools.value)request.studioTools=connection.value.studioTools;
  busy.value=save?'save':'check';feedback.value=error.value='';
  try{
    if(save){
      const res=await http.put('/api/admin/ai-studio/settings',request);
      accept(res.data.data);flags.studioRevision++;emit('saved');
      feedback.value=tr(...copyText.msgSavedForYourNextConversation);
    }else{
      const res=await http.post('/api/admin/ai-studio/check',request);
      models.value=res.data.data.models;
      const found=models.value.some(m=>[request.model,request.model+':latest'].includes(m));
      feedback.value=found?tr(...copyText.msgConnectedModelAvailable):tr(...copyText.msgConnectedChooseAnInstalledModel);
    }
  }catch(e){error.value=message(e)}
  finally{busy.value=''}
}
onMounted(init);
</script>
<template>
  <div class="features-pane">
    <div class="d-flex justify-content-between align-items-center">
      <h6 class="fw-bold mb-0">{{tr(...copyText.msgFeatures)}}</h6>
      <small class="text-secondary">{{tr(...copyText.msgServerWide)}}</small>
    </div>
    <div v-if="loading" role="status" class="py-4 text-secondary"><i class="spinner-border spinner-border-sm"></i></div>
    <div v-if="error" role="alert" class="feature-error alert alert-danger py-2 mt-2">
      {{error}} <button v-if="!toggles.length" class="btn btn-sm" @click="init">{{tr(...copyText.msgRetry)}}</button>
    </div>
    <template v-for="section in groups" :key="section.title">
      <h6 v-if="section.items[0].key!=='aiAssistantEnabled'" class="section-header">{{section.title}}</h6>
      <div v-for="item in section.items" :key="item.key" class="feature-block" :class="{highlight:focusKey===item.key}">
        <div class="feature-line">
          <label :for="'module-'+item.key">
            <strong>{{tr(item.label,editableKeys[item.key]||item.label)}}</strong>
            <small v-if="pending.includes(item.key)" class="waiting">{{tr(...copyText.msgRestartPending)}}</small>
            <small v-else-if="item.restart" class="on-restart">{{tr(...copyText.msgRestartNeeded)}}</small>
            <span v-if="item.key==='bxp'">{{tr(...copyText.msgCallsToCoveredAPIsRequireABXPClient)}}</span>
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
          <div class="connection-title"><i class="bi bi-cpu"></i> {{tr(...copyText.msgOllamaConnection)}}</div>
          <div class="ai-fields">
            <label>{{tr(...copyText.msgServerURL)}}
              <input v-model="connection.url" type="url" id="ai-server" autocomplete="off" spellcheck="false" class="form-control form-control-sm"
                :disabled="!!busy || connection.bound" @input="models=[];feedback=''"/>
            </label>
            <label>{{tr(...copyText.msgModel)}}
              <input v-model="connection.model" id="studio-model" list="ai-installed-models" class="form-control form-control-sm"
                :disabled="!!busy" autocomplete="off" spellcheck="false" @input="feedback=''"/>
              <datalist id="ai-installed-models"><option v-for="m in models" :key="m" :value="m"/></datalist>
            </label>
          </div>
          <div class="form-check form-switch mt-3">
            <input id="studio-confirm" v-model="connection.confirmBeforeApply" type="checkbox" class="form-check-input"
                   role="switch" :disabled="!!busy" @change="feedback=''"/>
            <label for="studio-confirm" class="form-check-label fw-semibold">{{t('aiStudio.confirmBeforeApply')}}</label>
            <div class="small text-body-secondary">{{t('aiStudio.confirmHelp')}}</div>
          </div>
          <div v-if="showTools" class="border-top pt-2 mt-2">
            <div class="fw-semibold mb-1">{{t('aiStudio.advanced')}}</div>
            <div v-for="(_,key) in connection.studioTools" :key="key" class="form-check form-switch">
              <input type="checkbox" role="switch" class="form-check-input" :disabled="!!busy || (key===advanced.deployment && !connection.studioTools[advanced.remote])"
                     :id="'studio-'+key" v-model="connection.studioTools[key]" @change="onStudioToggle(key)"/>
              <label :for="'studio-'+key" class="form-check-label">{{t('aiStudio.'+key)}}</label>
            </div>
            <small>{{t('aiStudio.toolHelp')}}</small>
          </div>
          <p v-if="connection.bound">{{tr(...copyText.msgTheURLIsBoundToCredentialsInThe)}}</p>
          <p v-else-if="connection.invalid">{{tr(...copyText.msgCheckTheServerURLAndModelName)}}</p>
          <div class="d-flex align-items-center gap-2 mt-2 flex-wrap">
            <button type="button" class="btn btn-outline-primary btn-sm" data-action="check-model" :disabled="!!busy" @click="ollama(false)">
              <i v-if="busy==='check'" class="spinner-border spinner-border-sm"></i>{{tr(...copyText.msgCheckConnection)}}
            </button>
            <button type="button" data-action="save-model" class="btn btn-primary btn-sm" :disabled="!!busy || !dirty" @click="ollama(true)">{{tr(...copyText.msgSave)}}</button>
            <span class="reply" role="status">{{feedback}}</span>
          </div>
          <button v-if="flags.aiSetupAvailable" class="btn btn-sm btn-link p-0 mt-2" @click="emit('ai-tools')">{{tr(...copyText.msgEAILabSettings)}} <i class="bi bi-chevron-right"></i></button>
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
