<script setup>
import { ref, computed } from 'vue';
import { locale } from '../../composables/useI18n';
import { spanFor, distribute } from '../../generator/screens/responsiveLayout.js';
const props = defineProps({ row: { type: Object, required: true }, actions: { type: Object, required: true } });
const device=defineModel('device',{default:'desktop'});
const tr = (ko,en) => locale.value==='ko' ? ko : en;
const desktop = computed(() => device.value === 'desktop');
const sizes = computed(() => props.row.widgets.map((_, i) => spanFor(props.row,i,device.value)));
const options = [['desktop','display','PC','PC'], ['tablet','tablet','태블릿','Tablet'], ['mobile','phone','모바일','Mobile']];
function set(values) {
  if (desktop.value) props.actions.setRowWidths(props.row.id, values);
  else props.actions.setResponsive(props.row.id, device.value, values);
}
function transfer(i, delta) {
  const values=[...sizes.value];
  if(desktop.value) {
    const neighbor = delta>0 ? values.findIndex((v,j)=>j!==i && v>1) : (i+1)%values.length;
    if(neighbor<0 || neighbor===i)return;
    values[neighbor]-=delta;
  }
  values[i]+=delta;
  set(values);
}
</script>
<template>
  <div class="sizing field">
    <div role="group" :aria-label="tr('기기별 너비','Widths by device')" class="devices">
      <button type="button" v-for="[key, icon, ko, en] in options" :key="key" :aria-pressed="device===key" @click="device=key">
        <i class="bi" :class="'bi-'+icon"></i> {{ tr(ko,en) }}
      </button>
    </div>
    <div class="layout-map" aria-hidden="true">
      <div v-for="(w,i) in sizes" :key="i" :style="{gridColumn:'span '+w}">{{ i+1 }}</div>
    </div>
    <div v-for="(w,i) in sizes" :key="row.widgets[i].id" class="size-line">
      <span class="text-truncate">{{ i+1 }}. {{ row.widgets[i].title || row.widgets[i].kind }}</span>
      <button type="button" :aria-label="(i+1)+tr('번 너비 줄이기',' narrower')" @click="transfer(i,-1)" :disabled="w<=1 || desktop && sizes.length===1">−</button>
      <strong>{{ w }}/12</strong>
      <button type="button" :aria-label="(i+1)+tr('번 너비 늘리기',' wider')" @click="transfer(i,1)" :disabled="w===12 || desktop && w>=13-sizes.length">+</button>
    </div>
    <div class="shortcuts">
      <button v-if="desktop" @click="set(distribute(sizes.length))">{{ tr('균등 분할','Equal widths') }}</button>
      <template v-else>
        <button @click="set(sizes.map(()=>12))">{{ tr('한 줄에 1개','One per row') }}</button>
        <button @click="set(sizes.map(()=>6))">{{ tr('한 줄에 2개','Two per row') }}</button>
        <button @click="set(null)">{{ tr('자동','Auto') }}</button>
      </template>
    </div>
    <small class="text-secondary">{{ desktop ? tr('992px 이상에서 적용','992px and wider') : device==='tablet' ? '768–991px' : tr('768px 미만에서 적용','Below 768px') }}</small>
  </div>
</template>
<style scoped>
.sizing { font-size:.8rem; padding:12px; border:1px solid var(--bs-border-color);border-radius:12px }
.sizing button{border:0;border-radius:6px;padding:5px 8px;color:var(--bs-body-color);background:var(--bs-tertiary-bg)}
.sizing button:disabled{opacity:.36}
.devices,.shortcuts{display:flex;gap:4px;flex-wrap:wrap}
.devices button{flex:auto}
.devices button[aria-pressed=true]{background:#205ace;color:white}
.layout-map{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:12px 0}
.layout-map div{background:#dce9ff;color:#153c82;border-radius:4px;text-align:center;padding:3px 0;font-weight:600}
.size-line{display:grid;grid-template-columns:minmax(0,1fr) 30px 40px 30px;align-items:center;gap:3px;margin-bottom:4px}
.size-line strong{text-align:center;font-variant-numeric:tabular-nums}
.shortcuts {margin:10px 0 6px}
.shortcuts button{color:var(--bs-link-color)}
</style>
