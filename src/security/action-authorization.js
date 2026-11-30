import crypto from 'node:crypto';
import {identityRuntime} from './runtime.js';import {reject,IdentityError} from './policy.js';
import {actionRule,actionRead,actionIntent,actionDigest,actionToken} from './action-policy.js';
const denied=(code,status=403)=>({denied:{code,status}}),uuid=()=>crypto.randomUUID(),token=kind=>kind+'.'+crypto.randomBytes(32).toString('base64url');
const fields=(b,allowed)=>{if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).some(k=>!allowed.includes(k)))reject('ACTION_FIELDS_INVALID',400);};
const runtime=()=>{const r=identityRuntime();if(!r)reject('ACTION_SECURITY_REQUIRED',503);return r;};
async function query(c,sql,params={}){return (await c.tx.execute(sql,params)).rows;}
function identity(req){const u=req.user;if(!u||!['admin','user'].includes(u.realm)||!u.sid||!Number.isSafeInteger(u.id))reject('ACTION_SESSION_REQUIRED',401);return u;}
async function audit(c,u,ip,rule,outcome,digest){await c.tx.execute('INSERT INTO aidot_sec_action_events(event_id,realm,account_id,session_id,actor_id,source_ip,operation,resource_id,outcome,request_digest,created_at_ms) VALUES(:id,:realm,:account,:sid,:actor,:ip,:operation,:target,:outcome,:digest,:now)',{id:uuid(),realm:u.realm,account:String(u.id),sid:u.sid,actor:u.realm+':'+u.id,ip:String(ip||'unknown').slice(0,96),operation:rule.id,target:rule.target.slice(0,200),outcome,digest:digest||'',now:c.now});}
async function bindingKey(core,c,u){
 let row=(await query(c,'SELECT ciphertext FROM aidot_sec_action_keys WHERE realm=:realm AND account_id=:id',{realm:u.realm,id:String(u.id)}))[0];const aad=JSON.stringify({purpose:'action-binding',realm:u.realm,id:String(u.id)});
 if(!row){const raw=crypto.randomBytes(32);try{const ciphertext=await core.vault.encrypt(raw.toString('base64url'),aad);await c.tx.execute('INSERT INTO aidot_sec_action_keys(realm,account_id,ciphertext,window_at,prepare_count,verify_count) VALUES(:realm,:id,:cipher,:now,0,0)',{realm:u.realm,id:String(u.id),cipher:ciphertext,now:c.now});row={ciphertext};}finally{raw.fill(0);}}
 const secret=await core.vault.decrypt(row.ciphertext,aad),key=Buffer.from(secret,'base64url');if(key.length!==32)reject('ACTION_KEY_UNAVAILABLE',503);return key;
}
async function digestFor(core,c,u,intent){const key=await bindingKey(core,c,u);try{return actionDigest(key,intent);}finally{key.fill(0);}}
async function rate(c,u,type){
 const p={realm:u.realm,id:String(u.id)},r=(await query(c,'SELECT window_at,prepare_count,verify_count FROM aidot_sec_action_keys WHERE realm=:realm AND account_id=:id',p))[0];
 if(c.now-Number(r.window_at)>=60000){await c.tx.execute('UPDATE aidot_sec_action_keys SET window_at=:now,prepare_count=0,verify_count=0 WHERE realm=:realm AND account_id=:id',{...p,now:c.now});r.prepare_count=r.verify_count=0;}
 const column=type==='prepare'?'prepare_count':'verify_count',limit=type==='prepare'?8:20;if(Number(r[column])>=limit)return denied('ACTION_RATE_LIMIT',429);
 await c.tx.execute('UPDATE aidot_sec_action_keys SET '+column+'='+column+'+1 WHERE realm=:realm AND account_id=:id',p);return null;
}
async function run(req,fn){const u=identity(req),r=runtime();return r.run(core=>core.actionContext(u.realm,String(u.id),u,(c,session)=>fn(core,c,u,session)));}
function rawPath(req){if(Object.keys(req.query||{}).length)reject('ACTION_QUERY_FORBIDDEN',400);return String(req.originalUrl||req.url||'').split('?')[0];}
export {actionRule,actionRead};
export async function prepareAction(req,body){fields(body,['path','body']);const u=identity(req),intent=actionIntent(body.path,body.body,u.realm);if(u.realm==='admin'&&u.role!=='admin'&&intent.rule.id!=='account.password')reject('ACTION_FORBIDDEN',403);return run(req,async(core,c,user,session)=>{
 const hash=await digestFor(core,c,user,intent),limited=await rate(c,user,'prepare');if(limited)return limited;
 await c.tx.execute('DELETE FROM aidot_sec_action_proofs WHERE realm=:realm AND account_id=:id AND expires_at<=:now',{realm:user.realm,id:String(user.id),now:c.now});
 const active=await query(c,"SELECT token_hash FROM aidot_sec_action_proofs WHERE realm=:realm AND account_id=:id AND stage='challenge' ORDER BY expires_at,token_hash",{realm:user.realm,id:String(user.id)});
 for(const old of active.slice(0,Math.max(0,active.length-3)))await c.tx.execute('DELETE FROM aidot_sec_action_proofs WHERE token_hash=:hash',{hash:old.token_hash});
 const raw=token('SU1');await c.tx.execute('INSERT INTO aidot_sec_action_proofs(token_hash,realm,account_id,session_id,session_version,factor_id,request_digest,operation,resource_id,stage,attempts,expires_at) VALUES(:hash,:realm,:id,:sid,:version,:factor,:digest,:operation,:target,\'challenge\',0,:expires)',{hash:actionToken(raw,'SU1'),realm:user.realm,id:String(user.id),sid:session.id,version:session.version,factor:c.state.mfa.id,digest:hash,operation:intent.rule.id,target:intent.rule.target,expires:Math.min(c.now+120000,session.expiresAt)});
 await audit(c,user,req.ip,intent.rule,'prepared',hash);return {challengeToken:raw,description:intent.rule.label,target:intent.rule.target,reason:intent.rule.reason,details:intent.rule.details,expiresAt:Math.min(c.now+120000,session.expiresAt),serverTime:c.now,nextOtpIn:Math.max(0,Math.ceil(((c.state.mfa.lastStep+1)*30000-c.now)/1000))};});}
