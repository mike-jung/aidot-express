<script setup>
import { useI18n } from '../composables/useI18n';
import {ref,computed,reactive,toRaw,onMounted,onBeforeUnmount} from 'vue';
import {useRouter} from 'vue-router';
import {useAuthStore} from '../stores/auth';
import {useUiFlagsStore} from '../stores/uiFlags';
import http from '../api/http';
import AdminPasskeys from '../components/AdminPasskeys.vue';
import StudioIdentityConsole from '../components/StudioIdentityConsole.vue';
import { defineAsyncComponent } from 'vue';
const licenseOpen=ref(false), supportOpen=ref(false);
const uiFlags=useUiFlagsStore();
const columnsOpen=ref(false);
const SecureColumns=defineAsyncComponent(()=>import('../views/SecureColumnsPage.vue'));
const reviewOpen=ref(false),reviewMounted=ref(false);
const SecurityReview=defineAsyncComponent(()=>import('../views/SecurityReview.vue'));
const RemoteSupport=defineAsyncComponent(()=>import('../views/RemoteSupport.vue'));
const enterpriseEdition=computed(()=>uiFlags.enterpriseActive);
const ProductLicense=defineAsyncComponent(()=>import('../views/ProductLicense.vue'));
const { t } = useI18n();
const auth=useAuthStore(),router=useRouter(),rows=ref([]),after=ref(''),next=ref(null),history=ref([]),error=ref(''),message=ref(''),busy=ref(false),proof=ref(null),otp=ref(''),result=ref('');
const account=reactive({name:'',username:'',email:'',password:''}),password=reactive({currentPassword:'',newPassword:''});
const reason=ref(''),selected=ref(null),operation=ref('unlock');
async function load(){try{const r=await http.get('/api/admin/security/accounts',{params:{limit:25,...(after.value?{after:after.value}:{})}});rows.value=r.data.data.accounts;next.value=r.data.data.next;}catch(e){error.value=e.response?.data?.message||e.message;}}
async function page(forward){if(forward){history.value.push(after.value);after.value=next.value;}else after.value=history.value.pop()||'';await load();}
async function prepare(path,body){busy.value=true;error.value='';result.value='';try{const payload=structuredClone(toRaw(body)),r=await http.post('/api/admin/security/action/prepare',{path,body:payload});proof.value={path,body:payload,...r.data.data};otp.value='';}catch(e){error.value=e.response?.data?.message||e.message;}finally{busy.value=false;}}
async function execute(){busy.value=true;error.value='';try{const pending=proof.value,v=await http.post('/api/admin/security/action/verify',{challengeToken:pending.challengeToken,otp:otp.value});
 const r=await http.post(pending.path,pending.body,{headers:{'X-Aidot-Action-Token':v.data.data.actionToken}});
 const data=r.data.data;proof.value=null;otp.value='';message.value=t('securityCommon.completed');
 if(data?.enrollmentTicket)result.value=t('securityCommon.ticketResult')+data.enrollmentTicket;
 if(pending.path.endsWith('/accounts')){message.value=t('securityCommon.accountCreated');Object.assign(account,{name:'',username:'',email:'',password:''});}
 if(data?.sessionsRevoked){await logout();return;}await load();
 }catch(e){error.value=e.response?.data?.message||e.message;}finally{busy.value=false;}}
