import {createHash,randomBytes} from 'node:crypto';
import {isIP} from 'node:net';
import {reject} from './policy.js';
import {isLocalBootstrapHash} from '../core/bootstrapPassword.cjs';

const hash=value=>createHash('sha256').update(value).digest('hex');
const random=()=>randomBytes(32).toString('base64url');
const ttl=120000;
const denied=()=>({denied:{code:'PASSKEY_NOT_VERIFIED',status:401}});
const rows=async(tx,sql,args={})=>(await tx.execute(sql,args)).rows;
const isToken=s=>typeof s==='string' && /^[A-Za-z0-9_-]{43}$/.test(s);

export function passkeyOrigin(value) {
  let url;
  try {url=new URL(value);} catch {reject('INVALID_PASSKEY_ORIGIN',503);}
  if(url.protocol!=='https:' || ![url.origin,url.origin+'/'].includes(value) ||
    !url.hostname.includes('.') || isIP(url.hostname) || url.hostname.length>253 ||
    !url.hostname.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))
    reject('INVALID_PASSKEY_ORIGIN',503);
  return {origin:url.origin,rpID:url.hostname};
}

function validResponse(value) {
  return value?.type==='public-key' && typeof value.id==='string' &&
    /^[A-Za-z0-9_-]{1,1364}$/.test(value.id) && value.rawId===value.id &&
    value.response && typeof value.response==='object' &&
    Buffer.byteLength(JSON.stringify(value))<=65536;
}

/** The account store serializes changes across app nodes. Only a credential's
 * public key is stored. A fresh, browser-bound challenge is consumed before
 * verifying the assertion, even when verification subsequently fails. */
