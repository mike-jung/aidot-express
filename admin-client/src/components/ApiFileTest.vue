<script setup>
import { ref, shallowRef, watch, computed, onBeforeUnmount } from 'vue';
import { useAuthStore } from '../stores/auth';
import { locale } from '../composables/useI18n';
import { canShare, fileIssue, listPath, shareAddress, testFileRequest, uploadPath } from '../utils/apiFileTransfer.js';
import { confirmDialog } from '../composables/useConfirm';
import labels from '../locales/ui/apiFileTest.js';
import Pagination from './Pagination.vue';

const props=defineProps({ targets:{type:Array,required:true}, initial:{type:String,default:''} });
const auth=useAuthStore();
const fileLabel = key => labels[key]?.[locale.value==='ko'?0:1] || labels.request[locale.value==='ko'?0:1];
const base=ref(props.initial || props.targets.find(r=>r.note || r.managed)?.base || '');
const target=computed(()=>props.targets.find(r=>r.base===base.value));
const image=ref(true), picker=ref(), local=shallowRef(), original=shallowRef();
const result=shallowRef(), saved=ref(''), items=ref(null), page=ref(1);
const shown=computed(()=>items.value?.slice((page.value-1)*5,page.value*5));
const pending=ref(''), problem=ref(''), notice=ref(''), preview=ref(''), selected=ref('');
const size = n => n.toLocaleString(locale.value)+' '+fileLabel('bytes');
const policy=shallowRef(null), checking=ref(false), policyError=ref(false);
const publishUpload=ref(false);
const visibility=computed(()=>publishUpload.value?'public':'private');
const fileApi=computed(()=>target.value && uploadPath(target.value,image.value,visibility.value));
const scopeLabel = value => value==='owner'?fileLabel('scopeOwner'):value==='members'?fileLabel('scopeMembers'):fileLabel('scopeAdmin');
const linkLabel = value => value==='owner'?fileLabel('linksOwner'):value==='admin'?fileLabel('linksAdmin'):fileLabel('linksOff');
let policyRequest;
let current;
const downloads=new Map();
function revoke(url) {
  clearTimeout(downloads.get(url));
  downloads.delete(url);
  URL.revokeObjectURL(url);
}
function clearPreview(){
  if(preview.value)revoke(preview.value);
  preview.value='';selected.value='';
}
function reset() {
  publishUpload.value=false;
  current?.abort();
  current=null;
  clearPreview();
  for(const url of downloads.keys()) revoke(url);
  original.value=local.value=result.value=items.value=null;
  pending.value=problem.value=notice.value=saved.value='';
  page.value=1;
  if(picker.value)picker.value.value='';
}
async function checkPolicy(){
  publishUpload.value=false;
  policyRequest?.abort();
  policy.value=null;
  checking.value=policyError.value=false;
  if(!target.value?.access)return;
  const controller=policyRequest=new AbortController();
  const timer=setTimeout(()=>controller.abort(),10000);
  checking.value=true;
  try{
    const data=await testFileRequest({target:target.value,action:'access',token:auth.accessToken,signal:controller.signal});
    if(policyRequest===controller && !controller.signal.aborted)policy.value=data.policy;
  } catch {
    // Keep the private file workflow available. No link actions without a verified policy.
    if(policyRequest===controller)policyError.value=true;
  } finally {
    clearTimeout(timer);
    if(policyRequest===controller){
      checking.value=false;
      policyError.value=!policy.value;
    }
  }
}
watch([target,()=>auth.user?.id,()=>auth.user?.username,()=>auth.isLoggedIn],()=>{
  reset();image.value=true;checkPolicy();
},{immediate:true});
watch(image,reset);
onBeforeUnmount(()=>{policyRequest?.abort();policyRequest=null;reset();});
function pick(event) {
  const file=event.target.files?.[0];
  event.target.value='';
  if(!file)return;
  publishUpload.value=false;
  problem.value=fileIssue(file,image.value);
  local.value=problem.value?null:file;
  result.value=null;notice.value='';
}
async function changeLink(row,action) {
  if(pending.value || !canShare(target.value,policy.value,row))return;
  const allowed=await confirmDialog({
    title:fileLabel(action), message:row.fileName,
    detail:action==='publish'?fileLabel('confirmPublish'):fileLabel('confirmUnpublish'),
    confirmText:fileLabel(action),cancelText:fileLabel('back'),
    variant:'danger',icon:'bi-link-45deg'
  });
  if(allowed && items.value?.includes(row) && canShare(target.value,policy.value,row))await run(action,row);
}
async function copyLink(row) {
  const currentRow=()=>row && (items.value?.includes(row) || result.value?.saved===row);
  if(pending.value || !currentRow())return;
  notice.value=problem.value='';
  try{
    const url=shareAddress(target.value,policy.value,row);
    await navigator.clipboard.writeText(url);
    if(currentRow())notice.value='copied';
  }catch{
    if(currentRow())problem.value='copyFailed';
  }
}
async function run(action,row) {
  if (pending.value || !target.value) return;
  const controller=new AbortController();
  current=controller;
  pending.value=action;
  notice.value=problem.value='';
  clearPreview();
  result.value=null;
  if (action==='list'){items.value=null;page.value=1;}
  const timer=setTimeout(()=>controller.abort(),45000);
  try {
    const file=action==='upload'?local.value:row?.url===saved.value?original.value:null;
    const data=await testFileRequest({target:target.value,action,token:auth.accessToken,policy:policy.value,
      visibility:action==='upload'?visibility.value:'private',image:image.value,file,row,signal:controller.signal});
    if(current!==controller)return;
    controller.signal.throwIfAborted();
    const {blob,publicUrl,rows,...record}=data;
    result.value=record;
    if(action==='upload'){
      saved.value=data.saved?.url || '';
      original.value=data.saved?file:null;
      items.value=local.value=null;
      notice.value=publishUpload.value?'uploadedPublic':target.value.list?'uploadOk':'uploaded';
    } else if(action==='list'){
      items.value=rows;notice.value='ready';
    } else if(action==='publish'||action==='unpublish'){
      row.publicUrl=publicUrl;
      notice.value=publicUrl?'published':'unpublished';
    } else {
      const url=URL.createObjectURL(blob);
      selected.value=row.url;
      if(action==='preview'){
        preview.value=url;notice.value='reading';
      } else {
        const link=document.createElement('a');
        link.href=url;link.download=row.fileName;
        document.body.append(link);link.click();link.remove();
        downloads.set(url,setTimeout(()=>revoke(url),30000));
        notice.value='received';
      }
    }
  } catch(error){
    if(current!==controller)return;
    problem.value=controller.signal.aborted?'cancelled':error.code==='response'?'responseError':error.code||'request';
    if(target.value.managed && (error.code==='denied' || error.code==='outdated')){
      items.value=null;checkPolicy();
    }
    if(error.status)result.value={status:error.status};
    if(action==='upload' && (!error.status || error.status<300)) {
      local.value=null;notice.value=publishUpload.value?'checkLinks':'uncertain';
    }
    if(action==='publish'||action==='unpublish'){
      items.value=null;notice.value='checkLinks';checkPolicy();
    }
  } finally {
    clearTimeout(timer);
    if(current===controller){
      if(action==='upload')publishUpload.value=false;
      current=null;pending.value='';
    }
  }
}
</script>

