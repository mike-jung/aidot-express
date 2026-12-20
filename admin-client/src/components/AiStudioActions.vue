<script setup>
import {computed, nextTick, ref, watch} from 'vue';
import {useI18n} from '../composables/useI18n';

const props=defineProps({actions:{type:Array,required:true},disabled:Boolean});
const emit=defineEmits(['choose']);
const {t,locale}=useI18n();
const modal=ref(null),search=ref(null),results=ref(null);
const query=ref(''),filter=ref('all');
const modes=computed(()=>({
  all:t('aiStudio.actionAll'),develop:t('aiStudio.actionDevelop'),read:t('aiStudio.actionRead'),
  write:t('aiStudio.actionWrite'),form:t('aiStudio.actionForm'),open:t('aiStudio.actionOpen'),
}));
const icons={form:'bi-shield-lock',develop:'bi-code-slash',read:'bi-search',write:'bi-sliders',open:'bi-window'};
const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const items=computed(()=>props.actions.flatMap(action=>{
  if(!Object.hasOwn(icons,action?.mode)||typeof action.id!=='string')return [];
  const en=locale.value==='en';
  const example=en?action.exampleEn:action.example;
  if(typeof example!=='string'||!example.trim()||example.length>4000)return [];
  const label=en?action.labelEn:action.label;
  const title=typeof label==='string'&&label!==example?label:'';
  return [{id:action.id,mode:action.mode,title,example,enterprise:action.tier==='enterprise',
    index:normalize([action.tier==='enterprise'?'Enterprise':'Public',title,example,action.exampleEn,action.label,modes.value[action.mode]].join(' '))}];
}));
const visible=computed(()=>{
  const term=normalize(query.value.trim());
  return items.value.filter(x=>(filter.value==='all'||filter.value===x.mode)&&x.index.includes(term));
});
watch([query,filter],()=>{if(results.value)results.value.scrollTop=0;});
watch(()=>props.disabled,disabled=>{if(disabled)modal.value?.close();});
async function open(){
  if(props.disabled||!modal.value||modal.value.open)return;
  query.value='';
  filter.value='all';
  modal.value.showModal();
  await nextTick();
  results.value.scrollTop=0;
  search.value.focus();
}
function choose(item){
  if(props.disabled||!visible.value.includes(item))return;
  modal.value.close();
  // A choice changes the draft only. The user sends it from the composer.
  emit('choose',{text:item.example});
}
defineExpose({open});
</script>

<template>
  <dialog ref="modal" aria-labelledby="studio-action-title" aria-describedby="studio-action-hint">
    <div class="catalog">
      <div class="topline">
        <h2 id="studio-action-title">{{t('aiStudio.availableActions')}}</h2>
        <button type="button" :aria-label="t('aiStudio.close')" @click="modal.close()"><i class="bi bi-x-lg"></i></button>
      </div>
      <p id="studio-action-hint">{{t('aiStudio.chooseAction')}}</p>
      <label class="search">
        <i class="bi bi-search"></i>
        <input ref="search" v-model="query" type="search" autocomplete="off" maxlength="160"
          :aria-label="t('aiStudio.searchActions')" :placeholder="t('aiStudio.searchActions')">
      </label>
      <div class="filters">
        <button v-for="(label,mode) in modes" :key="mode" type="button"
          :aria-pressed="filter===mode" @click="filter=mode">{{label}}</button>
        <span role="status">{{t('aiStudio.actionCount',{count:visible.length})}}</span>
      </div>
      <div class="results" ref="results">
        <p v-if="!visible.length" class="none">{{t('aiStudio.noActions')}}</p>
        <button v-for="item in visible" :key="item.id" class="choice" type="button" @click="choose(item)">
          <i class="bi" :class="icons[item.mode]" aria-hidden="true"></i>
          <span class="words"><strong v-if="item.title">{{item.title}}</strong>{{item.example}}</span>
          <small><b v-if="item.enterprise" class="tier">Enterprise</b>{{modes[item.mode]}}</small>
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog{padding:0;margin:auto;width:min(670px,95vw);max-width:none;max-height:92dvh;border:1px solid var(--bs-border-color);
  background:var(--bs-body-bg);color:var(--bs-body-color);box-shadow:0 20px 90px #0e27572e;border-radius:18px;overflow:hidden}
dialog::backdrop{background:#0a1b3959}
.catalog{padding:20px;display:flex;flex-direction:column;max-height:90dvh;font-size:14px}
.topline,.search,.filters,.choice{display:flex;align-items:center;gap:10px}
.topline,.choice{justify-content:space-between}
.topline h2{font-size:20px;font-weight:700;margin:0}
p,.filters span,small{color:var(--bs-secondary-color);margin:0}
p{margin-block:4px 14px;line-height:1.55}
button{color:inherit;background:none;border:0;font:inherit;padding:6px 10px;border-radius:9px}
button:hover,button:focus-visible{background:var(--bs-tertiary-bg)}
button:focus-visible,.search:focus-within{outline:2px solid var(--bs-primary);outline-offset:-2px}
.search{border:1px solid var(--bs-border-color);border-radius:10px;padding:10px 12px;color:var(--bs-secondary-color)}
input{background:transparent;color:var(--bs-body-color);border:0;min-width:0;flex:1;font-size:16px;outline:none}
.filters{margin:13px 0 10px;gap:4px;flex-wrap:wrap;font-size:13px}
.filters button[aria-pressed=true]{background:var(--bs-primary-bg-subtle);color:var(--bs-primary-text-emphasis);font-weight:700}
.filters span{margin-left:auto}
.results{border-top:1px solid var(--bs-border-color);min-height:0;height:min(430px,58dvh);overflow:auto;overscroll-behavior:contain}
.choice{width:100%;line-height:1.55;padding:13px 10px;text-align:left;border-bottom:1px solid var(--bs-border-color)}
.words{flex:1;overflow-wrap:anywhere;white-space:pre-line}
.words strong{display:block;font-weight:650}
.tier{display:block;font-size:11px;color:var(--bs-primary);margin-bottom:3px}
.choice i{color:var(--bs-primary);font-size:17px}
.none{padding:22px 0;text-align:center}
@media(max-width:535px){.catalog{padding:14px}.filters button{padding:6px 7px}.choice{padding:12px 5px}.choice i{display:none}}
@media(max-height:485px){.catalog{padding:8px 12px}.filters{margin-block:4px}.catalog>p{display:none}}
</style>