async function logout(){proof.value=null;result.value='';await auth.logout();await router.replace('/login');}
let lastActivity=0;
function activity(event){if(!event.isTrusted||Date.now()-lastActivity<30000)return;lastActivity=Date.now();http.post('/api/admin/auth/activity').catch(()=>{});}
onMounted(()=>{load(); if (!uiFlags.loaded) uiFlags.load();document.addEventListener('pointerdown',activity);document.addEventListener('keydown',activity);});
onBeforeUnmount(()=>{document.removeEventListener('pointerdown',activity);document.removeEventListener('keydown',activity);proof.value=null;result.value='';account.password=password.currentPassword=password.newPassword='';});
</script>
<template>
  <div class="min-vh-100 bg-body-tertiary">
    <header class="text-white py-3" style="background:#133665"><div class="container d-flex align-items-center justify-content-between"><h1 class="h4 mb-0">{{t('securityCommon.consoleTitle')}}</h1><button class="btn btn-outline-light btn-sm" @click="logout">{{t('securityCommon.logout')}}</button></div></header>
    <main class="container py-4">
      <button v-if="auth.user?.role==='admin'" type="button" class="btn btn-outline-secondary mb-3" @click="licenseOpen=true">{{t('productPermit.title')}}</button>
      <button v-if="enterpriseEdition && auth.user?.role==='admin' && uiFlags.remoteSupportEnabled"
        type="button" class="btn btn-outline-primary mb-3 ms-2" :aria-expanded="supportOpen" @click="supportOpen=!supportOpen">{{t('menu.remoteSupport')}}</button>
      <button v-if="enterpriseEdition && auth.user?.role==='admin'" type="button" class="btn btn-primary mb-3 ms-2" :aria-expanded="reviewOpen" @click="reviewMounted=true; reviewOpen=!reviewOpen">{{t('menu.securityReview')}}</button>
      <button v-if="enterpriseEdition && auth.user?.role==='admin' && uiFlags.secureColumnsEnabled" type="button" class="btn btn-outline-primary mb-3 ms-2" :aria-expanded="columnsOpen" @click="columnsOpen=!columnsOpen">{{t('menu.secureColumns')}}</button>
      <SecureColumns v-if="enterpriseEdition && columnsOpen && auth.user?.role==='admin' && uiFlags.secureColumnsEnabled" />
      <div v-if="enterpriseEdition && auth.user?.role==='admin' && reviewMounted" v-show="reviewOpen" class="mb-4"><SecurityReview /></div>
      <RemoteSupport v-if="supportOpen && uiFlags.remoteSupportEnabled" class="mb-4" />
      <ProductLicense v-if="licenseOpen" @close="licenseOpen=false" />
      <p>{{t('securityCommon.signedInAs')}} {{auth.user?.name||auth.user?.id}}</p>
      <StudioIdentityConsole v-if="auth.user?.role==='admin'" />
      <AdminPasskeys v-if="auth.user?.role==='admin'" @ended="logout" />
      <div v-if="error" class="alert alert-danger" role="alert">{{error}}</div><div v-if="message" class="alert alert-success" role="status">{{message}}</div>
      <div v-if="result" class="alert alert-warning text-break"><output>{{result}}</output><button class="btn btn-sm btn-outline-dark ms-3" @click="result=''">{{t('securityCommon.close')}}</button></div>
      <section class="card mb-4"><div class="card-body"><h2 class="h5">{{t('securityCommon.accountStatus')}}</h2><div class="table-responsive"><table class="table align-middle"><thead><tr><th>{{t('securityCommon.realm')}}</th><th>{{t('securityCommon.accountId')}}</th><th>{{t('securityCommon.verifyTitle')}}</th><th>{{t('securityCommon.lock')}}</th><th>{{t('securityCommon.passwordTitle')}}</th><th>{{t('securityCommon.manage')}}</th></tr></thead><tbody><tr v-for="row in rows" :key="row.realm+row.accountId"><td>{{row.realm}}</td><td>{{row.accountId}}</td><td>{{row.mfaEnrolled?t('securityCommon.enrolled'):t('securityCommon.notEnrolled')}}</td><td>{{row.locked?t('securityCommon.locked'):t('securityCommon.normal')}}</td><td>{{row.mustChange?t('securityCommon.required'):t('securityCommon.normal')}}</td><td><button class="btn btn-outline-primary btn-sm" @click="selected=row">{{t('securityCommon.select')}}</button></td></tr></tbody></table></div>
      <div class="d-flex gap-2"><button class="btn btn-outline-secondary btn-sm" :disabled="!history.length" @click="page(false)">{{t('securityCommon.previous')}}</button><button class="btn btn-outline-secondary btn-sm" :disabled="!next" @click="page(true)">{{t('securityCommon.next')}}</button><button class="btn btn-outline-secondary btn-sm" @click="load">{{t('securityCommon.refresh')}}</button></div>
      <form v-if="selected" class="mt-4 row g-3" @submit.prevent="prepare('/api/admin/security/'+operation,{realm:selected.realm,accountId:selected.accountId,reason})"><div class="col-12">{{t('securityCommon.target')}} {{selected.realm}} / {{selected.accountId}}</div><div class="col-md-4"><label class="form-label" for="security-operation">{{t('securityCommon.operation')}}</label><select id="security-operation" class="form-select" v-model="operation"><option value="unlock">{{t('securityCommon.unlock')}}</option><option value="revoke">{{t('securityCommon.revokeSessions')}}</option><option value="enrollment">{{t('securityCommon.issueEnrollment')}}</option></select></div><div class="col-md-6"><label class="form-label" for="security-reason">{{t('securityCommon.reason')}}</label><input id="security-reason" class="form-control" v-model="reason" minlength="5" maxlength="200" required /></div><div class="col-md-2 d-flex align-items-end"><button class="btn btn-primary" :disabled="busy" type="submit">{{t('securityCommon.reauthenticate')}}</button></div></form></div></section>
      <div class="row g-4"><section class="col-lg-6"><div class="card h-100"><div class="card-body"><h2 class="h5">{{t('securityCommon.createAccount')}}</h2><form @submit.prevent="prepare('/api/admin/security/accounts',account)"><label class="form-label" for="new-account-name">{{t('securityCommon.name')}}</label><input id="new-account-name" class="form-control mb-2" v-model="account.name" maxlength="50" required /><label class="form-label" for="new-account-username">{{t('securityCommon.username')}}</label><input id="new-account-username" class="form-control mb-2" v-model="account.username" pattern="[A-Za-z0-9_-]{3,50}" autocomplete="off" required /><label class="form-label" for="new-account-email">{{t('securityCommon.email')}}</label><input id="new-account-email" class="form-control mb-2" v-model="account.email" type="email" maxlength="200" required /><label class="form-label" for="new-account-password">{{t('securityCommon.temporaryPassword')}}</label><input id="new-account-password" class="form-control mb-3" v-model="account.password" type="password" autocomplete="new-password" minlength="15" maxlength="128" required /><div class="form-text small">{{ t('securityCommon.strictCredentialHint') }}</div><button class="btn btn-primary" :disabled="busy" type="submit">{{t('securityCommon.reauthCreate')}}</button></form></div></div></section>
      <section class="col-lg-6"><div class="card h-100"><div class="card-body"><h2 class="h5">{{t('securityCommon.myPassword')}}</h2><form @submit.prevent="prepare('/api/admin/security/password',password)"><label class="form-label" for="my-current-password">{{t('securityCommon.currentPassword')}}</label><input id="my-current-password" class="form-control mb-3" v-model="password.currentPassword" type="password" autocomplete="current-password" required /><label class="form-label" for="my-new-password">{{t('securityCommon.newPassword')}}</label><input id="my-new-password" class="form-control mb-3" v-model="password.newPassword" type="password" autocomplete="new-password" minlength="15" maxlength="128" required /><div class="form-text small">{{ t('securityCommon.strictCredentialHint') }}</div><p class="text-secondary">{{t('securityCommon.passwordEndsSessions')}}</p><button class="btn btn-primary" :disabled="busy" type="submit">{{t('securityCommon.reauthChange')}}</button></form></div></div></section></div>
      <section v-if="proof" class="card border-primary mt-4" aria-live="polite"><div class="card-body"><h2 class="h5">{{proof.description}}</h2><p>{{t('securityCommon.target')}} {{proof.target}}</p><p v-if="proof.reason">{{t('securityCommon.reasonPrefix')}} {{proof.reason}}</p><p>{{t('securityCommon.freshOtpHelp')}}</p><form class="d-flex gap-2" @submit.prevent="execute"><input class="form-control" style="max-width:14rem" v-model="otp" :aria-label="t('securityCommon.actionOtp')" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required /><button class="btn btn-primary" :disabled="busy" type="submit">{{t('securityCommon.verifyAndExecute')}}</button><button class="btn btn-outline-secondary" type="button" @click="proof=null;otp=''">{{t('securityCommon.cancel')}}</button></form></div></section>
    </main>
  </div>
</template>