export class AdminPasskeys {
  constructor({core,db,origin,webauthn}) {
    Object.assign(this,{core,db,webauthn},passkeyOrigin(origin));
  }
  async assertReady() {
    try {
      await this.db.execute('SELECT credential_hash,credential_id,account_id,user_handle,rp_id,factor_id,public_key,sign_count,device_type,backed_up,created_ms,last_used_ms FROM aidot_sec_passkeys LIMIT 0',{});
      await this.db.execute('SELECT token_hash,purpose,challenge,origin,expires_ms,account_id,session_id,session_version,factor_id,user_handle FROM aidot_sec_passkey_challenges LIMIT 0',{});
    } catch {reject('PASSKEY_SCHEMA_REQUIRED',503);}
  }
  async save(tx,now,purpose,options,actor={}) {
    const token=random();
    await tx.execute('DELETE FROM aidot_sec_passkey_challenges WHERE expires_ms<=:now ORDER BY expires_ms LIMIT 64',{now});
    await tx.execute(
      'INSERT INTO aidot_sec_passkey_challenges(token_hash,purpose,challenge,origin,expires_ms,account_id,session_id,session_version,factor_id,user_handle) VALUES(:hash,:purpose,:challenge,:origin,:expires,:id,:sid,:version,:factor,:handle)',
      {hash:hash(token),purpose,challenge:options.challenge,origin:this.origin,expires:now+ttl,
        id:null,sid:null,version:null,factor:null,handle:null,...actor});
    return {token,options};
  }
  async take(token,purpose) {
    if(!isToken(token))reject('PASSKEY_CHALLENGE_EXPIRED');
    const pending=await this.db.transaction(async tx=>{
      const args={hash:hash(token),purpose,origin:this.origin};
      const [row]=await rows(tx,'SELECT * FROM aidot_sec_passkey_challenges WHERE token_hash=:hash AND purpose=:purpose AND origin=:origin FOR UPDATE',args);
      if(!row)return null;
      const result=await tx.execute('DELETE FROM aidot_sec_passkey_challenges WHERE token_hash=:hash',{hash:args.hash});
      const now=await this.core.store.time(tx);
      return Number(result.rowsAffected)===1 && Number(row.expires_ms)>now && Number(row.expires_ms)<=now+ttl ? row : null;
    });
    if(!pending)reject('PASSKEY_CHALLENGE_EXPIRED');
    return pending;
  }
  async manage(user,fn) {
    if(user?.realm!=='admin'||user.role!=='admin')reject('PASSKEY_FORBIDDEN',403);
    return this.core.actionContext('admin',String(user.id),user,async(c,session)=>{
      if(c.account.role!=='admin'||isLocalBootstrapHash(c.account.password_hash))return denied();
      const account={id:String(c.account.id),rp:this.rpID,factor:c.state.mfa.id};
      return fn(c,session,account);
    });
  }
  async list(user) {
    return this.manage(user,async(c,session,account)=>{
      const items=await rows(c.tx,'SELECT credential_hash,created_ms,last_used_ms FROM aidot_sec_passkeys WHERE account_id=:id AND rp_id=:rp AND factor_id=:factor ORDER BY created_ms',account);
      return items.map(item=>({id:item.credential_hash,createdAt:Number(item.created_ms),lastUsedAt:Number(item.last_used_ms)||null}));
    });
  }
  async registrationOptions(user,otp) {
    return this.manage(user,async(c,session,account)=>{
      const keys=await rows(c.tx,'SELECT credential_id,user_handle FROM aidot_sec_passkeys WHERE account_id=:id AND rp_id=:rp AND factor_id=:factor',account);
      if(keys.length>=8)reject('PASSKEY_LIMIT',409);
      const verified=await this.core.actionOtp(c,'admin',otp);
      if(verified!==true)return verified;
      const handle=keys[0]?.user_handle||random();
      const options=await this.webauthn.generateRegistrationOptions({
        rpName:'Aidot Express',rpID:this.rpID,userID:new Uint8Array(Buffer.from(handle,'base64url')),
        userName:c.account.username,timeout:ttl,attestationType:'none',
        excludeCredentials:keys.map(row=>({id:row.credential_id})),
        authenticatorSelection:{residentKey:'required',requireResidentKey:true,userVerification:'required'},
      });
      c.event('passkey.registration_started');
      return this.save(c.tx,c.now,'register',options,{id:account.id,sid:session.id,version:session.version,factor:account.factor,handle});
    });
  }
  async register(user,token,response) {
    const p=await this.take(token,'register');
    return this.manage(user,async(c,session,account)=>{
      if(p.account_id!==account.id || p.factor_id!==account.factor || p.session_id!==session.id ||
        Number(p.session_version)!==session.version || Number(p.expires_ms)<=c.now || !validResponse(response))return denied();
      const keys=await rows(c.tx,'SELECT user_handle FROM aidot_sec_passkeys WHERE account_id=:id AND rp_id=:rp AND factor_id=:factor',account);
      if(keys.length>=8 || keys.some(k=>k.user_handle!==p.user_handle))reject('PASSKEY_REGISTRATION_RESTART',409);
      let result;
      try {
        result=await this.webauthn.verifyRegistrationResponse({response,expectedChallenge:p.challenge,
          expectedOrigin:this.origin,expectedRPID:this.rpID,requireUserPresence:true,requireUserVerification:true});
      } catch {c.event('passkey.registration_failed','denied');return denied();}
      const info=result.registrationInfo, key=info?.credential;
      if(!result.verified || !info?.userVerified || key?.id!==response.id)return denied();
      await c.tx.execute(
        'INSERT INTO aidot_sec_passkeys(credential_hash,credential_id,account_id,user_handle,rp_id,factor_id,public_key,sign_count,device_type,backed_up,created_ms) VALUES(:hash,:credential,:id,:handle,:rp,:factor,:publicKey,:counter,:device,:backup,:now)',
        {...account,hash:hash(key.id),credential:key.id,handle:p.user_handle,publicKey:Buffer.from(key.publicKey).toString('base64url'),
          counter:key.counter,device:info.credentialDeviceType,backup:info.credentialBackedUp?1:0,now:c.now});
      c.event('passkey.registered');
      return {registered:true};
    });
  }
  async remove(user,id,otp) {
    if(typeof id!=='string'||!/^[0-9a-f]{64}$/.test(id))reject('INVALID_PASSKEY_REFERENCE',400);
    return this.manage(user,async(c,session,account)=>{
      const verified=await this.core.actionOtp(c,'admin',otp);
      if(verified!==true)return verified;
      const removed=await c.tx.execute('DELETE FROM aidot_sec_passkeys WHERE credential_hash=:hash AND account_id=:id AND factor_id=:factor AND rp_id=:rp',{...account,hash:id});
      if(Number(removed.rowsAffected)!==1)return {denied:{code:'PASSKEY_NOT_FOUND',status:404}};
      c.state.version++;c.state.sessions=[];c.state.challenges=[];
      c.event('passkey.removed');
      return {sessionsRevoked:true};
    });
  }
  async loginOptions() {
    const options=await this.webauthn.generateAuthenticationOptions({rpID:this.rpID,userVerification:'required',timeout:ttl});
    return this.save(this.db,await this.core.store.time(this.db),'login',options);
  }
  async login(token,response) {
    const p=await this.take(token,'login');
    if(!validResponse(response)||!isToken(response.response.userHandle))reject('PASSKEY_NOT_VERIFIED');
    const args={hash:hash(response.id),rp:this.rpID};
    const [owner]=await rows(this.db,'SELECT account_id FROM aidot_sec_passkeys WHERE credential_hash=:hash AND rp_id=:rp',args);
    if(!owner)reject('PASSKEY_NOT_VERIFIED');
    return this.core.store.transact('admin',owner.account_id,async c=>{
      const policy=this.core.policy('admin',c.account);
      if(c.account.role!=='admin'||!c.state.mfa||!this.core._ready(c,policy)||this.core._due(c,policy)||
        isLocalBootstrapHash(c.account.password_hash)||Number(p.expires_ms)<=c.now)return denied();
      const [key]=await rows(c.tx,'SELECT * FROM aidot_sec_passkeys WHERE credential_hash=:hash AND rp_id=:rp AND account_id=:id FOR UPDATE',{...args,id:String(c.account.id)});
      if(!key||key.factor_id!==c.state.mfa.id||key.credential_id!==response.id||key.user_handle!==response.response.userHandle)return denied();
      let result;
      try {
        result=await this.webauthn.verifyAuthenticationResponse({response,expectedChallenge:p.challenge,expectedOrigin:this.origin,
          expectedRPID:this.rpID,requireUserVerification:true,credential:{id:key.credential_id,counter:Number(key.sign_count),
            publicKey:new Uint8Array(Buffer.from(key.public_key,'base64url'))}});
      } catch {c.event('passkey.login_failed','denied');return denied();}
      const info=result.authenticationInfo;
      if(!result.verified||!info?.userVerified||info.credentialID!==key.credential_id||info.credentialDeviceType!==key.device_type)
        return denied();
      await c.tx.execute('UPDATE aidot_sec_passkeys SET sign_count=:counter,backed_up=:backup,last_used_ms=:now WHERE credential_hash=:hash',
        {counter:info.newCounter,backup:info.credentialBackedUp?1:0,now:c.now,hash:args.hash});
      c.event('passkey.verified');
      return this.core._finish(c,policy,['webauthn','uv']);
    });
  }
}
