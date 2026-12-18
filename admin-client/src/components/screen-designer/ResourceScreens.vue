<script setup>
import {computed, ref, onBeforeUnmount} from 'vue';
import {locale} from '../../composables/useI18n';
import http from '../../api/http';
import {readResource, resourceScreens} from '../../generator/screens/resourceScreens';
import {validName} from '../../generator/screens/formFields';

const props=defineProps({screens:Array,saving:Boolean,save:Function});
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const dialog=ref(null);
const controllers=ref([]);
const selected=ref('');
const title=ref('');
const rowKey=ref('');
const info=ref(null);
const busy=ref(false);
const pending=ref(false);
const error=ref('');
let request;
function cancel() { request?.abort(); }
onBeforeUnmount(cancel);
async function load(operation) {
  cancel();
  const task=request=new AbortController();
  busy.value=true;
  error.value='';
  const get=async(url,params={})=>{
    const response=await http.get(url,{params,signal:task.signal,timeout:9000});
    return response.data?.data;
  };
  try {
    await operation(get,task.signal);
  } catch(e) {
    if(!task.signal.aborted)error.value=e.response?.data?.message || e.message;
  } finally { if(task===request)busy.value=false; }
}
function open(){
  info.value=null;
  selected.value='';
  title.value='';
  controllers.value=[];
  dialog.value.showModal();
  load(async(get,signal)=>{
    const items=await get('/api/admin/controllers/paged',{page:1,perPage:200});
    if(!signal.aborted)controllers.value=(items||[]).filter(c=>!/^\/api\/(admin|auth)(\/|$)/i.test(c.base_path||c.basePath||''));
  });
}
function select(){
  info.value=null;
  const ctrl=controllers.value.find(c=>c.id===selected.value);
  title.value=ctrl?.name?.replace(/Controller$/,'') || '';
  load(async(get,signal)=>{
    if(!ctrl)return;
    const detail=await get('/api/admin/controllers/'+encodeURIComponent(ctrl.id));
    if(signal.aborted)return;
    const result=await readResource({...ctrl,...detail},get);
    if(signal.aborted)return;
    if(!result)error.value=tr('GET 목록 경로가 있는 업무 컨트롤러를 선택하세요.','Choose a resource controller with a GET collection route.');
    rowKey.value=result?.key||'';
    info.value=result;
  });
}
const screensToAdd=computed(()=>resourceScreens(props.screens,info.value,title.value,rowKey.value.trim(),locale.value));
async function add(){
  if(!screensToAdd.value.length||props.saving||busy.value||pending.value)return;
  pending.value=true;
  try{
    await props.save([...props.screens,...screensToAdd.value]);
    dialog.value.close();
  }catch(e){error.value=e.response?.data?.message || e.message;}
  finally{pending.value=false;}
}
</script>
<template>
  <button type="button" class="btn btn-sm btn-outline-primary me-2" :disabled="saving" @click="open">
    <i class="bi bi-collection me-1"></i>{{tr('업무 화면 묶음','Resource screens')}}
  </button>
  <Teleport to="body">
    <dialog ref="dialog" aria-labelledby="resource-title" @cancel.prevent @close="cancel">
      <form @submit.prevent="add">
        <header>
          <strong id="resource-title">{{tr('업무 화면 묶음','Resource screens')}}</strong>
          <button type="button" class="btn-close" :disabled="pending" :aria-label="tr('닫기','Close')" @click="dialog.close()"></button>
        </header>
        <div class="content">
          <label>{{tr('컨트롤러','Controller')}}
            <select class="form-select" v-model="selected" :disabled="pending" @change="select">
              <option value="" disabled>{{tr('연결할 컨트롤러 선택','Choose a controller')}}</option>
              <option v-for="c in controllers" :key="c.id" :value="c.id">{{c.name}} · {{c.base_path || c.basePath}}</option>
            </select>
          </label>
          <div v-if="busy" role="status" class="text-secondary">{{tr('API 구성 확인 중…','Reading API metadata…')}}</div>
          <template v-else-if="info">
            <div class="inputs">
              <label>{{tr('업무 이름','Resource name')}}<input class="form-control" v-model="title" maxlength="48" required /></label>
              <label v-if="info.detail">{{tr('목록의 고유값 필드','Unique field in list')}}<input class="form-control" v-model="rowKey" maxlength="80" required /></label>
            </div>
            <div v-if="info.detail&&!validName(rowKey.trim())" class="text-danger">{{tr('목록 응답의 필드명을 확인하세요.','Check the row identifier.')}}</div>
            <div v-else-if="title.trim()&&!screensToAdd.length" class="text-danger">{{tr('업무 이름에서 특수 기호를 빼 주세요.','Remove special characters from the name.')}}</div>
            <article v-for="s in screensToAdd" :key="s.screenKind">
              <strong>{{s.title}}</strong>
              <div v-for="w in s.rows.flatMap(r=>r.widgets).filter(w=>w.source)" :key="w.id">
                <code>{{w.source.method}} {{w.source.path}}</code>
                <small v-if="w.config.fields?.length">{{w.config.fields.map(f=>f.label).join(' · ')}}</small>
              </div>
            </article>
            <small v-if="info.detail && screensToAdd.length">{{tr('선택한 행','Selected row')}} · {{rowKey}} → :{{info.key}}</small>
            <small v-if="(info.create&&!info.create.fields.length)||(info.edit&&!info.edit.fields.length)" class="text-warning-emphasis">
              {{tr('입력란을 찾지 못한 폼은 제외했습니다. 연결된 서비스와 SQL을 확인하세요.','Forms without fields were skipped. Check the service and SQL.')}}
            </small>
          </template>
          <div v-if="error" class="text-danger" role="alert">{{error}}</div>
        </div>
        <footer>
          <small>{{tr('화면만 추가합니다. 업무 데이터는 바뀌지 않습니다.','Only screen definitions are saved.')}}</small>
          <button type="submit" class="btn btn-primary" :disabled="pending||busy||saving||!screensToAdd.length">
            {{screensToAdd.length ? tr(screensToAdd.length+'개 화면 추가','Add '+screensToAdd.length+' screens') : tr('화면 추가','Add screens')}}
          </button>
        </footer>
      </form>
    </dialog>
  </Teleport>
</template>
<style scoped>
dialog{width:min(590px,94vw);border:1px solid var(--bs-border-color);border-radius:18px;padding:0;background:var(--bs-body-bg);color:var(--bs-body-color);box-shadow:0 24px 96px #06193338}
dialog::backdrop{background:#0e1d376b}
form{display:grid;grid-template-rows:auto minmax(0,1fr) auto;max-height:88dvh}
header,footer,.inputs,article{display:flex;align-items:center;gap:14px;justify-content:space-between}
header,footer,.content{padding:18px 22px}
header{font-size:1.12rem;border-bottom:1px solid var(--bs-border-color)}
.content{overflow:auto;display:grid;gap:11px;font-size:.875rem}
label{width:100%;font-weight:600}
input,select{margin-top:5px;font-size:.9rem}
article{padding:10px 14px;background:var(--bs-tertiary-bg);border-radius:9px;flex-wrap:wrap;overflow-wrap:anywhere}
article>div{margin-left:auto;text-align:right}
small{display:block;color:var(--bs-secondary-color)}
code{font-size:.82rem;color:var(--bs-primary-text-emphasis)}
footer{border-top:1px solid var(--bs-border-color);font-size:.88rem}
footer button{white-space:nowrap}
@media(max-width:470px){.inputs,footer{flex-wrap:wrap}.content,header,footer{padding:14px}footer button{width:100%}}
</style>
