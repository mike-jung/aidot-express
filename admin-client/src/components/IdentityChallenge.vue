<script setup>
import { useI18n } from '../composables/useI18n';
import {ref,computed,onBeforeUnmount} from 'vue';
import {useAuthStore} from '../stores/auth';
const { t } = useI18n();
const emit=defineEmits(['complete']);
const auth=useAuthStore(),otp=ref(''),ticket=ref(''),password=ref(''),repeat=ref(''),recovery=ref(''),useRecovery=ref(false),busy=ref(false),error=ref('');
const stage=computed(()=>auth.pendingIdentity?.nextAction);
const title=computed(()=>({enroll_mfa:t('securityCommon.enrollTitle'),confirm_mfa:t('securityCommon.confirmTitle'),verify_mfa:t('securityCommon.verifyTitle'),change_password:t('securityCommon.passwordTitle')})[stage.value]||t('securityCommon.recoveryTitle'));
async function submit(){
  busy.value=true;error.value='';
  try{
    let input;
    if(stage.value==='enroll_mfa')input={action:'begin_enrollment',enrollmentTicket:ticket.value};
    if(stage.value==='confirm_mfa')input={action:'confirm_mfa',otp:otp.value};
    if(stage.value==='verify_mfa')input={action:'verify_mfa',...(useRecovery.value?{recoveryCode:recovery.value}:{otp:otp.value})};
    if(stage.value==='change_password'){
      if(password.value!==repeat.value)throw Error(t('securityCommon.passwordMismatch'));
      input={action:'change_password',newPassword:password.value};
    }
    await auth.continueLogin(input);otp.value='';ticket.value='';recovery.value='';password.value='';repeat.value='';
    if(auth.isLoggedIn&&!auth.recoveryCodes.length)emit('complete');
  }catch(e){error.value=e.response?.data?.message||e.message;}finally{busy.value=false;}
}
function acknowledge(){auth.recoveryCodes=[];if(auth.isLoggedIn)emit('complete');}
onBeforeUnmount(()=>{otp.value=ticket.value=password.value=repeat.value=recovery.value='';auth.cancelChallenge();});
</script>
<template>
  <section class="text-start mt-4" aria-live="polite">
    <h3 class="h5">{{title}}</h3>
    <div v-if="error" class="alert alert-danger" role="alert">{{error}}</div>
    <div v-if="auth.recoveryCodes.length" class="alert alert-warning">
      <p>{{t('securityCommon.recoveryHelp')}}</p>
      <div class="font-monospace text-break" v-for="code in auth.recoveryCodes" :key="code">{{code}}</div>
      <button class="btn btn-outline-dark mt-3" type="button" @click="acknowledge">{{t('securityCommon.saved')}}</button>
    </div>
    <form v-if="stage" @submit.prevent="submit">
      <template v-if="stage==='enroll_mfa'">
        <p>{{t('securityCommon.enrollmentHelp')}}</p>
        <input class="form-control mb-3" v-model="ticket" :aria-label="t('securityCommon.enrollmentCode')" autocomplete="off" required maxlength="128" />
      </template>
      <template v-if="stage==='confirm_mfa'">
        <p>{{t('securityCommon.manualKeyHelp')}}</p>
        <output class="d-block font-monospace text-break border rounded p-2 mb-3">{{auth.pendingIdentity.secret}}</output>
      </template>
      <template v-if="stage==='confirm_mfa'||stage==='verify_mfa'">
        <label class="form-label" :for="useRecovery?'recovery-code':'identity-otp'">{{useRecovery?t('securityCommon.recoveryCode'):t('securityCommon.otpLabel')}}</label>
        <input v-if="!useRecovery" id="identity-otp" class="form-control mb-3" v-model="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required />
        <input v-else id="recovery-code" class="form-control mb-3" v-model="recovery" autocomplete="off" maxlength="64" required />
        <label v-if="stage==='verify_mfa'" class="form-check mb-3"><input class="form-check-input" type="checkbox" v-model="useRecovery" />{{t('securityCommon.useRecovery')}}</label>
      </template>
      <template v-if="stage==='change_password'">
        <p>{{t('securityCommon.newPasswordPolicy')}}</p>
        <label for="identity-password" class="form-label">{{t('securityCommon.newPassword')}}</label>
        <input id="identity-password" class="form-control mb-3" v-model="password" type="password" autocomplete="new-password" minlength="15" maxlength="128" required />
        <label for="identity-password-repeat" class="form-label">{{t('securityCommon.repeatPassword')}}</label>
        <input id="identity-password-repeat" class="form-control mb-3" v-model="repeat" type="password" autocomplete="new-password" minlength="15" maxlength="128" required />
      </template>
      <button class="btn btn-primary w-100" :disabled="busy" type="submit">{{busy?t('securityCommon.checking'):t('securityCommon.continue')}}</button>
      <button class="btn btn-link w-100 mt-2" :disabled="busy" type="button" @click="auth.cancelChallenge()">{{t('securityCommon.restartLogin')}}</button>
    </form>
  </section>
</template>