<template>
  <section class="ft" data-testid="file-test" :aria-label="fileLabel('title')">
    <div class="targets">
      <label for="ft-api">{{fileLabel('controller')}}</label>
      <select class="form-select" id="ft-api" v-model="base" :disabled="!!pending">
        <option disabled value="">{{fileLabel('chooseRoute')}}</option>
        <option v-for="r in targets" :key="r.base" :value="r.base">{{r.name}} · {{r.base}}</option>
      </select>
      <span v-if="target?.note && !target.outdated && !target.access" class="private"><i class="bi bi-shield-lock"></i> {{fileLabel('private')}}</span>
    </div>
    <p v-if="!targets.length" class="alert alert-secondary mt-3">{{fileLabel('unsupported')}}</p>
    <p v-else-if="target?.outdated" class="alert alert-warning mt-3" role="alert">{{fileLabel('outdated')}}</p>
    <template v-else-if="target">
      <div v-if="target.access" class="policy" data-testid="file-access" aria-live="polite">
        <span v-if="checking">{{fileLabel('checking')}}</span>
        <template v-else-if="policyError">
          <span class="text-danger">{{fileLabel('policyError')}}</span>
          <button type="button" class="btn btn-sm btn-outline-secondary" :disabled="!!pending" @click="checkPolicy">{{fileLabel('retry')}}</button>
        </template>
        <template v-else-if="policy">
          <span class="private"><i class="bi bi-shield-lock"></i> {{fileLabel('scope')}} · {{scopeLabel(policy.scope)}}</span>
          <span>{{fileLabel('access')}} · <b>{{scopeLabel(policy.access)}}</b></span>
          <span>{{fileLabel('links')}} · <b>{{linkLabel(policy.publicLinks)}}</b></span>
          <small>{{policy.publicLinks==='off'?fileLabel('loginOnly'):fileLabel('linkHint')}}</small>
        </template>
      </div>
      <p v-if="target.shared" class="alert alert-warning my-3" role="alert">{{fileLabel('shared')}}</p>
      <p v-else-if="!target.note && !target.managed" class="text-secondary mt-2">{{fileLabel('schema')}}</p>
      <div class="work">
        <section>
          <div class="heading"><strong>{{fileLabel('data')}}</strong>
            <div class="btn-group" v-if="!target.imageOnly">
              <button type="button" v-for="mode in [true,false]" :key="String(mode)" class="btn btn-sm" :class="image===mode?'btn-primary':'btn-outline-secondary'" @click="image=mode" :aria-pressed="image===mode" :disabled="!!pending">{{fileLabel(mode?'image':'files')}}</button>
            </div>
          </div>
          <div class="route"><b>POST</b> {{fileApi}}</div>
          <div class="pick">
            <input hidden type="file" data-testid="attachment" ref="picker" :accept="image?'image/png,image/jpeg,image/webp':undefined" @change="pick" />
            <i :class="local?'bi bi-file-earmark-check':'bi bi-paperclip'" aria-hidden="true"></i>
            <strong v-if="local">{{local.name}} · {{size(local.size)}}</strong>
            <span v-else>{{fileLabel(image?'imageHint':'fileHint')}}</span>
            <div class="d-flex gap-1">
              <button type="button" class="btn btn-outline-primary btn-sm" :disabled="!!pending" @click="picker.click()" data-testid="choose-file">{{fileLabel(local?'changed':'file')}}</button>
              <button type="button" v-if="local" class="btn btn-sm btn-link" :disabled="!!pending" @click="local=null;publishUpload=false">{{fileLabel('clear')}}</button>
            </div>
          </div>
          <div v-if="canShare(target,policy)" class="form-check mt-3">
            <input id="ft-publish" class="form-check-input" type="checkbox" data-testid="publish-on-upload"
              v-model="publishUpload" :disabled="!local||!!pending" aria-describedby="ft-publish-hint" autocomplete="off" />
            <label class="form-check-label" for="ft-publish">{{fileLabel('publishUpload')}}</label>
            <small id="ft-publish-hint" class="d-block" :class="publishUpload?'text-danger':'text-secondary'">{{fileLabel('publicWarning')}}</small>
          </div>
          <div class="d-flex gap-2 align-items-center justify-content-between mt-3">
            <code>multipart/form-data · file</code>
            <button type="button" data-testid="upload-file" class="btn btn-primary" :disabled="!local||!!pending||checking||(target.managed&&!policy)" @click="run('upload')"><i class="bi bi-upload me-2"></i>{{fileLabel('upload')}}</button>
          </div>
        </section>
        <section>
          <div class="heading"><strong>{{fileLabel('server')}} <small v-if="items">({{items.length}})</small></strong>
            <button type="button" class="btn btn-outline-primary btn-sm" data-testid="list-files" :disabled="!target.list||!target.download&&!target.shared||!!pending||checking" @click="run('list')"><i class="bi bi-arrow-repeat me-1"></i>{{fileLabel('list')}}</button>
          </div>
          <div v-if="target.list" class="route get"><b>GET</b> {{listPath(target,image)}}</div>
          <p v-if="!items?.length" class="empty">{{fileLabel(!target.list||!target.download&&!target.shared?'noList':items?'noFiles':'listTip')}}</p>
          <div v-for="r in shown" :key="r.url" class="entry" :class="{selected:r.url===selected}" data-testid="file-row">
            <div class="name"><span>{{r.fileName}}</span>
              <small>{{size(r.size)}} <b v-if="r.url===saved">{{fileLabel('latest')}}</b></small>
            </div>
            <button v-if="/\.(png|webp|jpe?g)$/i.test(r.fileName)" type="button" class="btn btn-sm btn-light" :disabled="!!pending" @click="run('preview',r)">{{fileLabel('preview')}}</button>
            <div v-if="canShare(target,policy,r)" class="link-actions">
              <button type="button" v-if="r.publicUrl===null" class="btn btn-sm btn-outline-secondary" data-testid="publish-file" :disabled="!!pending" @click="changeLink(r,'publish')"><i class="bi bi-link-45deg"></i> {{fileLabel('publish')}}</button>
              <template v-else-if="r.publicUrl">
                <button type="button" class="btn btn-sm btn-outline-secondary" data-testid="copy-file-link" :disabled="!!pending" @click="copyLink(r)">{{fileLabel('copyLink')}}</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-testid="unpublish-file" :disabled="!!pending" @click="changeLink(r,'unpublish')">{{fileLabel('unpublish')}}</button>
              </template>
            </div>
            <button type="button" class="btn btn-sm btn-outline-primary" :disabled="!!pending" @click="run('download',r)">{{fileLabel('download')}}</button>
          </div>
          <Pagination v-if="items?.length>5" v-model:page="page" :total-pages="Math.ceil(items.length/5)" :window-size="5"/>
          <div v-if="preview" class="preview"><img :src="preview" :alt="fileLabel('preview')" @error="clearPreview();problem='noPreview'" /></div>
        </section>
      </div>
      <section v-if="pending||result||problem||notice" class="receipt" aria-live="polite">
        <div class="d-flex align-items-center gap-2 flex-wrap">
          <strong>{{fileLabel('status')}}</strong>
          <template v-if="pending"><span class="spinner-border spinner-border-sm"></span> {{fileLabel('wait')}}
            <button type="button" class="btn btn-sm btn-outline-danger" @click="current?.abort()">{{fileLabel('cancel')}}</button>
          </template>
          <span v-if="result" :class="result.status<300?'ok':'text-danger'">HTTP {{result.status}}</span>
          <small v-if="result?.ms!=null">{{result.ms}} ms</small>
          <span v-if="problem" role="alert" class="text-danger">{{fileLabel(problem)}}</span>
          <span v-if="notice">{{fileLabel(notice)}}</span>
          <b class="ok" v-if="result?.match"><i class="bi bi-check-circle-fill"></i> {{fileLabel('verified')}}</b>
        </div>
        <code v-if="result?.path">{{result.method}} {{result.path}}</code>
        <div v-if="result?.saved" class="d-flex flex-wrap align-items-center gap-2">
          <span>{{result.saved.fileName}} · {{size(result.saved.size)}}</span>
          <button v-if="result.saved.publicUrl && canShare(target,policy,result.saved)" type="button" class="btn btn-sm btn-outline-secondary"
            data-testid="copy-upload-link" @click="copyLink(result.saved)">{{fileLabel('copyLink')}}</button>
        </div>
        <details v-if="result?.json"><summary>{{fileLabel('response')}}</summary><pre>{{result.json}}</pre></details>
      </section>
      <p class="small text-secondary mt-3 mb-0"><i class="bi bi-info-circle me-1"></i>{{fileLabel('session')}}</p>
    </template>
  </section>
