import {adminLoginProfile} from '../core/loginPolicy.mjs';
import {accountSources,credentialPolicy} from '../config/index.js';
import {ConsoleAccounts} from './console-accounts.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import argon2 from 'argon2';
import sdk from '../vendor/aidot-kms-sdk/src/index.js';
import {SqlIdentityStore} from './state-store.js';
import {IdentitySecurityService} from './identity.js';
import {IdentityError,reject,passwordProblem} from './policy.js';
import {randomPassword} from '../core/bootstrapPassword.cjs';
import {createRefreshToken,signAccessToken,parseRefreshToken,safeEqualHex} from '../core/tokens.js';
import {rotateTokenInTransaction} from '../core/refreshRotation.js';
const OPTIONS={type:argon2.argon2id,memoryCost:19456,timeCost:2,parallelism:1};
let active=null,required=false;
export function identityRuntime(){if(required&&!active)reject('IDENTITY_RUNTIME_UNAVAILABLE',503);return active;}
export function identityEnabled(){return required;}
export function kmsIdentityVault(settings){
  if(!settings?.url||new URL(settings.url).protocol!=='https:'||!settings.kekId||!settings.apiKey||!/^[a-z][a-z0-9-]{2,63}$/.test(settings.domain||''))reject('IDENTITY_KMS_REQUIRED',503);
  const context=aad=>JSON.stringify({workload:settings.domain,context:aad});
  const tls={};for(const key of ['ca','cert','key']){
    const name=settings[key+'File'];if(!name||!path.isAbsolute(name)||!fs.statSync(name).isFile()||fs.statSync(name).size>1048576)reject('IDENTITY_MTLS_REQUIRED',503);
    tls[key]=fs.readFileSync(name);
  }
  const client=new sdk.KmsClient({baseUrl:settings.url,kekId:settings.kekId,apiKey:settings.apiKey,tls,timeoutMs:5000,retries:0,maxResponseBytes:131072});
  return {
    async encrypt(value,aad){try{const r=await client.encrypt(value,{extraAad:context(aad)});if(r.ciphertext?.wrappedDek?.kekId!==settings.kekId)throw Error();return JSON.stringify(r.ciphertext);}catch{reject('MFA_VAULT_UNAVAILABLE',503);}},
    async decrypt(value,aad){try{
      if(typeof value!=='string'||value.length>16384)throw Error();const c=JSON.parse(value);if(c.wrappedDek?.kekId!==settings.kekId)throw Error();
      const r=await client.decrypt(c,{extraAad:context(aad)});try{return r.plaintext.toString('utf8');}finally{r.plaintext.fill(0);}
    }catch{reject('MFA_VAULT_UNAVAILABLE',503);}},
  };
}
/** Called once after schema/SQL loading and before business services can accept requests. */
export async function initializeIdentityRuntime({db,config,sqlRegistry,logger}) {
  active=null;
  required=config.identity?.enabled===true || config.identity?.required===true || config.identity?.explicitOperations===true || !!config.identity?.passkeyOrigin;
  if(required && config.identity?.enabled!==true)reject('REQUIRED_IDENTITY_SECURITY_DISABLED',503);
  if(!required)return null;
  if(!['mariadb','mysql'].includes(config.db.type)||typeof db.currentAdapter==='function'&&db.currentAdapter()!=='mariadb')reject('IDENTITY_REQUIRES_SQL_DATABASE',503);
  const sql=name=>sqlRegistry.getFile('security_identity').get(name);
  const table=r=>{if(!['admin','user'].includes(r))reject('REALM_ADAPTER_REQUIRED',503);return r==='admin'?'admin_users':'users';};
  const vault=kmsIdentityVault(config.identity.kms),directory=new ConsoleAccounts({db,vault});await directory.assertReady();
  const accounts={
    async find(realm,username,tx){return directory.find(realm,username,tx);},
    async get(realm,id,tx){return directory.get(realm,id,tx,{lock:true});},
    async changePassword(realm,id,hash,tx){
      await tx.execute(`UPDATE ${table(realm)} SET password_hash=:hash,token_version=token_version+1${realm==='admin'?',must_change_password=0,password_changed_at=CURRENT_TIMESTAMP':''} WHERE id=:id`,{id,hash});
      await tx.execute(`UPDATE ${realm==='admin'?'admin_refresh_tokens':'refresh_tokens'} SET revoked_at=COALESCE(revoked_at,CURRENT_TIMESTAMP) WHERE user_id=:id`,{id});
    },
  };
  const dummy=argon2.hash(crypto.randomBytes(32).toString('hex'),OPTIONS);
  const hasher={hash:value=>argon2.hash(value,OPTIONS),async verify(hash,value){try{return await argon2.verify(hash,value);}catch{return false;}},async verifyDummy(value){return argon2.verify(await dummy,value);}};
  const store=new SqlIdentityStore({db,accounts,readSql:sql});await store.verifySchema();
  const profiles=Object.fromEntries(['admin','user','superapp'].map(realm=>[realm,{profile:config.identity.profile,...config.identity.policies?.[realm]}]));
  profiles.admin=adminLoginProfile(profiles.admin,process.env);
  const core=new IdentitySecurityService({store,hasher,vault,policies:profiles,sourceAllowed:accountSources.allows,credentialProblem:credentialPolicy.problem,
    async issue({account,session,realm,tx}){
      const rt=createRefreshToken();await tx.execute(sqlRegistry.getFile(realm==='admin'?'admin_auth':'auth').get('insertRefreshToken'),{
        user_id:account.id,token_hash:rt.tokenHash,token_version:Number(account.token_version||0),family_id:session.id,user_agent:null,ip_address:null,
        expires_at:new Date(Math.min(rt.expiresAt.getTime(),session.expiresAt)),
      });
      return{accessToken:signAccessToken(account,{realm,session}),refreshToken:rt.token,accessExpiresIn:config.auth.accessTokenTtl,
        consoleMode:config.identity.adminConsole,user:{consoleMode:config.identity.adminConsole,id:account.id,name:account.name,username:account.username,email:account.email,role:account.role,mustChangePassword:false,
          ...(realm==='admin' && session.amr.includes('recovery') ? {canReplaceAuthenticator:true} : {})}};
    }});
  if(config.identity.passkeyOrigin) {
    if(!config.identity.required)reject('PASSKEY_REQUIRES_MANDATORY_IDENTITY',503);
    const {AdminPasskeys}=await import('./passkeys.js');
    core.passkeys=new AdminPasskeys({core,db,origin:config.identity.passkeyOrigin,webauthn:await import('@simplewebauthn/server')});
    await core.passkeys.assertReady();
  }
  active={core,store,hasher,directory,
    async run(fn){try{return await fn(core);}catch(e){if(e instanceof IdentityError)throw e;logger?.warn?.('[identity] Operation unavailable');reject('AUTHENTICATION_UNAVAILABLE',503);}},
    checkPassword(realm,value,account){credentialPolicy.check(value,account);const problem=passwordProblem(value,account,core.policy(realm));if(problem)reject(problem,400);},
    async provisionPublisher(input,tx,actor){
      const size=Math.max(24,credentialPolicy.length(),core.policy('user').minPasswordLength);
      const temporaryPassword=credentialPolicy.generate(()=>randomPassword(size,input.username),input);
      this.checkPassword('user',temporaryPassword,input);
      const password_hash=await hasher.hash(temporaryPassword),enrollmentTicket=crypto.randomBytes(32).toString('base64url');
      const inserted=await directory.create('user',{name:[...input.name].slice(0,50).join(''),username:input.username,email:input.email,password_hash,role:'miniapp_vendor'},tx);
      const id=String(inserted.insertId),state=await store.provision('user',{id,password_hash},tx,{mustChange:true});
      state.enrollment={hash:crypto.createHash('sha256').update(enrollmentTicket).digest('hex'),expiresAt:state.createdAt+600000};
      await tx.execute(sql('saveState'),{realm:'user',account_id:id,state:JSON.stringify(state),now:state.createdAt});
      await tx.execute(sql('event'),{event_id:crypto.randomUUID(),realm:'user',account_id:id,event_type:'publisher.account_issued',outcome:'success',actor,reason:'approved provider invitation',now:state.createdAt});
      return{userId:id,username:input.username,temporaryPassword,enrollmentTicket,enrollmentExpiresIn:600};
    },
    async rotate(realm,rawToken,meta={}){
      return this.run(async()=>{
        const parsed=parseRefreshToken(rawToken);if(!parsed)reject('INVALID_REFRESH_TOKEN');
        const file=sqlRegistry.getFile(realm==='admin'?'admin_auth':'auth');
        const previous=(await db.execute(file.get('findRefreshToken'),{token_hash:parsed.hash})).rows?.[0];
        if(!previous||!safeEqualHex(previous.token_hash,parsed.hash))reject('INVALID_REFRESH_TOKEN');
        return store.transact(realm,String(previous.user_id),async c=>{
          const session=core.validateSessionContext(c,core.policy(realm,c.account),{sid:previous.family_id},{refreshVersion:previous.token_version});
          if(session.denied)return session;
          const expiresAt=new Date(previous.expires_at).getTime();
          if(previous.revoked_at||!Number.isFinite(expiresAt)||expiresAt<=c.now){
            session.revoked=true;await c.tx.execute(file.get('revokeTokenFamily'),{family_id:previous.family_id});c.event('session.refresh_reused','denied');
            return{denied:{code:'INVALID_REFRESH_TOKEN'}};
          }
          const pair=await rotateTokenInTransaction(c.tx,file,previous,c.account,meta,realm,session);
          if(!pair){session.revoked=true;c.event('session.refresh_reused','denied');return{denied:{code:'INVALID_REFRESH_TOKEN'}};}
          return{...pair,consoleMode:config.identity.adminConsole,user:{...pair.user,consoleMode:config.identity.adminConsole,
            ...(realm==='admin' && session.amr.includes('recovery') && c.now-session.createdAt<300000 ? {canReplaceAuthenticator:true} : {})}};
        });
      });
    },
  };
  return active;
}
