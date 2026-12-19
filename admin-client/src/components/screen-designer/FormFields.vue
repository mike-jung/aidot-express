<script setup>
import copyText from '../../locales/ui/FormFields.js';
import {ref} from 'vue';
import {locale} from '../../composables/useI18n';
import {validName} from '../../generator/screens/formFields';
const props=defineProps({fields:{type:Array,default:()=>[]},connected:Boolean,busy:Boolean,note:String});
const emit=defineEmits(['update','suggest']);
const hint=ref('');
const tr=(ko,en)=>locale.value==='ko'?ko:en;
function change(i,patch) {
  emit('update',props.fields.map((f,j)=>i===j?{...f,...patch}:f));
}
function rename(i,el) {
  const name=el.value.trim();
  const old=props.fields[i];
  if(!validName(name)||props.fields.some((f,j)=>i!==j&&f.name===name)){
    el.value=old.name;
    hint.value=tr(...copyText.msgUseAUniqueFieldName);
    return;
  }
  hint.value='';
  change(i,old.label===old.name?{name,label:name}:{name});
}
function add() {
  let n=1;
  while(props.fields.some(f=>f.name==='field'+n)) n++;
  const name='field'+n;
  emit('update',[...props.fields,{name,label:name,type:'string',required:false,default:''}]);
}
function move(i,by) {
  const fields=[...props.fields];
  const [item]=fields.splice(i,1);
  if(by)fields.splice(i+by,0,item);
  emit('update',fields);
}
</script>
<template>
  <section class="fields">
    <header><strong>{{ tr(...copyText.msgFields) }} · {{ fields.length }}</strong>
      <button type="button" v-if="connected" :disabled="busy" @click="emit('suggest')">
        {{ busy?'…':tr(...copyText.msgFillFromAPI) }}</button>
    </header>
    <small v-if="hint||note" role="status">{{hint||note}}</small>
    <article v-for="(f,i) in fields" :key="f.name">
      <div class="pair">
        <input :aria-label="tr(...copyText.msgFieldName)" :value="f.name" @change="rename(i,$event.target)" />
        <input :aria-label="tr(...copyText.msgLabel)" :value="f.label" @change="change(i,{label:$event.target.value.trim()||f.name})" />
      </div>
      <footer>
        <select :aria-label="tr(...copyText.msgType)" :value="f.type||'string'" @change="change(i,{type:$event.target.value})">
          <option value="string">{{tr(...copyText.msgString)}}</option>
          <option v-if="!['string','number','boolean'].includes(f.type)&&f.type" :value="f.type">{{f.type}}</option>
          <option value="number">{{tr(...copyText.msgNumber)}}</option>
          <option value="boolean">{{tr(...copyText.msgBoolean)}}</option>
        </select>
        <label><input type="checkbox" :checked="f.required" @change="change(i,{required:$event.target.checked})" /> {{tr(...copyText.msgRequired)}}</label>
        <button type="button" :aria-label="tr(...copyText.msgUp)" :disabled="!i" @click="move(i,-1)">↑</button>
        <button type="button" :aria-label="tr(...copyText.msgDown)" :disabled="i===fields.length-1" @click="move(i,1)">↓</button>
        <button type="button" :aria-label="tr(...copyText.msgRemoveField)" @click="move(i,0)">×</button>
      </footer>
    </article>
    <button type="button" class="add" @click="add">＋ {{tr(...copyText.msgAddField)}}</button>
  </section>
</template>
<style scoped>
.fields{margin-bottom:14px;font-size:.8rem}
header,.pair,footer{display:flex;align-items:center;gap:4px;justify-content:space-between}
article{margin:6px 0;padding:7px;border:1px solid var(--bs-border-color);border-radius:9px}
.pair input,select{background:var(--bs-body-bg);color:inherit;min-width:0;border:1px solid var(--bs-border-color);border-radius:5px;padding:4px}
.pair input{width:48%}
footer{margin-top:6px;flex-wrap:wrap}
label{margin-right:auto}
button{padding:4px 6px;border-radius:5px;border:none;background:var(--bs-primary-bg-subtle);color:var(--bs-primary-text-emphasis)}
.add{width:100%;margin-top:5px}
button:disabled{opacity:.45}
small{display:block;padding-top:4px}
</style>