</template>

<style scoped>
.ft{--edge:var(--bs-border-color);--soft:var(--bs-tertiary-bg);font-size:.9rem;line-height:1.52;overflow-wrap:anywhere}
.targets,.heading,.entry{display:flex;gap:.65rem;align-items:center;flex-wrap:wrap}
.targets label,.heading{font-weight:650}
.targets select{flex:1;max-width:36rem;min-width:min(100%,16rem);font-size:.94rem}
.private,.ok{color:var(--bs-success-text-emphasis);font-weight:650}
.private{border-radius:1.3rem;background:var(--bs-success-bg-subtle);padding:.32rem .75rem}
.policy,.link-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}
.policy{gap:.4rem 1rem;margin-top:.85rem}
.policy small{flex-basis:100%;color:var(--bs-secondary-color)}
.link-actions{order:1;flex-basis:100%;justify-content:flex-end}
.work{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,6fr);gap:1rem;margin-top:1.15rem}
.work>section,.receipt{padding:1.15rem;border:1px solid var(--edge);border-radius:.85rem;min-width:0}
.heading{justify-content:space-between;min-height:2rem;font-size:1rem}
.route,code{font: .82rem/1.5 var(--bs-font-monospace);color:var(--bs-emphasis-color)}
.route{margin:1rem 0}
.route b{color:var(--bs-primary);margin-right:.2rem}
.get b{color:var(--bs-success-text-emphasis)}
.pick,.empty,.preview{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.55rem;background:var(--soft);color:var(--bs-secondary-color);padding:1rem;text-align:center;min-height:10rem;border-radius:.65rem}
.pick{border:1px dashed var(--bs-secondary-color)}
.pick>i{font-size:1.55rem;color:var(--bs-primary)}
.empty{min-height:13.4rem}
.entry{padding:.7rem .45rem;border-top:1px solid var(--edge);gap:.4rem}
.selected{background:var(--bs-primary-bg-subtle)}
.name{display:grid;gap:.22rem;flex:1;min-width:min(11.5rem,100%)}
.name small{color:var(--bs-secondary-color)}
.name b{margin-left:.4rem;color:var(--bs-primary-text-emphasis)}
.preview{padding:.5rem;margin-top:.35rem;min-height:6rem}
.preview img{max-height:9rem;max-width:100%;object-fit:contain}
.receipt{display:grid;gap:.42rem;margin-top:1rem;background:var(--soft)}
.receipt pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:18rem;margin:1rem 0 0}
.receipt summary{color:var(--bs-primary);width:fit-content}
@media(max-width:1050px){.work{grid-template-columns:1fr}}
</style>
