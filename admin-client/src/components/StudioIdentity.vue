<script setup>
import phrases from '../locales/ui/studioForms.js';
import {computed,onBeforeUnmount,onMounted,reactive,ref,watch} from 'vue';
import {useRouter} from 'vue-router';
import {useAuthStore} from '../stores/auth';
import {locale} from '../composables/useI18n';
import http,{getSessionVersion} from '../api/http';
import {available,requestPasskey} from '../api/passkeys';
import {accountFields,accountId,accountURL,describe,reviewIdentity} from './StudioIdentityFlow.js';

const props=defineProps({workflow:{type:Object,required:true}});
const emit=defineEmits(['done','cancel']);
const msg=(ko,en)=>locale.value==='ko'?ko:en;
const auth=useAuthStore(),router=useRouter(),actor=String(auth.user?.id||''),version=getSessionVersion();
const initial=JSON.stringify(props.workflow),task=describe(props.workflow);
const {action,secure,create,edit,api}=task;
const title=computed(()=>msg(task.command.label,task.command.labelEn));
const controller=new AbortController(),signal=controller.signal;
const form=reactive({id:task.initialId,username:'',name:'',email:'',status:'active',role:'admin',orgs:'',
  current:'',password:'',repeat:'',reason:'',confirm:''});
const account=ref(null),busy=ref(false),error=ref(''),summary=ref(null),otp=ref(''),ticket=ref(''),reveal=ref(false);
const options=ref([]),keyId=ref(''),cursor=ref(''),next=ref(''),ready=ref(false),blocked=ref(false);
const selected=computed(()=>!task.needsId||!!account.value);
const ownSelected=computed(()=>!api&&form.id===actor);
const target=computed(()=>task.needsId?(api?'API':task.realm)+' #'+form.id+' '+(account.value?.username||''):
  create?form.username:auth.user?.username);
