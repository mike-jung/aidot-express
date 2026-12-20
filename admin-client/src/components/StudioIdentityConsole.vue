<script setup>
import phrases from '../locales/ui/studioForms.js';
import {ref} from 'vue';
import {locale} from '../composables/useI18n';
import {commands,visible,parseIdentityCommand,mfaRemoval} from '../../../lib/admin/service/studioIdentityCommands.mjs';
import StudioIdentity from './StudioIdentity.vue';

// The operations console intentionally has no AI Studio or network chat route.
// Interpret only the account commands already authorized in this console.
const msg=(ko,en)=>locale.value==='ko'?ko:en;
const input=ref(''),note=ref(''),workflow=ref(null);
const options=commands.filter(c=>visible(c,true));
function prepare(){
  note.value='';
  const intent=parseIdentityCommand(input.value);
  const disable=mfaRemoval(input.value);
  input.value='';
  if(!intent||!options.some(c=>c.action===intent.action)){
    note.value=disable?msg(...phrases.mfaRemainsRequiredIfYouLostYour):
      msg(...phrases.chooseOneOfTheExamplesBelow);
    return;
  }
  workflow.value={kind:'identity',secure:true,...intent};
}
function done(message){workflow.value=null;note.value=message;}
</script>
<template>
  <section class="card card-body mb-4">
    <h2 class="h5">{{msg(...phrases.accountAndAuthenticationRequests)}}</h2>
    <p class="small text-secondary">{{msg(...phrases.requestsAreInterpretedInThisBrowserLeave)}}</p>
    <StudioIdentity v-if="workflow" :workflow="workflow" @cancel="workflow=null" @done="done" />
    <template v-else>
      <form class="d-flex gap-2 flex-wrap" @submit.prevent="prepare">
        <input type="text" autocomplete="off" spellcheck="false" maxlength="160" class="form-control" style="max-width:32rem"
          required :aria-label="msg(...phrases.accountTask)" :placeholder="msg(...phrases.unlockAdmin12)" v-model="input">
        <button type="submit" class="btn btn-outline-primary">{{msg(...phrases.prepare)}}</button>
      </form>
      <p v-if="note" role="status" class="mt-2">{{note}}</p>
      <details class="mt-2">
        <summary>{{msg(...phrases.tryAnExample)}}</summary>
        <p class="small">{{msg(...phrases.useTheActualAccountNumberForA)}}</p>
        <button type="button" class="btn btn-sm btn-outline-secondary mb-1 me-1" v-for="c in options" :key="c.action" @click="input=msg(c.example,c.exampleEn)">{{msg(c.label,c.labelEn)}}</button>
      </details>
    </template>
  </section>
</template>
