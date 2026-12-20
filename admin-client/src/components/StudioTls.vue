<script setup>
import phrases from '../locales/ui/studioForms.js';
import {computed, onBeforeUnmount, onMounted, reactive, ref, watch} from 'vue';
import http, {getSessionVersion} from '../api/http';
import {useI18n} from '../composables/useI18n';

const props=defineProps({workflow:{type:Object,required:true}});
const emit=defineEmits(['done','cancel']);
const {locale}=useI18n();
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const action=props.workflow.action;
const base='/api/admin/config/https';
const owner=getSessionVersion();
const controller=new AbortController();
const options={signal:controller.signal,timeout:60000};
const encrypted=location.protocol==='https:';
const allowed=encrypted || (location.protocol==='http:' && ['127.0.0.1','localhost','[::1]'].includes(location.hostname));
const state=ref(null), busy=ref(false), error=ref(''), generated=ref(null), ca=ref(null);
const phase=ref('edit');
const mode=ref('none'), password=ref('');
const hosts=ref([...new Set(['localhost','127.0.0.1','::1',location.hostname.replace(/^\[|\]$/g,'')])].join(', '));
const days=ref(90);
const fields=reactive({certFile:'',keyFile:'',caFile:'',serverName:''});
const paths=['certFile','keyFile','caFile'];
const labels=computed(()=>({
  certFile:tr(...phrases.serverCertificateChain),
  keyFile:tr(...phrases.serverPrivateKey),
  caFile:tr(...phrases.caCertificateOptional),
  serverName:tr(...phrases.serverHostnameOrIp),
}));
const valid=computed(()=>fields.certFile && fields.keyFile && fields.serverName &&
  !Object.values(fields).some(v=>/[\x00-\x1f]|-----BEGIN|^[a-z]+:\/\//i.test(v)) &&
  (mode.value!=='replace' || (encrypted && password.value.length>0)));
let reviewExpires=0;
function fingerprint(value) {
  const c=value.configured;
  return JSON.stringify([c.enabled,c.certFile,c.keyFile,c.caFile,c.serverName,c.hasPassphrase,
    value.active?.certificate?.fingerprint256,value.restartRequired,value.validationError]);
}
function guard() {
  if (controller.signal.aborted || owner!==getSessionVersion() || props.workflow.action!==action ||
      props.workflow.kind!=='tls' || !allowed) throw Error('session changed');
}
async function request(task) {
  if (busy.value) return;
  busy.value=true;
  error.value='';
  try { guard(); await task(); }
  catch (e) {
    // API diagnostics can contain local paths. Never include them in chat.
    if (!controller.signal.aborted && !error.value)
      error.value=e.response?.status===403
        ?tr(...phrases.checkYourAdminPermissionsAndSession)
        :tr(...phrases.checkHttpsSettingsFileAccessPassphraseAnd);
  } finally { busy.value=false; }
}
async function settings() {
  const {data}=await http.get(base,options);
  guard();
  if (!data.data?.configured) throw Error('settings unavailable');
  return data.data;
}
async function load() {
  if (!allowed || !['install','generate','ca'].includes(action)) return;
  await request(async()=>{
    if (action==='ca') {
      const value=(await http.get(base+'/ca',options)).data.data;
      guard();
      if (!/^-----BEGIN CERTIFICATE-----[\r\nA-Za-z0-9+/=]+-----END CERTIFICATE-----\s*$/.test(value.pem)
        || !value.certificate?.fingerprint256) throw Error('invalid CA certificate');
      ca.value=value;
      return;
    }
    state.value=await settings();
    if (action==='install') {
      for (const key of Object.keys(fields)) fields[key]=state.value.configured[key]||'';
      mode.value=state.value.configured.hasPassphrase?'keep':'none';
    }
  });
}
async function generate() {
  if (action!=='generate'||generated.value||!state.value) return;
  await request(async()=>{
    const value=(await http.post(base+'/certificate',{hosts:hosts.value,days:days.value},options)).data.data;
    guard();
    if (!value?.certificate?.fingerprint256 || !value.settings?.keyFile || !value.settings?.certFile)
      throw Error('incomplete');
    generated.value=value.certificate;
    for (const key of Object.keys(fields)) fields[key]=value.settings[key]||'';
    mode.value='none';
  });
}
function review() {
  if (!valid.value || busy.value || !state.value) return;
  reviewExpires=Date.now()+120000;
  phase.value='review';
  error.value='';
}
async function save() {
  if (phase.value!=='review'||!state.value||!valid.value||!['install','generate'].includes(action)||
      (action==='generate'&&!generated.value)) return;
  await request(async()=>{
    try {
      const current=await settings();
      if (Date.now()>=reviewExpires || fingerprint(current)!==fingerprint(state.value)) {
        state.value=null;
        error.value=tr(...phrases.settingsChangedOrTheTwoMinuteReview);
        return;
      }
      const body={enabled:true,...fields};
      if (mode.value!=='keep') body.passphrase=mode.value==='replace'?password.value:'';
      guard();
      const saved=(await http.put(base,body,options)).data.data;
      guard();
      const checked=await settings();
      if (saved.validationError || checked.validationError || !checked.configured.enabled ||
        !Object.keys(fields).every(k=>checked.configured[k]===fields[k])) throw Error('check settings');
      emit('done',checked.restartRequired
        ?tr(...phrases.httpsSettingsSavedRestartTheEntireService)
        :tr(...phrases.httpsSettingsMatchTheRunningService));
    } finally {
      password.value='';
      phase.value='edit';
    }
  });
}
function download() {
  if (action!=='ca'||!ca.value) return;
  request(async()=>{
    const url=URL.createObjectURL(new Blob([ca.value.pem],{type:'application/x-pem-file'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='aidot-private-ca.crt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    emit('done',tr(...phrases.publicCaCertificateDownloadRequested));
  });
}
function cancel() { password.value=''; emit('cancel'); }
watch(mode,()=>{password.value='';});
watch(()=>props.workflow,cancel);
onMounted(load);
onBeforeUnmount(()=>{controller.abort();password.value='';});
</script>

<template>
  <section class="studio-tls" :aria-busy="busy">
    <header><b>{{ action==='ca'?tr(...phrases.publicCaCertificate):tr(...phrases.configureHttps) }}</b></header>
    <p v-if="!allowed" class="text-danger">{{ tr(...phrases.reconnectOverHttps) }}</p>
    <p v-if="error" class="text-danger" role="alert">{{ error }}</p>
    <p v-if="busy" role="status">{{ tr(...phrases.checkingWithTheServer) }}</p>
    <fieldset :disabled="busy">
      <template v-if="ca">
        <p>{{ tr(...phrases.compareThisSha256FingerprintWithA) }}</p>
        <code>{{ ca.certificate.fingerprint256 }}</code>
        <button type="button" class="btn btn-sm btn-primary" @click="download">{{ tr(...phrases.downloadCaCertificate) }}</button>
      </template>
      <template v-else-if="state">
        <p v-if="state.restartRequired" class="text-warning-emphasis">{{ tr(...phrases.pendingAndActiveSettingsDiffer) }}</p>
        <template v-if="action==='generate' && !generated">
          <p>{{ tr(...phrases.generateADevelopmentCertificateAndKeyOn) }}</p>
          <label>{{ tr(...phrases.hostnamesAndIpsSeparatedByCommas) }}
            <input v-model.trim="hosts" maxlength="1024" class="form-control form-control-sm" autocomplete="off">
          </label>
          <label>{{ tr(...phrases.validity1365Days) }}
            <input v-model.number="days" min="1" max="365" type="number" class="form-control form-control-sm">
          </label>
          <button type="button" class="btn btn-sm btn-primary" :disabled="!hosts || !Number.isInteger(days) || days<1 || days>365" @click="generate">{{ tr(...phrases.generateDevelopmentFiles) }}</button>
        </template>
        <template v-else-if="phase==='edit'">
          <p>{{ tr(...phrases.enterPathsToPemFilesAlreadyOn) }}</p>
          <p v-if="generated">SHA-256 <code>{{ generated.fingerprint256 }}</code></p>
          <label v-for="key in [...paths,'serverName']" :key="key">{{ labels[key] }}
            <input v-model.trim="fields[key]" :readonly="!!generated" :name="key" maxlength="4096" autocomplete="off" spellcheck="false" class="form-control form-control-sm">
          </label>
          <template v-if="!generated">
            <label>{{ tr(...phrases.keyPassphrase) }}
              <select v-model="mode" class="form-select form-select-sm">
                <option v-if="state.configured.hasPassphrase" value="keep">{{ tr(...phrases.keepSavedPassphrase) }}</option>
                <option value="none">{{ tr(...phrases.unencryptedKeyClearSavedPassphrase) }}</option>
                <option :disabled="!encrypted" value="replace">{{ tr(...phrases.setPassphraseHttpsRequired) }}</option>
              </select>
            </label>
            <label v-if="mode==='replace'">{{ tr(...phrases.newPassphrase) }}
              <input v-model="password" class="form-control form-control-sm" type="password" maxlength="4096" autocomplete="new-password">
            </label>
          </template>
          <button type="button" class="btn btn-sm btn-primary" :disabled="!valid" @click="review">{{ tr(...phrases.reviewChangesAlt) }}</button>
        </template>
        <template v-else>
          <dl><template v-for="key in [...paths,'serverName']" :key="key"><dt>{{ labels[key] }}</dt><dd>{{ fields[key]||'—' }}</dd></template>
            <dt>{{ tr(...phrases.keyPassphrase) }}</dt><dd>{{ mode==='keep'?tr(...phrases.keep):mode==='none'?tr(...phrases.noneAlt):tr(...phrases.replace) }}</dd>
          </dl>
          <p>{{ tr(...phrases.theServerValidatesTheKeyPairValidity) }}</p>
          <button type="button" class="btn btn-sm btn-outline-secondary me-2" @click="phase='edit'">{{ tr(...phrases.back) }}</button>
          <button type="button" class="btn btn-sm btn-primary" @click="save">{{ tr(...phrases.validateAndSaveHttps) }}</button>
        </template>
      </template>
      <button type="button" class="btn btn-sm btn-outline-secondary ms-2" @click="cancel">{{ tr(...phrases.cancel) }}</button>
    </fieldset>
  </section>
</template>
<style scoped>
.studio-tls{padding:1rem;border:1px solid var(--bs-border-color);border-radius:.8rem;overflow-wrap:anywhere}
header{margin-bottom:.6rem}p,dl{font-size:.9rem;margin-bottom:.7rem}label{display:block;font-size:.87rem;margin-bottom:.7rem}
code{display:block;overflow-wrap:anywhere;margin-bottom:.75rem}fieldset{min-width:0}
</style>
