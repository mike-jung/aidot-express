import crypto from 'node:crypto';
import {reject} from './policy.js';
const operations={create:'운영 계정 발급',enrollment:'MFA 등록코드 발급',unlock:'계정 잠금 해제',revoke:'계정 전체 세션 회수',password:'내 비밀번호 변경'};
const supported=new Set(Object.keys(operations).map(key=>'account.'+key));
export function actionAllowed(actor,operation) {
  return actor?.realm==='admin' && supported.has(operation) &&
    (actor.role==='admin' || operation==='account.password');
}

/** A database proof is valid for one stage, account, session and MFA factor.
 * BIGINT columns can be returned as strings or bigints by the SQL adapter. */
export function matchesActionProof(row,stage,actor,session,factor,now) {
  if(!row || !['challenge','grant'].includes(stage) || row.stage!==stage ||
    row.realm!==actor.realm || row.account_id!==String(actor.id) ||
    row.session_id!==session.id || row.factor_id!==factor || !actionAllowed(actor,row.operation))return false;
  const unsigned=n=>['bigint','number','string'].includes(typeof n) &&
    /^(0|[1-9]\d*)$/.test(String(n)) && Number.isSafeInteger(Number(n));
  return unsigned(row.session_version) && Number(row.session_version)===session.version &&
    unsigned(row.attempts) && Number(row.attempts)<(stage==='challenge'?5:1) &&
    unsigned(row.expires_at) && Number(row.expires_at)>now && Number(row.expires_at)<=session.expiresAt &&
    Number(row.expires_at)<=now+(stage==='challenge'?120000:60000);
}
export function actionRule(meta,params={},body={}){
  if(meta?.controller!=='IdentitySecurityController'||meta.method?.toUpperCase()!=='POST'||!Object.hasOwn(operations,meta.handler))return null;
  return {realm:'admin',id:'account.'+meta.handler,label:operations[meta.handler],
    target:meta.handler==='password'?'내 계정':String(body?.realm||'admin')+'/'+String(body?.accountId||body?.username||''),
    reason:typeof body?.reason==='string'?body.reason:'',details:[]};
}
export function actionRead(){return false;}
export function routeFor(path){
  const match=typeof path==='string'&&/^\/api\/admin\/security\/(accounts|enrollment|unlock|revoke|password)$/.exec(path);
  if(!match)reject('ACTION_NOT_SUPPORTED',400);
  return {meta:{controller:'IdentitySecurityController',handler:match[1]==='accounts'?'create':match[1],method:'POST'},params:{}};
}
export function canonicalAction(value,depth=0,counter={n:0}){
  if(depth>12||++counter.n>4000)reject('ACTION_BODY_INVALID',400);
  if(value===null||typeof value==='boolean'||typeof value==='string')return value;
  if(typeof value==='number'){if(!Number.isFinite(value))reject('ACTION_BODY_INVALID',400);return value;}
  if(Array.isArray(value))return value.map(v=>canonicalAction(v,depth+1,counter));
  if(value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype){
    const out={};for(const key of Object.keys(value).sort()){
      if(['__proto__','constructor','prototype'].includes(key))reject('ACTION_BODY_INVALID',400);
      out[key]=canonicalAction(value[key],depth+1,counter);
    }return out;
  }reject('ACTION_BODY_INVALID',400);
}
export function actionIntent(path,body,realm){
  if(!body||typeof body!=='object'||Array.isArray(body))reject('ACTION_BODY_INVALID',400);
  const mapped=routeFor(path),rule=actionRule(mapped.meta,mapped.params,body);
  if(!rule||rule.realm!==realm)reject('ACTION_NOT_SUPPORTED',400);
  const json=JSON.stringify(canonicalAction({method:'POST',path,body}));
  if(Buffer.byteLength(json)>65536)reject('ACTION_BODY_TOO_LARGE',413);
  return {rule,json};
}
export function actionDigest(key,intent){return crypto.createHmac('sha256',key).update('aidot-action-v1\0'+intent.json).digest('hex');}
export function actionToken(raw,kind){
  if(typeof raw!=='string'||!new RegExp('^'+kind+'\\.[A-Za-z0-9_-]{43}$').test(raw))reject('ACTION_PROOF_INVALID',403);
  return crypto.createHash('sha256').update(raw).digest('hex');
}
