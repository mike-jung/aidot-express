<script setup>
import copyText from '../../locales/ui/WidgetOptions.js';
import {computed,ref,useId,watch} from 'vue';
import http from '../../api/http';
import {transferRoutes} from '../../utils/apiFileTransfer.js';
import {validTransferApi} from '../../generator/widget-templates/fileTransfer.js';
import {locale} from '../../composables/useI18n';
const transferOptions=useId();
const props=defineProps({widget:Object});
const emit=defineEmits(['update']);
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const registered=ref([]);
const isPublicExample=computed(()=>props.widget.config?.api==='/api/uploads');
const selectedFileApi=computed(()=>registered.value.find(r=>r.base===(props.widget.config?.api ?? '/api/note-files')));
const imageOnly=computed(()=>isPublicExample.value||selectedFileApi.value?.imageOnly);
const fileLimit=computed(()=>props.widget.config?.profile==='file' && !isPublicExample.value ? 20 : 5);
watch(()=>props.widget.kind,async(kind,prev,onCleanup)=>{
  registered.value=[];
  if(kind!=='fileTransfer')return;
  const controller=new AbortController();
  onCleanup(()=>controller.abort());
  try{
    const {data}=await http.get('/api/admin/routes',{signal:controller.signal});
    if(!controller.signal.aborted){
      registered.value=transferRoutes(data.data).filter(r=>validTransferApi(r.base)&&r.download&&r.list&&!r.shared&&!r.outdated);
    }
  }catch{ /* The saved or typed path remains available without catalog access. */ }
},{immediate:true});
const options=computed(()=>{
  const label=['labelField',tr(...copyText.msgLabelField),'text','title'];
  const colors=['primary','secondary','success','danger','warning','info','dark','light'];
  const save=['buttonLabel',tr(...copyText.msgSubmitLabel)];
  const confirm=['confirmBeforeSubmit',tr(...copyText.msgConfirmSubmission),'checkbox'];
  return ({
    fileTransfer:[
      ['api',tr(...copyText.msgUploadAPI),'transfer','/api/product/files'],
      ...(imageOnly.value?[]:[
        ['profile',tr(...copyText.msgProfile),'profile'],
        ['showPublicLinks',tr(...copyText.msgShowPublicLinks),'checkbox'],
      ]),
      ['maxMB',tr(...copyText.msgMaximumSizeMB),'number','5'],
      ['chooseLabel',tr(...copyText.msgFileInputLabel)],
      ['submitLabel',tr(...copyText.msgUploadLabel)],
      ['showList',tr(...copyText.msgShowServerList),'checkbox'],
    ],
    chart:[['chartType',tr(...copyText.msgChart),['bar','line','pie','doughnut']],label,['valueField',tr(...copyText.msgValueField),'text','price']],
    timeline:[['timeField',tr(...copyText.msgTimeField),'text','date'],label],
    calendar:[['dateField',tr(...copyText.msgDateField),'text','date'],label],
    progress:[['max',tr(...copyText.msgMaximum),'number','100']],
    image:[['src',tr(...copyText.msgImagePath),'text','/assets/photo.jpg'],['alt',tr(...copyText.msgAlternativeText)]],
    markdown:[['body',tr(...copyText.msgContent),'textarea']],
    button:[['variant',tr(...copyText.msgButtonStyle),colors]],
    formDialog:[['dialogTitle',tr(...copyText.msgDialogTitle)],save,['buttonVariant',tr(...copyText.msgButtonStyle),colors],confirm],
    form:[save,confirm],
    queryForm:[['submitLabel',tr(...copyText.msgQueryLabel)]],
    list:[['maxRows',tr(...copyText.msgRowsShown),'number','5']],
    listPaged:[['perPage',tr(...copyText.msgPageSize),'number','10']],
    search:[['placeholder',tr(...copyText.msgPlaceholder)]],
  })[props.widget.kind]||[];
});
function set(key,event,type){
  const el=event.target;
  let value=type==='checkbox'?el.checked:el.value;
  if(type==='transfer'){
    value=el.value.trim();
    if(!validTransferApi(value)){
      el.setCustomValidity(tr(...copyText.msgInvalidFileApi));
      el.reportValidity();
      return;
    }
    el.value=value;
  }
  if(type==='number'){
    value=Math.max(1,Math.min(key==='maxMB'?fileLimit.value:key==='max'?1e9:500,Math.floor(Number(value)||1)));
    el.value=String(value);
  }
  const config={...props.widget.config,[key]:value};
  if(props.widget.kind==='fileTransfer' && (key==='profile'||key==='api')){
    if(config.api==='/api/uploads'||registered.value.find(r=>r.base===config.api)?.imageOnly)config.profile='image';
    const attachment=config.profile==='file';
    if(!attachment)config.maxMB=Math.min(5,config.maxMB||5);
    if(!config.chooseLabel||['이미지 선택','Choose an image','파일 선택','Choose a file'].includes(config.chooseLabel)){
      config.chooseLabel=attachment?tr(...copyText.msgPickFile):tr(...copyText.msgPickImage);
    }
  }
  if(key==='buttonLabel')config.submitLabel=value;
  emit('update',config);
}
</script>
<template>
 <div v-if="options.length" class="options">
  <label v-if="widget.kind==='fileTransfer' && registered.length">
    {{tr(...copyText.msgRegisteredApi)}}
    <select class="form-select form-select-sm" :value="selectedFileApi?.base || ''" @change="set('api',$event,'transfer')">
      <option disabled value="">{{tr(...copyText.msgSelectRoute)}}</option>
      <option v-for="r in registered" :key="r.base" :value="r.base">{{r.base}}</option>
    </select>
  </label>
  <label v-for="[key,title,type,example] in options" :key="key">
    {{title}}
    <template v-if="type==='transfer'">
      <input type="text" class="form-control form-control-sm" :list="transferOptions"
        :value="widget.config?.api ?? '/api/note-files'" :placeholder="example"
        autocomplete="off" spellcheck="false" @input="$event.target.setCustomValidity('')" @change="set(key,$event,type)">
      <datalist :id="transferOptions">
        <option value="/api/note-files"/>
        <option value="/api/uploads"/>
        <option v-for="r in registered.filter(r=>!r.note)" :key="r.base" :value="r.base"/>
        <option v-if="validTransferApi(widget.config?.api) && !['/api/note-files','/api/uploads'].includes(widget.config.api) && !registered.some(r=>r.base===widget.config.api)" :value="widget.config.api"/>
      </datalist>
    </template>
    <select v-else-if="type==='profile'" class="form-select form-select-sm" :value="widget.config?.profile || 'image'" @change="set(key,$event,type)">
      <option value="image">{{tr(...copyText.msgImages)}}</option>
      <option value="file">{{tr(...copyText.msgAttachments)}}</option>
    </select>
    <select v-else-if="Array.isArray(type)" class="form-select form-select-sm" :value="widget.config?.[key]||type[0]" @change="set(key,$event,type)">
      <option v-for="v in type" :key="v" :value="v">{{tr(({bar:'막대',line:'꺾은선',pie:'원형',doughnut:'도넛',primary:'기본',secondary:'보조',success:'성공',danger:'위험',warning:'경고',info:'정보',dark:'어둡게',light:'밝게'})[v]||v,v)}}</option>
    </select>
    <textarea v-else-if="type==='textarea'" rows="5" :value="widget.config?.[key]" class="form-control form-control-sm" @change="set(key,$event,type)"/>
    <input v-else-if="type==='checkbox'" type="checkbox" :checked="key==='showPublicLinks'?widget.config?.[key]!==false:widget.config?.[key]" @change="set(key,$event,type)">
    <input v-else class="form-control form-control-sm" :type="type||'text'" :min="type==='number'?1:undefined" :max="key==='maxMB'?fileLimit:undefined" :value="widget.config?.[key]" :placeholder="example" @change="set(key,$event,type)">
  </label>
  <small v-if="widget.kind==='fileTransfer'" class="text-secondary">
    {{tr(...(isPublicExample?copyText.msgAlwaysPublic:imageOnly?copyText.msgLegacyImages:copyText.msgUseNoteFileControllerOrTheBuiltInApiUploads))}}
  </small>
 </div>
</template>
<style scoped>
.options{display:grid;gap:8px;margin-bottom:14px;padding:10px;background:var(--bs-tertiary-bg);border-radius:10px;font-size:.8rem}
label{display:grid;grid-template-columns:minmax(72px,35%) minmax(0,1fr);align-items:center;gap:6px}
textarea{grid-column:1/-1}
input[type=checkbox]{justify-self:end}
</style>
