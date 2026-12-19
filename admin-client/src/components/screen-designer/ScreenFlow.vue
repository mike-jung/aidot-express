<script setup>
import copyText from '../../locales/ui/ScreenFlow.js';
import {ref,computed,watch} from 'vue';
import {locale} from '../../composables/useI18n';
import {effectiveParams, rowFieldCandidates} from '../../generator/screens/compositeSchema';
import {changeLink,linksFor,triggers} from '../../generator/screens/screenFlow';
import {validName} from '../../generator/screens/formFields';

const props=defineProps({screens:Array, saving:Boolean, save:Function});
const emit=defineEmits(['edit']);
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const from=ref('');
const trigger=ref('');
const to=ref('');
const fields=ref({});
const label=ref('');
const open=ref(false);
const note=ref('');
const screen=computed(()=>props.screens.find(s=>s.id===from.value));
const choices=computed(()=>triggers(screen.value));
const widget=computed(()=>choices.value.find(w=>w.id===trigger.value));
const single=computed(()=>!widget.value||widget.value.kind==='button');
const destinations=computed(()=>props.screens.filter(s=>s!==screen.value));
const target=computed(()=>destinations.value.find(s=>s.id===to.value));
const params=computed(()=>target.value?effectiveParams(target.value):[]);
const routeKeys=computed(()=>screen.value?effectiveParams(screen.value).map(p=>p.name):[]);
const missing=computed(()=>params.value.some(p=>(p.required||!!fields.value[p.name]) && ((single.value&&!routeKeys.value.includes(fields.value[p.name]))||!validName(fields.value[p.name]))));
const links=computed(()=>linksFor(props.screens));
function chooseSource(id,triggerId){
  from.value=id;
  selectTrigger(triggerId??choices.value.find(w=>w.kind!=='button')?.id??'');
}
function selectTrigger(id){
  trigger.value=id;
  const old=widget.value?.onRowClick;
  selectTarget(old?.target||'');
}
function selectTarget(id){
  to.value=id;
  label.value='';
  const previous=widget.value?.onRowClick;
  fields.value=Object.fromEntries(params.value.map(p=>[p.name,
    previous?.target===id && previous.params?.[p.name]?.startsWith('row.') ? previous.params[p.name].slice(4):(!p.required && single.value && !routeKeys.value.includes(p.name)?'':p.name)]));
}
watch(()=>props.screens,items=>{
  if(!screen.value || (trigger.value && !widget.value))chooseSource(items[0]?.id||'');
  if(!target.value)to.value='';
},{immediate:true});
async function apply(remove=false){
  try{
    const next=changeLink(props.screens,from.value,trigger.value,remove?'':to.value,fields.value,label.value);
    const newId=trigger.value || next.find(s=>s.id===from.value).rows.at(-1).widgets[0].id;
    await props.save(next);
    selectTrigger(newId);
    note.value=remove?tr(...copyText.msgLinkRemoved):tr(...copyText.msgSavedTryThePreview);
  }catch(e){note.value=e.message}
}
</script>
<template>
  <section class="flow">
    <div class="summary">
      <strong><i class="bi bi-diagram-3"></i> {{ tr(...copyText.msgScreenLinks) }} · {{links.length}}</strong>
      <button v-if="screens.length>1" type="button" class="btn btn-sm btn-outline-primary" :aria-expanded="open" @click="open=!open;note=''">
        {{ open?tr(...copyText.msgCollapse):tr(...copyText.msgEditLinks) }}
      </button>
      <small v-else>{{tr(...copyText.msgAddASecondScreenToConnectThem)}}</small>
    </div>
    <div v-for="link in links" :key="link.screen.id+link.widget.id" class="link-row">
      <button type="button" @click="emit('edit',link.screen)">{{link.screen.title}}</button>
      <span>{{link.widget.title||link.widget.kind}}</span> →
      <button v-if="link.target" type="button" @click="emit('edit',link.target)">{{link.target.title}}</button>
      <small v-if="link.issues.length" class="text-danger">{{link.issues[0].message}}</small>
      <button type="button" class="ms-auto" @click="open=true;chooseSource(link.screen.id,link.widget.id);note=''">{{tr(...copyText.msgEdit)}}</button>
    </div>
    <div v-if="open && screens.length>1" class="link-editor" @input="note=''">
      <div class="config">
        <label>{{tr(...copyText.msgFrom)}}
          <select class="form-select form-select-sm" :value="from" @change="chooseSource($event.target.value)">
            <option v-for="s in screens" :value="s.id" :key="s.id">{{s.title}} · {{s.path}}</option>
          </select>
        </label>
        <label>{{tr(...copyText.msgTrigger)}}
          <select class="form-select form-select-sm" :value="trigger" @change="selectTrigger($event.target.value)">
            <option value="">{{tr(...copyText.msgNewNavigationButton)}}</option>
            <option v-for="(w,i) in choices" :key="w.id" :value="w.id">{{i+1}}. {{w.title||w.kind}} · {{w.kind==='button'?tr(...copyText.msgButton):tr(...copyText.msgRowClick)}}</option>
          </select>
        </label>
        <label>{{tr(...copyText.msgTo)}}
          <select class="form-select form-select-sm" :value="to" @change="selectTarget($event.target.value)">
            <option value="">{{tr(...copyText.msgChooseDestination)}}</option>
            <option v-for="s in destinations" :key="s.id" :value="s.id">{{s.title}} · {{s.path}}</option>
          </select>
        </label>
      </div>
      <p v-if="single&&missing" class="mb-0">{{tr(...copyText.msgSelectAListRowToPassItsValue)}}</p>
      <div v-else-if="target" class="parameters">
        <label v-if="!trigger">{{tr(...copyText.msgButtonLabel)}} <input class="form-control form-control-sm" v-model="label" :placeholder="target.title"></label>
        <template v-if="!single||routeKeys.length">
          <label v-for="p in params" :key="p.name">{{p.name}}{{p.required?' *':''}} ← row.
            <input v-model.trim="fields[p.name]" class="form-control form-control-sm" list="flow-fields">
          </label>
          <datalist id="flow-fields"><option v-for="k in (single?routeKeys:rowFieldCandidates(widget))" :key="k" :value="k"/></datalist>
        </template>
      </div>
      <div class="actions">
        <span role="status">{{note}}</span>
        <button v-if="widget?.onRowClick?.target" type="button" class="btn btn-sm btn-outline-secondary ms-auto" :disabled="saving" @click="apply(true)">{{tr(...copyText.msgUnlink)}}</button>
        <button type="button" class="btn btn-sm btn-primary" :disabled="saving||!target||missing" @click="apply()">{{tr(...copyText.msgSaveLink)}}</button>
      </div>
    </div>
  </section>
</template>
<style scoped>
.flow{border:1px solid var(--bs-border-color);border-radius:14px;padding:14px 18px;margin-bottom:16px;background:var(--bs-body-bg);font-size:.87rem}
.summary,.link-row,.actions,.parameters,.parameters label{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.summary{justify-content:space-between}
.link-row{margin-top:10px}
.link-row button{border:0;background:var(--bs-primary-bg-subtle);color:var(--bs-primary-text-emphasis);border-radius:7px;padding:5px 10px}
.link-editor{display:grid;gap:14px;margin-top:12px;border-top:1px solid var(--bs-border-color);padding-top:14px}
.config{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:14px}
.config select{margin-top:4px}
.parameters input{width:10rem}
.actions{justify-content:flex-end}
</style>

