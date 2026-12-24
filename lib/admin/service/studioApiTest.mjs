// The AI can propose an example. Only a managed controller on THIS listener may receive it.
import http from 'node:http';
import https from 'node:https';
import {isIP} from 'node:net';
import {X509Certificate} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {digest,fail,conflict} from './studioCrudSchema.mjs';
import {aiAssistantEnabled,isFeatureEnabled} from '../../../src/core/featureSwitches.mjs';
import {paginationShape} from './studioPagination.mjs';

const secret=/(?:^publicUrl$|^shareId$|auth(?:orization)?|password|passwd|cookie|token|secret|credential|private_?key|api_?key|session|salt|hash|otp|passkey|주민번호|비밀번호|환자번호)/i;
function verify(ctx,spec) {
  const req=ctx.req;
  if(!aiAssistantEnabled()||req?.user?.role!=='admin'||req.user.realm!=='admin'||req.user.viaTicket||req.viaTicket||
    (spec.eai&&!isFeatureEnabled('mciGenerator')))fail('이 계정에서 API 시험을 진행할 수 없습니다.',403);
  ctx.signal?.throwIfAborted();
}
function routeIdentity(spec) {
  const {method,path,basePath,eai,table}=spec;
  const paged=!eai&&spec.pagination===true&&method==='GET'&&path===basePath+'/paged';
  if(!!spec.pageQuery!==paged)fail('페이지 요청 조건을 확인합니다.');
  if(paged){
    const {rules}=paginationShape(spec);
    const q=spec.pageQuery;
    if(Object.getPrototypeOf(q)!==Object.prototype||!Object.hasOwn(q,'page')||!Object.hasOwn(q,'perPage')||
      Object.entries(q).some(([key,value])=>{
        if(!Object.hasOwn(rules,key))return true;
        const rule=rules[key];
        return rule.type==='integer'?!Number.isSafeInteger(value)||value<rule.minimum||value>rule.maximum:
          typeof value!=='string'||!value||value.length>rule.maxLength;
      }))fail('페이지 요청 조건을 확인합니다.');
  }
  if(!/^\/api\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(path)||/^\/api\/(?:admin|auth|internal|control|metrics|health)(?:\/|$)/i.test(path)||
      !['GET','POST'].includes(method)||!basePath||
      (eai?(method!=='POST'||path!==basePath):
        (basePath!=='/api/'+table||!(path===basePath||paged||method==='GET'&&path.startsWith(basePath+'/')&&/^[1-9]\d{0,14}$/.test(path.slice(basePath.length+1))))))
    fail('이 대화에서 만든 API의 주소와 요청 방식을 확인합니다.');
  const registered=listRegisteredControllers().find(c=>c.basePath===basePath);
  const route=registered?.routes.find(r=>r.method.toUpperCase()===method&&r.path===(path===basePath?'/':paged?'/paged':'/:id')&&!r.sse);
  if(!route||route.handler!==(eai?'call':method==='POST'?'create':path===basePath?'list':paged?'listPaged':'get')||
      registered.name!==spec.controllerName||!!(route.guard?.type==='auth')!==(spec.access==='auth'))
    conflict('등록된 API와 승인한 주소 또는 로그인 설정이 다릅니다. 등록 목록을 확인합니다.');
  const bytes=readFileSync(registered.file);
  if(spec.controllerDigest!==digest(bytes.toString('utf8')))conflict('저장한 컨트롤러가 변경되어 시험을 중지했습니다.');
  return digest([registered.file,registered.name,route,spec.controllerDigest]);
}
export function checkedBody(body,fields) {
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.getPrototypeOf(body)!==Object.prototype||
     Object.keys(body).some(k=>!fields.some(f=>k===f.name)||secret.test(k)))fail('이 API에 등록한 항목만 사용합니다.');
  const clean={};
  for(const f of fields) {
    const v=Object.hasOwn(body,f.name)?body[f.name]:undefined;
    if(v===undefined||v===null||v===''){
      if(f.required)fail(f.name+' 값을 입력합니다. 예를 들어 “간식 이름은 우유, 가격은 1500으로 등록해 줘”라고 요청합니다.');
      continue;
    }
    if(f.type==='int'){
      if(!['string','number'].includes(typeof v)||!/^[-]?\d{1,10}$/.test(v)||Number(v)<-2147483648||Number(v)>2147483647)fail(f.name+' 값은 정수를 입력합니다.');
      clean[f.name]=Number(v);
    }else{
      if(typeof v!=='string'||v.length>Math.min(2000,f.length??2000)||/[\0\r\n]/.test(v))fail(f.name+' 값을 확인합니다.');
      clean[f.name]=v;
    }
  }
  if(!Object.keys(clean).length)fail('시험 등록할 데이터를 지정합니다.');
  return clean;
}
export function displayBody(data) {
  let truncated=false,budget=10000;
  const visit=(x,level=0)=>{
    if(budget<=0||level>8){truncated=true;return '…';}
    if(x&&typeof x==='object'){
      const obj=Array.isArray(x)?[]:{};
      const entries=Object.entries(x);
      if(entries.length>50)truncated=true;
      for(const [key,v] of entries.slice(0,50)){
        if(budget<=0||key.length>120){truncated=true;break;}
        if(['__proto__','constructor','prototype'].includes(key))continue;
        budget-=key.length+8;
        obj[key]=secret.test(key)?'[보호]':visit(v,level+1);
      }
      return obj;
    }
    if(typeof x==='string'){
      if(/(?:\/files\/public\/|\/note-files\/public\/|bearer\s|-----BEGIN |[A-Za-z]:[\\/]|eyJ\w+\.\w+\.|(?:token|password|secret)\s*[=:])/i.test(x))return '[보호]';
      const n=Math.min(750,budget);
      if(x.length>n)truncated=true;
      budget-=Math.min(x.length,n);return x.slice(0,n);
    }
    return x;
  };
  const body=visit(data);
  return {body,truncated};
}
export function inspectApiTest(spec,ctx) {
  verify(ctx,spec);
  const {method,path,basePath,eai,fields}=spec;
  const identity=routeIdentity(spec);
  const requestExample=method==='GET'?undefined:eai?spec.example:checkedBody(spec.body,fields);
  if(method==='POST'&&(!requestExample||JSON.stringify(requestExample).length>8192||Object.keys(requestExample).some(k=>secret.test(k))))
    fail('시험 요청에 사용할 수 없는 항목입니다. API 테스트 메뉴에서 확인합니다.');
  const warnings=eai?['설정된 외부 서버에 예시 전문이 한 번 전송됩니다. 시험 서버인지 확인합니다.']:
    method==='POST'?['승인하면 업무 DB에 시험 데이터 한 건을 등록합니다.']:[];
  const routes=[{method,path:spec.pageQuery?path+'?'+new URLSearchParams(spec.pageQuery):path}];
  return {basePath,routes,requestExample,warnings,operations:[method+' '+path+' 시험 요청'],fingerprint:digest({identity,routes,requestExample})};
}
// Never use Host, X-Forwarded-*, a URL from a model, a proxy or a redirect.
// Pin the leaf of the existing TLS connection before delivering the user's bearer token.
export function requestHere(req,method,path,body,signal,{multipart,binary,stream,pageQuery,imageList}={}) {
  if(!/^\/api\/[a-z0-9_-]+(?:\/[\w.-]+)*\/?(?:\?profile=(?:image|file))?$/i.test(path)||path.includes('..'))fail('API 경로를 확인합니다.');
  const socket=req.socket;
  if(pageQuery){
    if(method!=='GET'||!/^\/api\/[a-z][a-z0-9_]*\/paged$/.test(path))fail('페이지 조회 주소를 확인합니다.');
    path+='?'+new URLSearchParams(pageQuery);
  }
  if(!socket||!isIP(socket.localAddress)||!socket.localPort||!/^Bearer [^\s]+$/i.test(req.headers?.authorization||''))
    fail('로그인 상태와 현재 서버의 연결을 확인합니다.',401);
  const tls=Boolean(socket.encrypted);
  const host=socket.localAddress;
  if(!tls&&!['::1','127.0.0.1','::ffff:127.0.0.1'].includes(host))fail('HTTPS 또는 이 PC의 로컬 주소로 접속합니다.');
  const options={host,port:socket.localPort,path,method,agent:false,signal,headers:{authorization:req.headers.authorization,Accept:'application/json'}};
  if(tls){
    const raw=socket.getCertificate()?.raw;
    if(!raw)fail('이 서버의 TLS 인증서를 확인합니다.');
    Object.assign(options,{ca:new X509Certificate(raw).toString(),allowPartialTrustChain:true,rejectUnauthorized:true,
      checkServerIdentity:(_,cert)=>cert.raw?.equals(raw)?undefined:Error('Server changed')});
  }
  if(binary)options.headers.Accept='image/png,image/jpeg,image/webp,application/octet-stream';
  if(stream)options.headers.Accept='text/event-stream';
  const payload=multipart?.data??(body?Buffer.from(JSON.stringify(body)):undefined);
  if(payload)Object.assign(options.headers,{'Content-Type':multipart?.type||'application/json','Content-Length':payload.length});
  return new Promise((resolve,reject)=>{
    const start=performance.now();
    const call=(tls?https:http).request(options,res=>{
      let bytes=0;const chunks=[];
      res.on('error',reject);
      res.on('data',chunk=>{
        if((bytes+=chunk.length)>(binary?5242880:stream?16384:1048576)){res.destroy(Error('Response limit'));return;}
        chunks.push(chunk);
        if(stream&&res.statusCode===200&&/^text\/event-stream\b/i.test(res.headers['content-type']||'')){
          const frames=Buffer.concat(chunks).toString('utf8').split(/\r?\n\r?\n/);
          frames.pop();
          if(frames.some(frame=>/^event: *connected\r?$/m.test(frame)&&/^data:/m.test(frame))){
            resolve({method,path,statusCode:200,elapsedMs:Math.round(performance.now()-start),body:{event:'connected',contentType:'text/event-stream'}});
            res.destroy();
          }
        }
      });
      res.on('end',()=>{
        const result={method,path,statusCode:res.statusCode,elapsedMs:Math.round(performance.now()-start)};
        if(res.statusCode<200||res.statusCode>=300)return resolve({...result,body:{message:'응답 상태와 서버 실행 기록을 확인합니다.'}});
        try{
          if(stream)return reject(Error('SSE expected'));
          if(binary)return resolve({...result,bytes:Buffer.concat(chunks)});
          const json=JSON.parse(Buffer.concat(chunks).toString('utf8'));
          // The display budget may omit rows. Count the server's bounded list
          // before projecting it, without exposing any extra file metadata.
          if(imageList&&Array.isArray(json.data)){
            result.fileCount=json.data.length;
            // Return only public state, never the share URL or its opaque id.
            json.data=json.data.map(file=>({fileName:file.fileName,size:file.size,uploadedAt:file.uploadedAt,
              url:file.url, published:typeof file.publicUrl==='string'}));
          }
          if(path.includes('/files/')&&json.data&&!Array.isArray(json.data)&&Object.hasOwn(json.data,'publicUrl')){
            json.data.published=typeof json.data.publicUrl==='string';
            delete json.data.publicUrl;
          }
          resolve({...result,...displayBody(json)});
        }catch{reject(Error('JSON expected'));}
      });
    });
    call.on('error',reject);call.end(payload);
  });
}
export async function runApiTest(spec,ctx) {
  await ctx.progress?.('api_test','현재 서버에 요청을 한 번 보내고 HTTP 응답을 확인합니다.');
  const now=inspectApiTest(spec,ctx);
  if(now.fingerprint!==ctx.expected?.fingerprint)conflict('API가 변경됐습니다. 다시 확인합니다.');
  const signal=AbortSignal.any([ctx.signal,AbortSignal.timeout(20000)]);
  try{
    const apiResult=await requestHere(ctx.req,spec.method,spec.path,now.requestExample,signal,{pageQuery:spec.pageQuery});
    return {...now,warnings:[],apiResult};
  }catch(e){
    if(e.studio)throw e;
    fail('시험 응답을 확인하지 못했습니다. 이미 처리됐을 수 있으므로 재전송 전에 실행 기록과 DB를 확인합니다.',502);
  }
}
