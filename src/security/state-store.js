import crypto from 'node:crypto';
import {reject} from './policy.js';
export function newIdentityState(now,account,{mustChange=true}={}) {
  return {format:1,version:1,createdAt:now,passwordChangedAt:now,lastAuthAt:null,
    mustChange,failures:0,lockedUntil:null,manualLock:false,inactiveExemptionUntil:null,mfa:null,enrollment:null,
    history:account.password_hash?[account.password_hash]:[],challenges:[],sessions:[]};
}
export function validateIdentityState(s) {
  const fields=['format','version','createdAt','passwordChangedAt','lastAuthAt','mustChange','failures','lockedUntil','manualLock','inactiveExemptionUntil','mfa','enrollment','history','challenges','sessions'];
  if(!s||fields.some(k=>!Object.hasOwn(s,k))||Object.keys(s).some(k=>!fields.includes(k))||s.format!==1||!Number.isSafeInteger(s.version)||s.version<1||!Number.isSafeInteger(s.createdAt)
    ||!Number.isSafeInteger(s.passwordChangedAt)||!(s.lastAuthAt===null||Number.isSafeInteger(s.lastAuthAt))
    ||typeof s.mustChange!=='boolean'||typeof s.manualLock!=='boolean'||!Number.isSafeInteger(s.failures)||s.failures<0
    ||!(s.inactiveExemptionUntil===null||Number.isSafeInteger(s.inactiveExemptionUntil))
    ||!(s.lockedUntil===null||Number.isSafeInteger(s.lockedUntil))
    ||!Array.isArray(s.history)||s.history.length>20||s.history.some(h=>typeof h!=='string'||h.length>512)
    ||!Array.isArray(s.challenges)||s.challenges.length>4||!Array.isArray(s.sessions)||s.sessions.length>8)reject('IDENTITY_STATE_INVALID',503);
  for(const c of s.challenges)if(!c||!/^[a-f0-9]{64}$/.test(c.hash)||!['verify_mfa','enroll_mfa','confirm_mfa','change_password'].includes(c.stage)
    ||c.replacesFactor!==undefined && (c.stage!=='confirm_mfa'||!s.mfa||c.replacesFactor!==s.mfa.id)
    ||!Number.isSafeInteger(c.expiresAt)||!Number.isSafeInteger(c.version)||!Number.isSafeInteger(c.attempts)||c.attempts<0||typeof c.mfaSatisfied!=='boolean'
    ||!/^[a-f0-9]{64}$/.test(c.credential)||c.stage==='confirm_mfa'&&(typeof c.pendingCiphertext!=='string'||c.pendingCiphertext.length>16384||!/^[a-f0-9-]{36}$/.test(c.factorId)))reject('IDENTITY_STATE_INVALID',503);
  for(const session of s.sessions)if(!session||typeof session.id!=='string'||!/^[a-f0-9-]{36}$/.test(session.id)||!Number.isSafeInteger(session.version)
    ||!Number.isSafeInteger(session.createdAt)||!Number.isSafeInteger(session.lastActivityAt)||!Number.isSafeInteger(session.expiresAt)
    ||typeof session.revoked!=='boolean'||!/^[a-f0-9]{64}$/.test(session.credential)||!Array.isArray(session.amr)
    ||!(session.amr.includes('pwd') && session.amr.every(x=>['pwd','otp','recovery'].includes(x)) ||
        session.amr.length===2 && session.amr[0]==='webauthn' && session.amr[1]==='uv'))reject('IDENTITY_STATE_INVALID',503);
  if(s.mfa!==null&&typeof s.mfa!=='object'||s.enrollment!==null&&typeof s.enrollment!=='object')reject('IDENTITY_STATE_INVALID',503);
  if(s.mfa&&(!/^[a-f0-9-]{36}$/.test(s.mfa.id)||typeof s.mfa.ciphertext!=='string'||s.mfa.ciphertext.length>16384||!Number.isSafeInteger(s.mfa.lastStep)
    ||!Array.isArray(s.mfa.recovery)||s.mfa.recovery.length>12||s.mfa.recovery.some(h=>!/^[a-f0-9]{64}$/.test(h))))reject('IDENTITY_STATE_INVALID',503);
  if(s.enrollment&&(!/^[a-f0-9]{64}$/.test(s.enrollment.hash)||!Number.isSafeInteger(s.enrollment.expiresAt)))reject('IDENTITY_STATE_INVALID',503);
  return s;
}
/** SQL repository has no in-memory/SQLite fallback. Account lookup/update is injected by its realm adapter. */
export class SqlIdentityStore {
  constructor({db,accounts,readSql}){this.db=db;this.accounts=accounts;this.sql=readSql;}
  async verifySchema(){try{await this.db.execute(this.sql('probe'),{});}catch{reject('IDENTITY_SCHEMA_REQUIRED',503);}}
  async provision(realm,account,tx=this.db,{mustChange=true}={}){
    const now=await this.time(tx);const state=newIdentityState(now,account,{mustChange});
    await tx.execute(this.sql('insertState'),{realm,account_id:String(account.id),state:JSON.stringify(state),now});return state;
  }
  async time(tx){const r=(await tx.execute(this.sql('time'),{})).rows?.[0];const now=Number(r?.now_ms);if(!Number.isSafeInteger(now))reject('IDENTITY_CLOCK_UNAVAILABLE',503);return now;}
  async find(realm,username){return this.accounts.find(realm,username,this.db);}
  async transact(realm,id,action){
    if(!/^[A-Za-z0-9_-]{1,128}$/.test(String(id)))reject('INVALID_IDENTITY',401);
    let result;
    for(let attempt=0;;attempt++){
      try{result=await this.db.transaction(async tx=>{
        const row=(await tx.execute(this.sql('lockState'),{realm,account_id:String(id)})).rows?.[0];
        if(!row)reject('IDENTITY_NOT_PROVISIONED',503);
        if(typeof row.state!=='string'||Buffer.byteLength(row.state)>131072)reject('IDENTITY_STATE_INVALID',503);
        let state;try{state=validateIdentityState(JSON.parse(row.state));}catch{reject('IDENTITY_STATE_INVALID',503);}
        const account=await this.accounts.get(realm,id,tx);if(!account)reject('INVALID_CREDENTIALS');
        const now=await this.time(tx),events=[];
        const context={state,account,now,tx,event:(event,result='success',actor=null,reason='')=>{
          if(!/^[a-z][a-z0-9_.]{2,63}$/.test(event)||!['success','failure','denied'].includes(result))reject('INVALID_SECURITY_EVENT',500);
          if(typeof reason!=='string'||reason.length>200||actor!==null&&(typeof actor!=='string'||actor.length>160))reject('INVALID_SECURITY_EVENT',500);
          events.push({event_id:crypto.randomUUID(),realm,account_id:String(id),event_type:event,outcome:result,actor:actor||realm+':'+id,reason,now});
        }};
        const value=await action(context);
        validateIdentityState(state);const encoded=JSON.stringify(state);if(Buffer.byteLength(encoded)>131072)reject('IDENTITY_STATE_TOO_LARGE',503);
        await tx.execute(this.sql('saveState'),{realm,account_id:String(id),state:encoded,now});
        for(const event of events)await tx.execute(this.sql('event'),event);
        return value;
      });break;}catch(e){if(![1205,1213].includes(Number(e.errno))||attempt>=3)throw e;}
    }
    // Credential failure counters and revocations COMMIT before the error is exposed.
    if(result?.denied)reject(result.denied.code,result.denied.status??401);
    return result;
  }
  async updatePassword(realm,id,hash,tx){return this.accounts.changePassword(realm,id,hash,tx);}
}
