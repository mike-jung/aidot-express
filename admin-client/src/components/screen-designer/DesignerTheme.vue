<script setup>
import copyText from '../../locales/ui/DesignerTheme.js';
import {computed,ref,watch} from 'vue';
import {locale} from '../../composables/useI18n';
import {readTheme,contrast,ink} from '../../generator/screens/themeCss';
import {useScreenProjectsStore} from '../../stores/screenProjects';
const props=defineProps({project:Object});
const store=useScreenProjectsStore();
const local=ref(readTheme());
const note=ref('');
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const presets=[['#164ba8','#f3f6fb','#ffffff','#142848'],['#6237a9','#f6f2fb','#ffffff','#301f4b'],['#76bffa','#0e192c','#182946','#f4f7fc']];
const keys=['brand','background','surface','text'];
const labels=computed(()=>locale.value==='ko'?['강조','화면','카드','글자']:['Accent','Page','Panel','Text']);
watch(()=>[props.project.id,props.project.config?.theme],()=>{local.value=readTheme(props.project.config?.theme)},{immediate:true});
const ratio=computed(()=>Math.min(contrast(local.value.text,local.value.background),contrast(local.value.text,local.value.surface)));
async function apply(reset=false){
  try{
    await store.savePatch(props.project.id,{config:{...props.project.config,theme:reset?{brand:null,background:null,surface:null,text:null,radius:null}:{...props.project.config?.theme,...readTheme(local.value)}}});
    if(reset)local.value=readTheme();
    note.value=tr(...copyText.msgSaved);
  }catch(e){note.value=e.message}
}
</script>
<template>
 <details class="theme" @input="note=''">
  <summary>{{tr(...copyText.msgProjectTheme)}}<i v-for="k in keys" :key="k" :style="{background:local[k]}"></i></summary>
  <div class="theme-grid">
   <div class="tools">
    <div class="bar">
      <button v-for="(preset,i) in presets" :key="i" class="btn btn-outline-secondary btn-sm" type="button"
        @click="keys.forEach((k,j)=>local[k]=preset[j]);note=''">{{[tr(...copyText.msgBlue),tr(...copyText.msgViolet),tr(...copyText.msgNight)][i]}}</button>
    </div>
    <div class="bar">
      <label v-for="(key,i) in keys" :key="key">{{labels[i]}} <input type="color" v-model="local[key]"></label>
      <label>{{tr(...copyText.msgRadius)}} <input type="range" min="0" max="32" v-model.number="local.radius"> {{local.radius}}px</label>
    </div>
    <div class="bar">
      <span role="status">{{ratio<4.5?tr(...copyText.msgIncreaseTextContrast):note}}</span>
      <button type="button" class="btn btn-primary btn-sm" :disabled="store.saving" @click="apply()">{{tr(...copyText.msgApplyTheme)}}</button>
      <button type="button" class="btn btn-light btn-sm" :disabled="store.saving" @click="apply(true)">{{tr(...copyText.msgRestoreDefaults)}}</button>
    </div>
   </div>
   <div class="sample" :style="{background:local.background,color:local.text}">
     <div :style="{background:local.surface,borderRadius:local.radius+'px'}">
       <strong>{{project.name}}</strong>
       <span :style="{background:local.brand,color:ink(local.brand)>.179?'black':'white',borderRadius:local.radius+'px'}">{{tr(...copyText.msgAdd)}}</span>
     </div>
   </div>
  </div>
 </details>
</template>
<style scoped>
.theme{border:1px solid var(--bs-border-color);border-radius:12px;padding:14px 18px;margin-bottom:16px}
summary{font-weight:600}summary i{vertical-align:middle;display:inline-block;border-radius:50%;border:1px solid var(--bs-border-color);width:17px;height:17px;margin-left:6px}
.theme-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(315px,100%),1fr));gap:16px;margin-top:14px}
.tools{display:grid;gap:14px;font-size:.83rem}
.bar,label,.sample div{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
input[type=color]{width:28px;height:28px;border:none;padding:0}
.sample{border-radius:10px;display:grid;place-content:center stretch;padding:24px}
.sample div{padding:18px;justify-content:space-between;box-shadow:0 5px 15px #192e4210}
.sample span{padding:7px 14px}
</style>

