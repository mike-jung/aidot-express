import crypto from 'node:crypto';
import {isLocalBootstrapHash} from '../core/bootstrapPassword.cjs';
import {Secret,TOTP} from '../vendor/otpauth/otpauth.node.mjs';
import {identityPolicy,passwordProblem,reject} from './policy.js';
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const credential=a=>digest(a.password_hash||'');
const denied=(code='INVALID_CREDENTIALS',status=401)=>({denied:{code,status}});
// MariaDB can return integer columns as decimal strings or bigints. Missing
// and empty values must never stand in for version zero.
const validVersion=value=>['number','string','bigint'].includes(typeof value)&&
  /^(0|[1-9]\d*)$/.test(String(value))&&Number.isSafeInteger(Number(value));
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const nonce=()=>crypto.randomBytes(32).toString('base64url');
const factorAad=(realm,id,factor)=>JSON.stringify({purpose:'identity-mfa',realm,account:String(id),factor});
function otpFor(seed,account){return new TOTP({issuer:'AiDot Express',label:String(account.username||account.id),secret:Secret.fromBase32(seed),algorithm:'SHA1',digits:6,period:30});}
function otpStep(seed,code,now,after=-1){
  if(typeof code!=='string'||!/^\d{6}$/.test(code))return null;
  const secret=Secret.fromBase32(seed);
  try{const delta=TOTP.validate({token:code,secret,algorithm:'SHA1',digits:6,period:30,timestamp:now,window:1,afterCounter:after});return delta===null?null:Math.floor(now/30000)+delta;}
  finally{secret.bytes.fill(0);}
}
export function parseIdentityChallenge(token,realm){
  const m=typeof token==='string'&&/^I1\.(admin|user|superapp)\.([A-Za-z0-9_-]{2,172})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if(!m||m[1]!==realm)reject('INVALID_CHALLENGE');
  const id=Buffer.from(m[2],'base64url').toString('utf8');
  if(!/^[A-Za-z0-9_-]{1,128}$/.test(id)||Buffer.from(id).toString('base64url')!==m[2])reject('INVALID_CHALLENGE');
  return{id,hash:digest(token)};
}
/** One account lock serializes failures, MFA replay consumption and session admission across processes. */
export class IdentitySecurityService {
  constructor({store,hasher,vault,issue,policies={},sourceAllowed=()=>true,credentialProblem=()=>null}){
    this.credentialProblem=credentialProblem;
    this.sourceAllowed=sourceAllowed;
    this.store=store;this.hasher=hasher;this.vault=vault;this.issue=issue;
    this.policies=Object.fromEntries(['admin','user','superapp'].map(r=>[r,identityPolicy(r,policies[r])]));
    this.publisherPolicy=identityPolicy('user',{...this.policies.user,mfaRequired:true,manualUnlock:true,maxSessions:1,inactiveDays:90});
  }
  policy(realm,account){if(!Object.hasOwn(this.policies,realm))reject('INVALID_REALM',400);return realm==='user'&&['admin','vendor','miniapp_vendor'].includes(account?.role)?this.publisherPolicy:this.policies[realm];}
  _ready(c,p){
    const {state:s,account:a,now}=c;
    if(a.status!=='active'||!this.sourceAllowed(p.realm,a.id))return false;
    if(s.manualLock)return false;
    if(s.lockedUntil!==null&&s.lockedUntil>now)return false;
    if(s.lockedUntil!==null){s.lockedUntil=null;s.failures=0;c.event('account.cooldown_expired');}
    // Accounts that have never signed in age from their identity provisioning
    // time. Preserve the temporary exception granted by an explicit unlock.
    const lastActivity=s.lastAuthAt??s.createdAt;
    if(p.inactiveDays&&lastActivity+p.inactiveDays*86400000<=now&&!(s.inactiveExemptionUntil>now)){s.manualLock=true;c.event('account.inactive','denied');return false;}
    return true;
  }
  _fail(c,p,event='login.failed'){
    c.state.failures++;c.event(event,'failure');
    if(c.state.failures>=p.maxFailures){c.state.manualLock=p.manualUnlock;c.state.lockedUntil=p.manualUnlock?null:c.now+p.lockSeconds*1000;c.state.challenges=[];c.event('account.locked','denied');}
    return denied();
  }
  _due(c,p){return c.state.mustChange||Number(c.account.must_change_password)===1
    ||!!p.passwordMaxAgeDays&&c.state.passwordChangedAt+p.passwordMaxAgeDays*86400000<=c.now;}
  _prune(c){
    c.state.challenges=c.state.challenges.filter(x=>x.expiresAt>c.now&&x.version===c.state.version);
    c.state.sessions=c.state.sessions.filter(x=>!x.revoked&&x.expiresAt>c.now);
  }
  _challenge(c,p,stage,mfaSatisfied=false){
    this._prune(c);const raw='I1.'+p.realm+'.'+Buffer.from(String(c.account.id)).toString('base64url')+'.'+nonce();
    c.state.challenges=c.state.challenges.slice(-3);
    c.state.challenges.push({hash:digest(raw),stage,expiresAt:c.now+p.challengeSeconds*1000,version:c.state.version,
      credential:credential(c.account),attempts:0,mfaSatisfied});
    return {nextAction:stage,challengeToken:raw,expiresIn:p.challengeSeconds,passwordPolicy:{minLength:p.minPasswordLength,maxLength:p.maxPasswordLength,profile:p.profile}};
  }
  async _finish(c,p,amr){
    if(p.mfaRequired && (!c.state.mfa || !amr.some(x=>x==='otp'||x==='recovery'||x==='uv')))
      return denied('MFA_REQUIRED');
    this._prune(c);c.state.failures=0;c.state.lockedUntil=null;c.state.lastAuthAt=c.now;c.state.inactiveExemptionUntil=null;
    const session={id:crypto.randomUUID(),version:c.state.version,credential:credential(c.account),createdAt:c.now,lastActivityAt:c.now,
      expiresAt:c.now+p.absoluteSeconds*1000,revoked:false,amr:[...amr]};
    c.state.sessions=c.state.sessions.sort((a,b)=>a.createdAt-b.createdAt).slice(-(p.maxSessions-1||8));
    if(p.maxSessions===1)c.state.sessions=[];
    c.state.sessions.push(session);c.state.challenges=[];c.event('login.succeeded');
    if(typeof this.issue!=='function')reject('IDENTITY_TOKEN_ISSUER_REQUIRED',503);
    const pair=await this.issue({account:c.account,session,realm:p.realm,tx:c.tx});
    return{...pair,nextAction:'complete'};
  }
  async login(realm,input,{directLocal=false}={}){
    this.policy(realm);
    if(typeof input?.username!=='string'||input.username.length>200||typeof input.password!=='string'||Buffer.byteLength(input.password)>1024)reject('INVALID_CREDENTIALS');
    const account=await this.store.find(realm,input.username);
    if(!account||!this.sourceAllowed(realm,account.id)){await this.hasher.verifyDummy(input.password);reject('INVALID_CREDENTIALS');}
    return this.store.transact(realm,String(account.id),async c=>{
      const p=this.policy(realm,c.account);
      if(!this._ready(c,p))return denied();
      if(!await this.hasher.verify(c.account.password_hash,input.password))return this._fail(c,p);
      if(realm==='admin'&&directLocal!==true&&isLocalBootstrapHash(c.account.password_hash))return denied('LOCAL_BOOTSTRAP_REQUIRED',403);
      if(c.state.mfa)return this._challenge(c,p,'verify_mfa');
      if(p.mfaRequired)return this._challenge(c,p,'enroll_mfa');
      if(this._due(c,p))return this._challenge(c,p,'change_password');
      return this._finish(c,p,['pwd']);
    });
  }
  async replaceAdminFactor(proof,currentPassword){
    if(proof?.realm!=='admin'||proof.role!=='admin'||typeof currentPassword!=='string'||Buffer.byteLength(currentPassword)>1024)
      reject('RECOVERY_SESSION_REQUIRED',403);
    return this.actionContext('admin',String(proof.id),proof,async(c,session)=>{
      if(!session.amr.includes('recovery') || c.now-session.createdAt>=300000)return denied('RECOVERY_SESSION_REQUIRED',403);
      const policy=this.policy('admin');
      if(!await this.hasher.verify(c.account.password_hash,currentPassword))return this._fail(c,policy,'mfa.recovery_denied');
      // The old factor remains usable if this ceremony is cancelled. No
      // partial state can produce a session without a verified second factor.
      c.state.version++;c.state.challenges=[];c.state.sessions=[];
      const next=this._challenge(c,policy,'confirm_mfa');
      const ch=c.state.challenges[0],secret=new Secret({size:32});
      try {
        ch.replacesFactor=c.state.mfa.id;
        ch.factorId=crypto.randomUUID();
        ch.pendingCiphertext=await this.vault.encrypt(secret.base32,factorAad('admin',c.account.id,ch.factorId));
        c.event('mfa.recovery_started');
        return {...next,secret:secret.base32};
      } finally {secret.bytes.fill(0);}
    });
  }
  async continue(realm,raw,input){
    this.policy(realm);const parsed=parseIdentityChallenge(raw,realm);
    return this.store.transact(realm,parsed.id,async c=>{
      const p=this.policy(realm,c.account);
      if(!this._ready(c,p))return denied();
      this._prune(c);const ch=c.state.challenges.find(x=>same(x.hash,parsed.hash));
      if(!ch||ch.credential!==credential(c.account))return denied('INVALID_CHALLENGE');
      if(ch.attempts>=5)return denied('INVALID_CHALLENGE');
      ch.attempts++;
      if(ch.stage==='verify_mfa'){
        if(input?.action!=='verify_mfa')return denied('INVALID_CHALLENGE');
        const m=c.state.mfa;if(!m)return denied('INVALID_CHALLENGE');
        let method='otp';
        if(input.recoveryCode!==undefined){
          const code=String(input.recoveryCode).replace(/-/g,'').toLowerCase();
          const hash=/^[a-f0-9]{32}$/.test(code)?digest(factorAad(realm,c.account.id,m.id)+':recovery:'+code):'';
          const index=m.recovery.findIndex(h=>same(h,hash));
          if(index<0)return this._fail(c,p,'mfa.failed');
          m.recovery.splice(index,1);method='recovery';c.event('mfa.recovery_used');
        }else{
          const secret=await this.vault.decrypt(m.ciphertext,factorAad(realm,c.account.id,m.id));
          const step=otpStep(secret,input.otp,c.now,m.lastStep);
          if(step===null)return this._fail(c,p,'mfa.failed');
          m.lastStep=step;
        }
        ch.mfaSatisfied=true;ch.method=method;ch.attempts=0;
        if(this._due(c,p)){ch.stage='change_password';return{nextAction:ch.stage,challengeToken:raw,expiresIn:Math.max(0,Math.floor((ch.expiresAt-c.now)/1000))};}
        return this._finish(c,p,['pwd',method]);
      }
      if(ch.stage==='enroll_mfa'){
        if(input?.action!=='begin_enrollment'||c.state.mfa)return denied('INVALID_CHALLENGE');
        const ticket=c.state.enrollment;
        if(!ticket||ticket.expiresAt<=c.now||typeof input.enrollmentTicket!=='string'||!same(ticket.hash,digest(input.enrollmentTicket)))return this._fail(c,p,'mfa.enrollment_denied');
        const secret=new Secret({size:32});
        try{
          ch.factorId=crypto.randomUUID();ch.pendingCiphertext=await this.vault.encrypt(secret.base32,factorAad(realm,c.account.id,ch.factorId));
          ch.stage='confirm_mfa';ch.attempts=0;c.state.enrollment=null;
          c.event('mfa.enrollment_started');
          const otp=otpFor(secret.base32,c.account);try{return{nextAction:ch.stage,challengeToken:raw,secret:secret.base32,otpauthUri:otp.toString(),expiresIn:Math.max(0,Math.floor((ch.expiresAt-c.now)/1000))};}finally{otp.secret.bytes.fill(0);}
        }finally{secret.bytes.fill(0);}
      }
      if(ch.stage==='confirm_mfa'){
        if(input?.action!=='confirm_mfa'||!ch.pendingCiphertext||!ch.factorId)return denied('INVALID_CHALLENGE');
        if(ch.replacesFactor ? (realm!=='admin'||c.state.mfa?.id!==ch.replacesFactor) : c.state.mfa)return denied('INVALID_CHALLENGE');
        const secret=await this.vault.decrypt(ch.pendingCiphertext,factorAad(realm,c.account.id,ch.factorId));
        const step=otpStep(secret,input.otp,c.now);
        if(step===null)return this._fail(c,p,'mfa.failed');
        const codes=Array.from({length:10},()=>crypto.randomBytes(16).toString('hex'));
        if(ch.replacesFactor) {
          if(this.passkeys)await c.tx.execute('DELETE FROM aidot_sec_passkeys WHERE account_id=:id',{id:String(c.account.id)});
          delete ch.replacesFactor;
          c.state.challenges=[ch];c.state.sessions=[];c.state.mustChange=true;
          c.event('mfa.replaced');
        }
        c.state.mfa={id:ch.factorId,ciphertext:ch.pendingCiphertext,lastStep:step,recovery:codes.map(x=>digest(factorAad(realm,c.account.id,ch.factorId)+':recovery:'+x))};
        delete ch.pendingCiphertext;delete ch.factorId;ch.mfaSatisfied=true;ch.method='otp';ch.attempts=0;c.event('mfa.enrolled');
        const recoveryCodes=codes.map(x=>x.match(/.{1,8}/g).join('-'));
        if(this._due(c,p)){ch.stage='change_password';return{nextAction:ch.stage,challengeToken:raw,recoveryCodes,expiresIn:Math.max(0,Math.floor((ch.expiresAt-c.now)/1000))};}
        return{...await this._finish(c,p,['pwd','otp']),recoveryCodes};
      }
      if(ch.stage==='change_password'){
        if(input?.action!=='change_password'||p.mfaRequired&&!ch.mfaSatisfied)return denied('INVALID_CHALLENGE');
        const problem=this.credentialProblem(input.newPassword,c.account)||passwordProblem(input.newPassword,c.account,p);if(problem)return denied(problem,400);
        for(const old of [...new Set([c.account.password_hash,...c.state.history])].slice(0,p.passwordHistory))
          if(await this.hasher.verify(old,input.newPassword))return denied('PASSWORD_REUSED',400);
        const hash=await this.hasher.hash(input.newPassword);
        await this.store.updatePassword(realm,c.account.id,hash,c.tx);
        c.account.password_hash=hash;c.account.must_change_password=0;c.account.token_version=Number(c.account.token_version||0)+1;
        c.state.version++;c.state.passwordChangedAt=c.now;c.state.mustChange=false;c.state.history=[hash,...c.state.history].slice(0,p.passwordHistory);
        c.state.sessions=[];c.state.challenges=[];c.event('password.changed');
        return{...await this._finish(c,p,ch.mfaSatisfied?['pwd',ch.method||'otp']:['pwd']),passwordChanged:true};
      }
      return denied('INVALID_CHALLENGE');
    });
  }
  async actionContext(realm,id,proof,fn){
    return this.store.transact(realm,id,async c=>{
      const p=this.policy(realm,c.account),session=this.validateSessionContext(c,p,proof,{activity:true});
      if(session.denied)return session;
      if(!c.state.mfa)return denied('ACTION_MFA_REQUIRED',403);
      return fn(c,session);
    });
  }
  async actionOtp(c,realm,otp){
    const m=c.state.mfa,secret=await this.vault.decrypt(m.ciphertext,factorAad(realm,c.account.id,m.id));
    const step=otpStep(secret,otp,c.now);
    if(step===null){this._fail(c,this.policy(realm,c.account),'reauth.otp_failed');const locked=c.state.manualLock||c.state.lockedUntil>c.now;return denied(locked?'ACTION_ACCOUNT_LOCKED':'ACTION_OTP_INVALID',locked?401:403);}
    if(step<=m.lastStep)return denied('ACTION_OTP_ALREADY_USED',409);
    m.lastStep=step;c.state.failures=0;c.state.lockedUntil=null;return true;
  }
  async issueEnrollment(realm,id,actor,reason=''){
    this.policy(realm);if(typeof actor!=='string'||!actor||actor.length>160)reject('INVALID_ACTOR',400);
    return this.store.transact(realm,id,async c=>{
      if(c.state.mfa)reject('MFA_ALREADY_ENROLLED',409);
      c.state.challenges=[];
      const ticket=nonce();c.state.enrollment={hash:digest(ticket),expiresAt:c.now+600000};c.event('mfa.enrollment_issued','success',actor,reason);
      return{enrollmentTicket:ticket,expiresIn:600};
    });
  }
  validateSessionContext(c,p,proof,{activity=false,recentMfa=false,refreshVersion}={}){
      if(!this._ready(c,p))return denied('SESSION_REVOKED');
      const s=c.state.sessions.find(x=>x.id===proof?.sid&&!x.revoked);
      // Repeat claim checks under the account lock. A role or token version
      // can change between the request guard and an operation's transaction.
      if(!proof || (proof.realm!==undefined && proof.realm!==p.realm) ||
        (proof.role!==undefined && proof.role!==c.account.role) ||
        [proof.id,proof.sub].some(id=>id!==undefined && String(id)!==String(c.account.id)))
        return denied('SESSION_REVOKED');
      const presented=refreshVersion===undefined ? proof.ver : refreshVersion;
      if(presented!==undefined && (!validVersion(presented) || !validVersion(c.account.token_version) ||
        Number(presented)!==Number(c.account.token_version)))return denied('SESSION_REVOKED');
      const versionOK=refreshVersion!==undefined || proof.sv===s?.version;
      if(!s||s.version!==c.state.version||!versionOK||s.credential!==credential(c.account))return denied('SESSION_REVOKED');
      if(s.createdAt>s.lastActivityAt || s.lastActivityAt>c.now)return denied('SESSION_REVOKED');
      // Tightening a lifetime also applies to existing sessions. Increasing
      // it cannot extend the original deadline or its refresh family.
      s.expiresAt=Math.min(s.expiresAt,s.createdAt+p.absoluteSeconds*1000);
      if(s.expiresAt<=c.now||s.lastActivityAt+p.idleSeconds*1000<=c.now){s.revoked=true;c.event('session.expired');return denied('SESSION_EXPIRED');}
      if(this._due(c,p)){s.revoked=true;c.event('session.password_change_required');return denied('PASSWORD_CHANGE_REQUIRED');}
      const verified=s.amr.some(x=>x==='otp'||x==='recovery')||
        (p.realm==='admin' && s.amr[0]==='webauthn' && s.amr[1]==='uv' && this.passkeys);
      if((p.mfaRequired||c.state.mfa)&&(!c.state.mfa||!verified))return denied('MFA_REQUIRED');
      if(recentMfa&&(!verified||s.createdAt+300000<=c.now))return denied('REAUTHENTICATION_REQUIRED',403);
      if(activity)s.lastActivityAt=c.now;
      return s;
  }
  async assertSession(realm,id,proof,options={}){
    this.policy(realm);
    return this.store.transact(realm,id,async c=>{
      const p=this.policy(realm,c.account);
      const s=this.validateSessionContext(c,p,proof,options);if(s.denied)return s;
      return{sessionId:s.id,version:s.version,amr:[...s.amr],authTime:Math.floor(s.createdAt/1000),expiresAt:s.expiresAt};
    });
  }
  async logout(realm,id,sid){return this.store.transact(realm,id,async c=>{const s=c.state.sessions.find(x=>x.id===sid);if(s)s.revoked=true;c.event('session.logout');return{revoked:true};});}
  async changePassword(realm,id,proof,input){
    return this.store.transact(realm,id,async c=>{
      const p=this.policy(realm,c.account),grant=proof?.actionAuthorization;
      const authorized=grant?.operation==='account.password' && Number.isSafeInteger(grant.verifiedAt) &&
        grant.verifiedAt<=c.now && c.now-grant.verifiedAt<60000 && /^[a-f0-9]{64}$/.test(grant.binding);
      const session=this.validateSessionContext(c,p,proof,{recentMfa:p.mfaRequired&&!authorized});
      if(session.denied)return session;
      if(typeof input?.currentPassword!=='string'||!await this.hasher.verify(c.account.password_hash,input.currentPassword))return this._fail(c,p,'password.current_failed');
      const problem=this.credentialProblem(input.newPassword,c.account)||passwordProblem(input.newPassword,c.account,p);if(problem)return denied(problem,400);
      for(const old of [...new Set([c.account.password_hash,...c.state.history])].slice(0,p.passwordHistory))if(await this.hasher.verify(old,input.newPassword))return denied('PASSWORD_REUSED',400);
      const hash=await this.hasher.hash(input.newPassword);await this.store.updatePassword(realm,id,hash,c.tx);
      c.state.history=[hash,...c.state.history].slice(0,p.passwordHistory);c.state.passwordChangedAt=c.now;c.state.mustChange=false;
      c.state.version++;c.state.sessions=[];c.state.challenges=[];c.event('password.changed');return{changed:true,sessionsRevoked:true};
    });
  }
  async revokeAll(realm,id,actor,reason=''){return this.store.transact(realm,id,async c=>{c.state.version++;c.state.sessions=[];c.state.challenges=[];c.event('session.revoke_all','success',actor,reason);return{revoked:true};});}
  async unlock(realm,id,actor,reason=''){return this.store.transact(realm,id,async c=>{c.state.failures=0;c.state.manualLock=false;c.state.lockedUntil=null;c.state.inactiveExemptionUntil=c.now+86400000;c.state.version++;c.state.sessions=[];c.state.challenges=[];c.event('account.unlocked','success',actor,reason);return{unlocked:true};});}
}
