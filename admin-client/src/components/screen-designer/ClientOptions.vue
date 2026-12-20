<script setup>
import copyText from '../../locales/ui/ClientOptions.js';
import { canExportBxp } from '../../generator/screens/transportGen.js';
import { computed } from 'vue';
import { useUiFlagsStore } from '../../stores/uiFlags';
import { locale } from '../../composables/useI18n';
const props=defineProps({ options: {type:Object, required:true}, disabled:Boolean });
const emit=defineEmits(['change']);
const enterprise=computed(()=>canExportBxp && useUiFlagsStore().enterpriseActive);
const tr=(ko,en)=>locale.value==='ko'?ko:en;
const groups=computed(()=>[
  {key:'clientFramework',label:tr(...copyText.msgClient),items:[['vue','Vue 3'],['react','React']]},
  {key:'apiTransport',label:tr(...copyText.msgAPITransport),items:enterprise.value?[['http','HTTP(S)'],['bxp','BXP']]:[['http','HTTP(S)']]},
]);
</script>
<template>
  <div class="client-options">
    <div v-for="group in groups" :key="group.key" role="group" :aria-label="group.label">
      <span>{{ group.label }}</span>
      <div class="switch">
        <button v-for="[key,title] in group.items" :key="key" type="button"
                :disabled="disabled" :aria-pressed="options[group.key]===key"
                @click="emit('change',{ ...options, [group.key]:key })">
          <i v-if="options[group.key]===key" class="bi bi-check2" aria-hidden="true"></i> {{ title }}
        </button>
      </div>
    </div>
    <small v-if="options.apiTransport==='bxp' && enterprise">
      {{ tr(...copyText.msgEnableBXPForPermittedAPIsLoginAndUploads) }}
    </small>
  </div>
</template>
<style scoped>
.client-options{display:flex;flex-wrap:wrap;align-items:center;gap:12px 22px}
.client-options [role=group]{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.client-options span{font-weight:600;font-size:.85rem}
.switch{display:flex;gap:2px;background:#e4edf9;border-radius:10px;padding:4px}
.switch button{border:0;min-width:82px;font-size:.86rem;font-weight:600;border-radius:7px;padding:7px 12px;background:none;color:#385472}
.switch button[aria-pressed=true]{background:#164ba8;color:#fff;box-shadow:0 1px 4px #14336333}
.switch button:not(:disabled):hover{outline:1px solid #83a9e5}
.client-options small{flex-basis:100%;color:var(--bs-secondary-color)}
</style>
