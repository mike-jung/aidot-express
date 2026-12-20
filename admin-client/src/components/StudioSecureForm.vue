<script setup>
import {computed,defineAsyncComponent,ref,onBeforeUnmount} from 'vue';
import {useI18n} from '../composables/useI18n';
const props=defineProps({workflow:{type:Object,required:true}});
const emit=defineEmits(['done','cancel']);
const {t}=useI18n();
const choices={
  identity:defineAsyncComponent(()=>import('./StudioIdentity.vue')),
  tls:defineAsyncComponent(()=>import('./StudioTls.vue')),
};
if(__AIDOT_EDITION__==='full'){
  choices.recovery=defineAsyncComponent(()=>import('./enterprise/StudioRecovery.vue'));
  choices.license=defineAsyncComponent(()=>import('./enterprise/StudioLicense.vue'));
}
const active=computed(()=>Object.hasOwn(choices,props.workflow.kind)?choices[props.workflow.kind]:null);
const expired=ref(false);
const timer=setTimeout(()=>{expired.value=true;},300000);
onBeforeUnmount(()=>clearTimeout(timer));
</script>

<template>
  <section class="protected-form" :aria-label="t('aiStudio.actionForm')">
    <div class="intro"><i class="bi bi-shield-lock"></i>
      {{t('aiStudio.formIntro')}}
    </div>
    <component v-if="active && !expired" :is="active" :workflow="workflow" @done="emit('done',$event)" @cancel="emit('cancel')"/>
    <p v-else role="status">{{t('aiStudio.formExpired')}}
      <button class="btn btn-sm btn-outline-secondary" type="button" @click="emit('cancel')">{{t('aiStudio.formClose')}}</button>
    </p>
  </section>
</template>
<style scoped>
.protected-form{border:1px solid var(--bs-border-color);padding:16px;border-radius:12px;max-width:760px;background:var(--bs-body-bg);margin:8px 0;overflow-wrap:anywhere}
.intro{font-size:13px;color:var(--bs-secondary-color);line-height:1.55;display:flex;gap:8px;margin-bottom:12px}
.intro i{color:var(--bs-primary)}
</style>
