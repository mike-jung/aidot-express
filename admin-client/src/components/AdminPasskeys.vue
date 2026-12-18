<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useI18n } from '../composables/useI18n';
import { available, requestPasskey } from '../api/passkeys';
import http from '../api/http';

const { t }=useI18n(), auth=useAuthStore(), router=useRouter();
const emit=defineEmits(['ended']);
const enabled=ref(false), keys=ref([]), busy=ref(false), otp=ref(''), password=ref('');
const notice=ref(''), error=ref('');
async function load() {
  keys.value=(await http.get('/api/admin/auth/passkey/list')).data.data;
}
onMounted(async()=>{
  enabled.value=await available();
  if(enabled.value)try{await load();}catch{error.value=t('passkey.failed');}
});
async function manage(id) {
  if (busy.value || (id && !window.confirm(t('passkey.removeConfirm')))) return;
  busy.value=true;notice.value=error.value='';
  const code=otp.value;otp.value='';
  try {
    if(id) {
      await http.post('/api/admin/auth/passkey/remove',{id,otp:code},{_retry:true});
      emit('ended');return;
    }
    await requestPasskey(true,code);
    await load();notice.value=t('passkey.added');
  } catch {error.value=t('passkey.manageError');}
  finally {busy.value=false;}
}
async function recover() {
  if (busy.value || !window.confirm(t('passkey.replaceConfirm'))) return;
  busy.value=true;error.value='';
  try {
    const r=await http.post('/api/admin/auth/replace-authenticator',{currentPassword:password.value},{_retry:true});
    auth.clearLocal();
    auth.pendingIdentity=r.data.data;
    await router.replace('/login');
  } catch {error.value=t('passkey.recoveryError');}
  finally {password.value='';busy.value=false;}
}
</script>
<template>
  <section v-if="enabled || auth.user?.canReplaceAuthenticator" class="card card-body mb-4">
    <p v-if="notice" role="status" class="alert alert-success">{{ notice }}</p>
    <p v-if="error" role="alert" class="alert alert-danger">{{ error }}</p>
    <form v-if="auth.user?.canReplaceAuthenticator" class="mb-3" @submit.prevent="recover">
      <h2 class="h5">{{ t('passkey.replace') }}</h2>
      <p class="small text-secondary">{{ t('passkey.recoveryInfo') }}</p>
      <label for="replacement-password" class="form-label">{{ t('securityCommon.currentPassword') }}</label>
      <div class="input-group">
        <input id="replacement-password" type="password" class="form-control" autocomplete="current-password" v-model="password" required />
        <button type="submit" class="btn btn-outline-primary" :disabled="busy">{{ t('passkey.replace') }}</button>
      </div>
    </form>
    <form v-if="enabled" @submit.prevent="manage()">
      <h2 class="h5"><i class="bi bi-key me-2"></i>{{ t('passkey.title') }}</h2>
      <p class="small text-secondary">{{ t('passkey.hint') }}</p>
      <label for="passkey-otp" class="form-label">{{ t('securityCommon.otpLabel') }}</label>
      <div class="input-group mb-3" style="max-width: 28rem">
        <input id="passkey-otp" class="form-control" inputmode="numeric" type="text" pattern="[0-9]{6}" maxlength="6"
               autocomplete="one-time-code" v-model="otp" required />
        <button type="submit" class="btn btn-primary" :disabled="busy || keys.length >= 8 || otp.length!==6">{{ t('passkey.add') }}</button>
      </div>
      <p v-if="!keys.length" class="text-secondary small mb-0">{{ t('passkey.empty') }}</p>
      <ul v-else class="list-group list-group-flush">
        <li v-for="key in keys" :key="key.id" class="list-group-item px-0 d-flex gap-2 flex-wrap align-items-center">
          <code>{{ key.id.slice(0,8) }}</code>
          <span>{{ t('passkey.created') }} {{ new Date(key.createdAt).toLocaleString() }}</span>
          <span v-if="key.lastUsedAt" class="small text-secondary">{{ t('passkey.lastUsed') }} {{ new Date(key.lastUsedAt).toLocaleString() }}</span>
          <button class="btn btn-sm btn-outline-danger ms-auto" type="button" :disabled="busy || !/^\d{6}$/.test(otp)" @click="manage(key.id)">{{ t('passkey.remove') }}</button>
        </li>
      </ul>
    </form>
  </section>
</template>