const expires=ref(false);
let pending=null,timer;
function wipe(){
  otp.value=form.current=form.password=form.repeat=form.confirm='';
  pending=null;
}
function dispose(){
  clearTimeout(timer);
  controller.abort();
  wipe();
  ticket.value='';options.value=[];account.value=null;summary.value=null;
}
function close(){dispose();emit('cancel');}
function finished(){
  const note=title.value+msg(...phrases.completed);
  dispose();emit('done',note);
}
function check(){
  signal.throwIfAborted();
  if(expires.value||version!==getSessionVersion()||!actor||actor!==String(auth.user?.id)||
    auth.user?.role!=='admin'||initial!==JSON.stringify(props.workflow))throw Error('SESSION');
}
function limit(ms){
  clearTimeout(timer);
  timer=setTimeout(()=>{expires.value=true;dispose();},ms);
}
watch(()=>props.workflow,close,{deep:true});
watch(()=>auth.user?.id,()=>{if(String(auth.user?.id)!==actor)dispose();});
onBeforeUnmount(dispose);
function problem(e) {
  if (e.credentialCode) return e.response.data.message;
  const code=e.response?.data?.error||e.message;
  if(code==='SESSION'||e.response?.status===401||code==='REAUTHENTICATION_REQUIRED')
    return msg(...phrases.signInAgainAndStartANew);
  if(code==='STALE')return msg(...phrases.theAccountChangedCheckItAgain);
  if(code==='SELF')return msg(...phrases.youCannotRemoveOrDemoteYourselfChange);
  if(code==='CONFIRM')return msg(...phrases.enterTheExactUsernameToDelete);
  if(code==='ORG')return msg(...phrases.checkTheOrganizationIdsForFormattingAnd);
  if(code==='ENROLLED')return msg(...phrases.alreadyEnrolledTheOwnerMustSignIn);
  if(code==='PASSWORD')return msg(...phrases.theTwoEntriesMustMatch);
  if(code==='UNAVAILABLE')return msg(...phrases.passkeysAreUnavailableAtThisOriginOr);
  if(code==='ACTION_OTP_ALREADY_USED'||code==='ACTION_OTP_INVALID')return msg(...phrases.tryAgainWithAFreshCode);
  if(e.response?.status===403)return msg(...phrases.checkYourPermissionsAndRecentAuthentication);
  if(e.response?.status===404)return msg(...phrases.checkTheAccountTypeAndNumber);
  if(e.response?.status===409)return msg(...phrases.checkForDuplicateOrStaleInformation);
  if(e.response?.status===400)return msg(...phrases.checkYourInputAndPasswordPolicy);
  return msg(...phrases.couldNotConfirmCompletionCheckTheCurrent);
}
async function run(fn) {
  if(busy.value||signal.aborted)return;
  busy.value=true;error.value='';
  try{check();await fn();}
  catch(e){
    if(signal.aborted)return;
    error.value=problem(e);
    wipe();summary.value=null;
    if(e.message==='STALE')account.value=null;
    if(e.message==='SESSION'||e.response?.status===401||e.message==='UNAVAILABLE')blocked.value=true;
  }finally{busy.value=false;}
}
const get=async(url,params)=>{
  const result=await http.get(url,{params,signal,_retry:true});
  check();return result.data.data;
};
async function find(){
  account.value=null;
  if(!accountId(form.id))return;
  const row=accountFields(await get(accountURL(task,form.id)),form.id);
  Object.assign(form,{name:row.name||'',email:row.email||'',role:row.role,status:row.status,orgs:row.orgIds.join(', ')});
  account.value=row;
}
async function directory(after=''){
  const page=await get('/api/admin/security/accounts',{limit:50,...(after?{after}:{})});
  cursor.value=after;
  next.value=page.next;
  options.value=page.accounts.filter(a=>task.read||a.realm===task.realm&&(!task.initialId||task.initialId===String(a.accountId)));
  if(task.initialId&&options.value.length===1)select(options.value[0]);
}
function select(row){account.value=row;form.id=String(row.accountId);}
onMounted(()=>{
  limit(300000);
  run(async()=>{
    if(task.passkey){
      if(!await available())throw Error('UNAVAILABLE');
      options.value=await get('/api/admin/auth/passkey/list');
      ready.value=true;
    }else if(task.directory)await directory();
    else if(task.needsId&&task.initialId)await find();
  });
});
async function review(){
  pending=await reviewIdentity({http,workflow:props.workflow,input:form,account:account.value,actor,signal,check});
  check();
  summary.value=pending.summary;
  form.current=form.password=form.repeat=form.confirm='';
  limit(task.otp?115000:60000);
}
async function logout(){
  await auth.logout();await router.replace('/login');
}
async function apply(){
  const confirm=pending.confirm;
  pending=null;
  const code=otp.value;otp.value='';
  const result=await confirm(code);
  check();
  if(action==='replace'){
    auth.clearLocal();auth.pendingIdentity=result;await router.replace('/login');return;
  }
  if(action==='enrollment'){
    if(!result?.enrollmentTicket)throw Error('PROOF');
    summary.value=null;ticket.value=result.enrollmentTicket;limit(60000);return;
  }
  if(action==='ownPassword'||(secure&&ownSelected.value&&task.realm==='admin'&&task.needsId)){
    await logout();return;
  }
  finished();
}
async function passkey(){
  const code=otp.value;otp.value='';
  if(!/^\d{6}$/.test(code)||!ready.value)throw Error('OTP');
  if(action==='passkeyAdd'){
    await requestPasskey(true,code);check();finished();
  }else if(action==='passkeyRemove'&&options.value.some(k=>k.id===keyId.value)){
    await http.post('/api/admin/auth/passkey/remove',{id:keyId.value,otp:code},{signal,_retry:true});
    check();await logout();
  }
}
const fields=computed(()=>({
  name:msg(...phrases.name),username:msg(...phrases.username),email:msg(...phrases.email),role:msg(...phrases.role),
  status:msg(...phrases.status),orgIds:msg(...phrases.organizations),realm:msg(...phrases.realm),
  accountId:msg(...phrases.accountId),reason:msg(...phrases.reason)
}));
</script>
<template>
<section class="identity-form">
  <header><strong>{{ title }}</strong><button type="button" class="btn-close" :disabled="busy" :aria-label="msg(...phrases.close)" @click="close"></button></header>
  <p class="small text-secondary">{{ msg(...phrases.entriesInThisFormStayOutOf) }}</p>
  <p v-if="expires" role="alert">{{ msg(...phrases.timedOutStartANewRequest) }}</p>
  <p v-else-if="error" role="alert" class="text-danger">{{ error }}</p>
  <fieldset v-if="!expires&&!blocked" :disabled="busy">
    <div v-if="ticket">
      <p>{{ msg(...phrases.validFor10MinutesSharePrivatelyThis) }}</p>
      <button class="btn btn-outline-secondary" type="button" @click="reveal=!reveal">{{ msg(...phrases.showOrHideEnrollmentCode) }}</button>
      <output class="d-block text-break my-2" v-if="reveal">{{ticket}}</output>
      <button type="button" class="btn btn-primary" @click="finished">{{ msg(...phrases.done) }}</button>
    </div>
    <div v-else-if="action==='replace'&&!auth.user?.canReplaceAuthenticator">
      <p>{{ msg(...phrases.onlyTheOwnerCanReplaceAFactor) }}</p>
      <button type="button" class="btn btn-outline-secondary" @click="run(logout)">{{msg(...phrases.signOut)}}</button>
    </div>
    <form v-else-if="task.passkey&&ready" @submit.prevent="run(passkey)">
      <p v-if="!options.length">{{ msg(...phrases.noRegisteredPasskeys) }}</p>
      <label v-for="k in options" :key="k.id" class="d-block text-break">
        <input v-if="action==='passkeyRemove'" type="radio" v-model="keyId" :value="k.id" required>
        {{ k.id.slice(0,8) }} · {{msg(...phrases.created)}} {{new Date(k.createdAt).toLocaleString()}}
      </label>
      <template v-if="action==='passkeyAdd'||action==='passkeyRemove'&&options.length">
        <p v-if="action==='passkeyRemove'">{{msg(...phrases.removalSignsYouOut)}}</p>
        <label>{{ msg(...phrases.freshOtpCode) }}<input class="form-control" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" v-model="otp"></label>
        <button class="btn btn-primary" type="submit" :disabled="action==='passkeyAdd'?options.length>=8:!keyId">{{ title }}</button>
      </template>
    </form>
    <form v-else-if="summary" @submit.prevent="run(apply)">
      <p><strong>{{ msg(...phrases.reviewBeforeApplying) }}</strong><br>{{ title }} · {{ target }}</p>
      <div class="summary" v-for="(v,k) in summary.changes" :key="k">
        <span>{{fields[k]||k}}</span><span>{{Array.isArray(v)?v.join(', ')||msg(...phrases.none):v}}</span>
      </div>
      <p v-if="task.newSecret">{{msg(...phrases.thisAlsoSetsANewLoginSecret)}}</p>
      <p v-if="action==='ownPassword'||action==='replace'">{{msg(...phrases.thisEndsTheCurrentSession)}}</p>
      <p v-if="api&&['apiRevoke','apiReset','apiDelete','apiEdit'].includes(action)">{{msg(...phrases.revokingResettingAPasswordDisablingOrDeleting)}}</p>
      <template v-if="task.otp">
        <p>{{ summary.description }} · {{ summary.target }}</p>
        <label>{{msg(...phrases.unusedOtpCode)}}<input class="form-control" type="password" v-model="otp" autocomplete="one-time-code" inputmode="numeric" required pattern="[0-9]{6}" maxlength="6"></label>
      </template>
      <button type="submit" class="btn" :class="action.endsWith('Delete')?'btn-danger':'btn-primary'">{{msg(...phrases.confirmAndApply)}}</button>
      <button type="button" class="btn btn-outline-secondary ms-2" @click="close">{{msg(...phrases.cancel)}}</button>
    </form>
    <template v-else-if="!task.passkey">
      <section v-if="task.directory&&!account">
        <p v-if="!options.length">{{msg(...phrases.noMatchingAccountOnThisPage)}}</p>
        <div v-for="a in options" :key="a.realm+a.accountId" class="d-flex align-items-center gap-2 mb-2">
          <span>{{ a.realm }} #{{ a.accountId }} · {{ a.mfaEnrolled?msg(...phrases.enrolled):msg(...phrases.notEnrolled) }} {{ a.locked?msg(...phrases.locked):'' }}</span>
          <button type="button" class="btn btn-sm btn-outline-primary" v-if="!task.read" @click="select(a)">{{msg(...phrases.select)}}</button>
        </div>
        <button type="button" v-if="cursor" class="btn btn-outline-secondary" @click="run(()=>directory())">{{msg(...phrases.first)}}</button>
        <button type="button" v-if="next" class="btn btn-outline-secondary" @click="run(()=>directory(next))">{{msg(...phrases.next)}}</button>
      </section>
      <form v-else-if="task.needsId&&!account" @submit.prevent="run(find)">
        <label>{{ msg(...phrases.accountNumber) }}<input class="form-control" v-model="form.id" :readonly="!!task.initialId" inputmode="numeric" pattern="[1-9][0-9]{0,14}" required></label>
        <button type="submit" class="btn btn-outline-primary">{{msg(...phrases.checkAccount)}}</button>
      </form>
      <template v-if="account">
        <p class="mb-2"><strong>{{target}}</strong>
          <span v-if="secure"> · {{account.mfaEnrolled?msg(...phrases.enrolled):msg(...phrases.notEnrolled)}}</span>
          <span v-else> · {{ account.name }} · {{ account.email }} · {{ account.role }} · {{ account.status }}</span>
        </p>
        <p v-if="api">{{msg(...phrases.activeTokens)}} {{account.activeTokens}} · {{fields.orgIds}} {{account.orgIds.join(', ')||'—'}}</p>
      </template>
      <form v-if="selected&&!task.read" @submit.prevent="run(review)" autocomplete="off">
        <p v-if="action==='replace'">{{msg(...phrases.verifyingTheNewAuthenticatorInvalidatesTheOld)}}</p>
        <template v-if="create||edit">
          <label v-if="create">{{fields.username}}<input v-model.trim="form.username" class="form-control" required minlength="3" maxlength="50" autocomplete="off"></label>
          <label>{{fields.name}}<input v-model="form.name" class="form-control" required maxlength="50"></label>
          <label>{{fields.email}}<input v-model="form.email" type="email" class="form-control" required maxlength="200"></label>
          <label v-if="!api&&!secure">{{fields.role}}<select v-model="form.role" :disabled="ownSelected" class="form-select"><option value="admin">admin</option><option value="user">user</option></select></label>
          <label v-if="!secure">{{fields.status}}<select v-model="form.status" :disabled="ownSelected" class="form-select"><option>active</option><option>disabled</option><option v-if="api">locked</option></select></label>
        </template>
        <label v-if="task.directory">{{fields.reason}}<input class="form-control" minlength="5" maxlength="200" v-model="form.reason" required></label>
        <label v-if="api&&create||action==='apiGrants'">{{msg(...phrases.separateOrganizationIdsWithCommasLeaveBlank)}}<input class="form-control" v-model="form.orgs" maxlength="4100" placeholder="ORG001, ORG002"></label>
        <label v-if="task.current">{{msg(...phrases.currentPassword)}}<input type="password" class="form-control" v-model="form.current" autocomplete="current-password" maxlength="512" required></label>
        <template v-if="task.newSecret">
          <small class="text-secondary">{{msg(...phrases.strictCredentialHint)}}</small>
          <label>{{msg(...phrases.newPassword)}}<input type="password" class="form-control" v-model="form.password" autocomplete="new-password" :minlength="secure?15:api?12:10" maxlength="128" required></label>
          <label>{{msg(...phrases.repeatNewPassword)}}<input type="password" class="form-control" v-model="form.repeat" autocomplete="new-password" maxlength="128" required></label>
        </template>
        <label v-if="action.endsWith('Delete')">{{msg(...phrases.typeTheUsernameToDeleteThisCannot)}}<input class="form-control" v-model="form.confirm" autocomplete="off" required></label>
        <button type="submit" class="btn btn-primary">{{msg(...phrases.reviewChanges)}}</button>
      </form>
    </template>
  </fieldset>
</section>
</template>
<style scoped>
.identity-form{background:var(--bs-body-bg);border:1px solid var(--bs-border-color);border-radius:.85rem;padding:1rem;max-width:42rem;overflow-wrap:anywhere}
header,.summary{display:flex;justify-content:space-between;align-items:center;gap:.8rem;margin-bottom:.6rem}
.summary{align-items:start;background:var(--bs-tertiary-bg);padding:.45rem;border-radius:.35rem}
.summary>span:first-child{flex-shrink:0;color:var(--bs-secondary-color)}
.identity-form label{display:block;margin-bottom:.85rem}
.identity-form :is(input:not([type=radio]),select){margin-top:.3rem}
</style>