export async function verifyAction(req,body){fields(body,['challengeToken','otp']);const offered=actionToken(body.challengeToken,'SU1');if(typeof body.otp!=='string'||!/^\d{6}$/.test(body.otp))reject('ACTION_OTP_INVALID',400);return run(req,async(core,c,u,session)=>{
 const rows=await query(c,"SELECT * FROM aidot_sec_action_proofs WHERE token_hash=:hash AND realm=:realm AND account_id=:id FOR UPDATE",{hash:offered,realm:u.realm,id:String(u.id)}),row=rows[0];
 if(!row||row.stage!=='challenge'||row.session_id!==session.id||Number(row.session_version)!==session.version||row.factor_id!==c.state.mfa.id||Number(row.expires_at)<=c.now||Number(row.attempts)>=5)return denied('ACTION_CHALLENGE_EXPIRED');
 const limited=await rate(c,u,'verify');if(limited)return limited;
 await c.tx.execute('UPDATE aidot_sec_action_proofs SET attempts=attempts+1 WHERE token_hash=:hash',{hash:offered});
 const rule={id:row.operation,target:row.resource_id},verified=await core.actionOtp(c,u.realm,body.otp);
 if(verified!==true){await audit(c,u,req.ip,rule,verified.denied.code,row.request_digest);return verified;}
 await c.tx.execute("UPDATE aidot_sec_action_proofs SET stage='used' WHERE token_hash=:hash",{hash:offered});const raw=token('SG1');
 await c.tx.execute('INSERT INTO aidot_sec_action_proofs(token_hash,realm,account_id,session_id,session_version,factor_id,request_digest,operation,resource_id,stage,attempts,expires_at) VALUES(:hash,:realm,:id,:sid,:version,:factor,:digest,:operation,:target,\'grant\',0,:expires)',{hash:actionToken(raw,'SG1'),realm:u.realm,id:String(u.id),sid:session.id,version:session.version,factor:c.state.mfa.id,digest:row.request_digest,operation:row.operation,target:row.resource_id,expires:Math.min(c.now+60000,session.expiresAt)});
 await audit(c,u,req.ip,rule,'verified',row.request_digest);return {actionToken:raw,expiresAt:Math.min(c.now+60000,session.expiresAt)};});}
export async function consumeAction(req,rule){const intent=actionIntent(rawPath(req),req.body||{},identity(req).realm);if(intent.rule.id!==rule.id)reject('ACTION_ROUTE_MISMATCH',403);const raw=req.get('x-aidot-action-token');if(!raw)reject('ACTION_PROOF_REQUIRED',403);const offered=actionToken(raw,'SG1');return run(req,async(core,c,u,session)=>{
 const row=(await query(c,'SELECT * FROM aidot_sec_action_proofs WHERE token_hash=:hash AND realm=:realm AND account_id=:id FOR UPDATE',{hash:offered,realm:u.realm,id:String(u.id)}))[0];
 if(!row||row.stage!=='grant'||row.session_id!==session.id||Number(row.session_version)!==session.version||row.factor_id!==c.state.mfa.id||Number(row.expires_at)<=c.now)return denied('ACTION_PROOF_EXPIRED');
 const expected=await digestFor(core,c,u,intent);if(expected!==row.request_digest||row.operation!==rule.id){await c.tx.execute("UPDATE aidot_sec_action_proofs SET stage='used' WHERE token_hash=:hash",{hash:offered});await audit(c,u,req.ip,rule,'binding_rejected',expected);return denied('ACTION_INPUT_CHANGED');}
 await c.tx.execute("UPDATE aidot_sec_action_proofs SET stage='used' WHERE token_hash=:hash",{hash:offered});await audit(c,u,req.ip,rule,'consumed',expected);return {operation:rule.id,binding:expected,verifiedAt:c.now};});}
export async function enforceAction(req,res,rule){if(!rule)return true;try{
 if(req.method!=='POST'||!req.is('application/json'))reject('ACTION_BODY_INVALID',415);const proof=await consumeAction(req,rule);Object.defineProperty(req.user,'actionAuthorization',{value:proof,enumerable:false});return true;
 }catch(e){const known=e instanceof IdentityError,status=known?e.status:503;res.set('Cache-Control','no-store');res.status(status).json({code:status,error:known?e.code:'ACTION_SECURITY_UNAVAILABLE',message:known?e.code:'재인증 연결을 확인해 주세요.',data:null});return false;}}
