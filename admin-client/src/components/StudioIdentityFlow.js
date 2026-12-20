import {commands, visible} from '../../../lib/admin/service/studioIdentityCommands.mjs';

// Only these browser-built requests can leave the form. A workflow received from
// the chat is never interpreted as a path, request body or authorization proof.
const base='/api/admin/security/';
const targetOps=new Set(['adminUnlock','userUnlock','enrollment','revoke']);
const securityPaths=new Map([['adminCreate','accounts'],['ownPassword','password'],['adminUnlock','unlock'],
  ['userUnlock','unlock'],['enrollment','enrollment'],['revoke','revoke']]);
export const accountId=id=>typeof id==='string'&&/^[1-9]\d{0,14}$/.test(id);
function requireValue(value,code='INPUT'){ if(!value)throw new Error(code); }
export function describe(workflow) {
  const {kind,action,secure,id,realm}=workflow||{};
  const command=commands.find(c=>c.action===action);
  requireValue(kind==='identity'&&typeof secure==='boolean'&&command&&visible(command,secure),'TASK');
  requireValue(id===undefined||accountId(id),'TASK');
  requireValue(['enrollment','revoke'].includes(action)?['admin','user'].includes(realm):realm===undefined,'TASK');
  const api=action.startsWith('api'),create=action.endsWith('Create'),edit=action.endsWith('Edit');
  const needsId=secure?targetOps.has(action):!create&&action!=='ownPassword';
  requireValue(needsId||id===undefined,'TASK');
  return Object.freeze({action,command,api,secure,create,edit,needsId,initialId:id||'',realm:realm||command.realm||'admin',
    current:['ownPassword','replace'].includes(action),newSecret:create||action.endsWith('Reset')||action==='ownPassword',
    passkey:action.startsWith('passkey'),read:action==='passkeyList'||action.endsWith('Detail')||action==='status',
    directory:secure&&(needsId||action==='status'),otp:secure&&securityPaths.has(action)});
}
function orgIds(value) {
  const ids=value.split(/[\s,]+/).filter(Boolean);
  requireValue(ids.length<=100&&new Set(ids).size===ids.length&&ids.every(id=>/^[A-Za-z0-9._-]{1,40}$/.test(id)),'ORG');
  return ids;
}
export function accountURL(task,id) {
  requireValue(!task.secure&&task.needsId&&accountId(id),'TASK');
  return (task.api?'/api/admin/api-users/':'/api/admin/users/')+id;
}
export function accountFields(account,id){
  requireValue(String(account?.id)===id&&typeof account.username==='string'&&account.username,'STALE');
  const {username,name,email,status,role,updated_at,password_changed_at,locked_until,failed_attempts,activeTokens}=account;
  return {id,username,name,email,status,role,updated_at,password_changed_at,locked_until,failed_attempts,activeTokens,orgIds:account.orgIds||[]};
}
function requestFor(task,input,account,actor) {
  const {action,api,create,edit,secure}=task;
  requireValue(!task.read&&!task.passkey,'TASK');
  if(task.needsId)requireValue(accountId(input.id)&&(!task.initialId||input.id===task.initialId),'TARGET');
  if(task.newSecret)requireValue(input.password&&input.password===input.repeat,'PASSWORD');
  if(task.current)requireValue(input.current,'PASSWORD');
  const profile={name:input.name.trim(),email:input.email.trim()};
  if(create||edit)requireValue(profile.name&&profile.email);
  if(create)requireValue(input.username.trim());
  if(action==='replace')return ['post','/api/admin/auth/replace-authenticator',{currentPassword:input.current}];
  if(secure){
    const route=securityPaths.get(action);
    requireValue(route,'TASK');
    let body;
    if(create)body={...profile,username:input.username.trim(),password:input.password};
    else if(action==='ownPassword')body={currentPassword:input.current,newPassword:input.password};
    else{
      const reason=input.reason.trim();
      requireValue(reason.length>=5&&reason.length<=200,'REASON');
      requireValue(account?.realm===task.realm&&String(account.accountId)===input.id,'TARGET');
      requireValue(action!=='enrollment'||account.mfaEnrolled===false,'ENROLLED');
      body={realm:task.realm,accountId:input.id,reason};
    }
    return ['post',base+route,body];
  }
  if(action==='ownPassword')return ['put','/api/admin/users/me/password',{currentPassword:input.current,newPassword:input.password}];
  if(create||edit){
    requireValue((api?['active','disabled','locked']:['active','disabled']).includes(input.status));
    profile.status=input.status;
    if(!api){
      requireValue(['admin','user'].includes(input.role));
      profile.role=input.role;
    }
  }
  if(create)return ['post',api?'/api/admin/api-users':'/api/admin/users',
    {...profile,username:input.username.trim(),password:input.password,...(api?{orgIds:orgIds(input.orgs)}:{})}];
  const url=accountURL(task,input.id);
  requireValue(account?.id===input.id&&account.username,'TARGET');
  if(!api&&input.id===String(actor)){
    requireValue(edit&&account.status===input.status&&account.role===input.role,'SELF');
  }
  if(edit)return ['put',url,profile];
  if(action.endsWith('Reset'))return ['put',url+'/password',{newPassword:input.password}];
  if(action.endsWith('Unlock'))return ['post',url+'/unlock',{}];
  if(action==='apiGrants')return ['put',url+'/orgs',{orgIds:orgIds(input.orgs)}];
  if(action==='apiRevoke')return ['post',url+'/revoke',{}];
  if(action.endsWith('Delete')){
    requireValue(input.confirm===account.username,'CONFIRM');
    return ['delete',url,undefined];
  }
  throw Error('TASK');
}

// The captured body never becomes a chat message or reactive state. All write
// responses are terminal for this review, including timeouts and cancellations.
export async function reviewIdentity({http,workflow,input,account,actor,check,signal}) {
  const task=describe(workflow);
  check();
  const [method,path,body]=requestFor(task,input,account,actor);
  const config={_retry:true,signal};
  const before=JSON.stringify(account),id=input.id;
  const changes={...body};
  for(const key of ['password','newPassword','currentPassword'])delete changes[key];
  let proof;
  if(task.otp) {
    proof=(await http.post(base+'action/prepare',{path,body},config)).data.data;
    check();
    requireValue(typeof proof?.challengeToken==='string'&&proof.challengeToken,'PROOF');
  }
  let spent=false;
  return {
    summary:{changes:structuredClone(changes),description:proof?.description,target:proof?.target,nextOtpIn:proof?.nextOtpIn},
    async confirm(otp){
      requireValue(!spent,'STALE');
      spent=true;
      check();
      if(task.needsId&&!task.secure){
        const latest=await http.get(accountURL(task,id),config);
        check();
        requireValue(JSON.stringify(accountFields(latest.data.data,id))===before,'STALE');
      }
      if(task.otp){
        requireValue(/^\d{6}$/.test(otp),'OTP');
        const response=await http.post(base+'action/verify',{challengeToken:proof.challengeToken,otp},config);
        check();
        const token=response.data.data?.actionToken;
        requireValue(typeof token==='string'&&token,'PROOF');
        config.headers={'X-Aidot-Action-Token':token};
      }
      check();
      const result=await http.request({method,url:path,data:body,...config});
      check();
      return result.data.data;
    }
  };
}
