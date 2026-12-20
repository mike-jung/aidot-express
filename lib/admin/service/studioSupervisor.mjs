// Only the supervisor owns drafts. The model and the browser may propose but never authorize tools.
import {requiresEnterprise,notice} from './studioEdition.mjs';
import {standbyInspection} from '../../../src/core/studioReadIntent.mjs';
import {readFileSync} from 'node:fs';
import {listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {randomUUID} from 'node:crypto';
import db from '../../../src/database/appDb.js';
import {askPlanner, classify, crudSpec, explicitAccess, fieldFor, reject, apiTestSpec, screenDesignerSpec, tableName} from './studioPlanner.mjs';
import {normalizeCrud,tableInfo,digest} from './studioCrudSchema.mjs';
import {assertEnabled} from './studioChat.mjs';

import {isTransfer} from './studioTransfer.mjs';
import {isScreenEdit} from './studioScreenEdit.mjs';
import {isSourceEdit} from './studioSourceEdit.mjs';
import {transferTestKind,transferTable} from './studioTransferTest.mjs';

import {changes,licensedStudio,granting,ownerOf,studioCapabilities,studioTools,studioFlags} from './studioAccess.mjs';
export {licensedStudio,studioCapabilities,studioTools,studioFlags} from './studioAccess.mjs';
import {parseFieldQuestion} from './studioFieldQuestion.mjs';
import {catalog,resolveAction,executeAction,inspectAction,commitAction,recordAction} from './studioActionRegistry.mjs';
export {catalog as studioActions};

const limit=128,ttl=15*60*1000;
const plans=new Map();
const toolError = msg=>reject(msg,409);
function clean(){
  for(const [id,p] of plans)if(p.until<Date.now()&&!p.active)plans.delete(id);
}
function authorize(req,kinds){
  assertEnabled();
  const allowed=studioTools(req);
  if(!kinds.every(k=>allowed.includes(k)))reject('이 계정 또는 설치본에서는 요청한 도구를 사용할 수 없습니다.',403);
}
const getTools=spec=>spec?.actions?.length?['db','controller']:['db'];
const fresh=()=>({id:randomUUID(),version:0});
function expose(p){
  const {id,version,title,message,status,source,tools}=p;
  const a=p.result||p.expected||{};
  const {table,fields,access}=p.spec||{};
  const {schema,basePath,operations,files,routes,warnings,requestExample,rows}=a;
  const verification=Number.isSafeInteger(a.verification?.rows)?{rows:a.verification.rows}:undefined;
  return {id,version,status,title,message,source,tools,table,fields,access,schema,basePath,operations,
    ...(p.action?{action:p.action,link:a.link,...(a.workflow?{workflow:a.workflow}:{})}:{}),
    files:files?.map(x=>({path:x.path,change:x.change})),routes:routes?.map(x=>({method:x.method,path:x.path})),
    warnings,requestExample,rows,verification,apiResult:a.apiResult,screen:a.screen,
    diffs:a.diffs?.map(({path,before,after,startLine})=>({path,before,after,startLine}))};
}
function store(prev,props,req){
  clean();
  if(prev&&(plans.get(prev.id)!==prev || prev.active || prev.version!==req.body.taskVersion))toolError('최신 계획을 다시 확인합니다.');
  if(!prev&&plans.size>=limit)reject('진행 중인 작업이 많습니다. 잠시 후 다시 시도합니다.',429);
  const {id,version}=prev||fresh();
  const size=props.expected?.blob?.bytes.length||0;
  if(size&&[...plans.values()].reduce((n,p)=>n+(p===prev?0:p.expected?.blob?.bytes.length||0),size)>20*1024*1024)
    reject('검토 중인 이미지가 많습니다. 기존 요청을 적용하거나 취소합니다.',429);
  const lastScreen=props.result?.screen||prev?.lastScreen;
  const p={...props,lastScreen,id,version:version+1,until:Date.now()+ttl,owner:ownerOf(req)};
  plans.set(id,p);
  return expose(p);
}
const validateTable=table=>normalizeCrud({table,fields:[fieldFor('name')],actions:[]});
function validTable(name){
  try{validateTable(name);return true;}catch{return false;}
}
const progress=(ctx,stage,message)=>ctx.progress(stage,message);
async function readDatabase(op,table,ctx){
  authorize(ctx.req,['db']);
  if (op==='list'){
    await tableInfo('studio_probe'); // verify the business pool before listing metadata
    const sqlite=db.currentAdapter()==='sqlite';
    if(db.isDbUnavailable()||!['mariadb','sqlite'].includes(db.currentAdapter()))reject('업무 DB 연결을 확인합니다.',503);
    const {rows}=await db.execute(sqlite?
      "SELECT name AS tbl FROM sqlite_master WHERE type='table' ORDER BY name LIMIT 250":
      "SELECT TABLE_NAME AS tbl FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME LIMIT 250");
    return {rows:rows.filter(a=>validTable(a.tbl)).map(a=>({table:a.tbl})).slice(0,100)};
  }
  validateTable(table);
  const data=await tableInfo(table);
  if(!data.exists)return {exists:false,schema:data.schema};
  const {rows}=await db.execute('SELECT COUNT(*) AS total FROM '+data.target);
  const count=Number(rows[0]?.total);
  if(!Number.isSafeInteger(count)||count<0)reject('정확한 건수를 표시할 수 없습니다.');
  const summary=data.columns.filter(c=>!/password|token|secret|credential|private|key|salt|session|passwd/i.test(c.name))
    .map(c=>({name:c.name,type:c.type+(c.type==='varchar'?'('+c.length+')':''),required:c.required||c.pk?'필수':'선택'}));
  return {schema:data.schema,exists:true,rows:op==='count'?undefined:summary,verification:{rows:count}};
}
function eaiRevision(prev,text,calls){
  const edits=calls.find(x=>x.name==='eai_controller')?.args||{};
  const route=text.match(/\/api\/[^\s가-힣]+/i)?.[0].replace(/[.!。]$/,'');
  if(route&&!/^\/api\/[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(route))
    reject('주소에는 영문, 숫자, 하이픈, 밑줄과 / 구분자만 사용합니다.');
  const name=text.match(/\b([A-Z][A-Za-z0-9]{1,58}Controller)\b/)?.[1];
  const spec={...prev,access:explicitAccess(text,prev.access)};
  if(route)spec.basePath=route;
  if(name)spec.controllerName=name;
  // An inferred value can be proposed only when the user asks for a change.
  if(!route&&/(경로|주소|path)/i.test(text)&&typeof edits.basePath==='string')spec.basePath=edits.basePath;
  if(!name&&/(클래스|이름|class name)/i.test(text)&&typeof edits.controllerName==='string')spec.controllerName=edits.controllerName;
  return spec;
}
let committing=false;
async function commit(p,version,ctx,load){
  if(!p)toolError('적용할 계획이 없습니다. 먼저 원하는 작업을 입력합니다.');
  authorize(ctx.req,p.tools);
  if(p.active)toolError('이미 적용 중인 작업입니다.');
  if(p.status==='done'&&p.appliedVersion===version)return expose(p);
  if(p.version!==version||p.status!=='ready')toolError('현재 계획과 버전이 다릅니다. 최신 계획에서 적용합니다.');
  if(committing)toolError('다른 변경을 처리 중입니다. 잠시 후 다시 시도합니다.');
  ctx.signal.throwIfAborted();
  p.active=committing=true;
  try{
    await progress(ctx,'review','작업 계획과 현재 상태를 다시 확인합니다.');
    if(p.kind==='console'){
      const result=await commitAction(p.action,ctx,p.expected);
      p.result=result;p.expected=undefined;
      p.message=result.message;p.status='done';p.appliedVersion=p.version;p.version++;p.until=Date.now()+ttl;
      return expose(p);
    }
    const tools=await load(p.kind);
    authorize(ctx.req,p.tools);
    ctx.signal.throwIfAborted();
    if(Object.hasOwn(changes,p.kind)){
      const [,apply,label]=changes[p.kind];
      if(p.kind==='transfer_test'){
        const current=await managedTarget(p.spec.table,ctx,load);
        if(current.controllerDigest!==p.spec.controllerDigest)toolError('전송 API가 변경되었습니다. 다시 확인합니다.');
      }
      p.result=await tools[apply](structuredClone(p.spec),{...ctx,expected:p.expected});
      p.spec=p.result.spec??p.spec;
      p.lastScreen=p.result.screen||p.lastScreen;
      p.expected=undefined;
      p.title=label+' 완료';
      p.message=p.result.message||({deploy:'배포한 서버에서 소스와 등록 결과를 확인합니다.',local_pc:'로컬 PC에서 처리한 결과를 확인합니다.',enterprise_ops:'운영 설정을 확인합니다.',remote_pc:'대상 서버의 결과를 확인합니다.',transfer:'등록한 API와 적용된 설정을 확인합니다.',
        source_edit:'변경한 파일과 검사 결과를 확인합니다.',screen_edit:'편집한 화면을 저장했습니다. 미리보기에서 확인합니다.',
        transfer_test:'서버에 저장한 파일과 원본이 일치합니다.'})[p.kind];
      p.status='done';p.appliedVersion=p.version;p.version++;p.until=Date.now()+ttl;
      return expose(p);
    }
    if(p.kind==='api_test'||p.kind==='screen_designer'){
      const isTest=p.kind==='api_test';
      if(!p.spec.eai){
        const current=await managedTarget(p.spec.table,ctx,load);
        if(current.controllerDigest!==p.spec.controllerDigest)toolError('컨트롤러가 변경되었습니다. 다시 요청합니다.');
      }
      authorize(ctx.req,p.tools);
      const run=isTest?tools.runApiTest:tools.applyDesigner;
      p.result=await run(structuredClone(p.spec),{...ctx,expected:p.expected});
      p.lastScreen=p.result.screen||p.lastScreen;
      const code=p.result.apiResult?.statusCode;
      p.title=isTest?'API 시험 결과 · HTTP '+code:'화면 디자이너에 저장했습니다.';
      p.message=isTest?(code>=200&&code<300?'요청이 성공했습니다. 응답을 확인합니다.':'요청이 성공하지 않았습니다. 응답 상태를 확인합니다.'):
        '화면을 열어 목록을 확인하거나 화면 디자이너에서 이어서 편집합니다.';
      p.status='done';p.appliedVersion=p.version;p.version++;p.until=Date.now()+ttl;
      return expose(p);
    }
    const apply=p.kind==='eai'?tools.applyEai:tools.applyCrud;
    const result=await apply(structuredClone(p.spec),{...ctx,expected:p.expected});
    if(p.kind==='eai'||p.spec.actions.length){
      if(!result.registered)reject('파일을 저장했지만 API 등록을 확인하지 못했습니다. 등록 목록을 확인합니다.',409);
    }
    p.result=result;
    if(p.kind==='eai')p.spec={basePath:result.basePath,controllerName:result.controllerName,
      eai:true,interfaceId:result.interfaceId,access:result.access,example:result.requestExample,
      controllerDigest:digest(p.expected.code)};
    p.expected=undefined;
    p.title=p.kind==='eai'?'외부 인터페이스 등록 완료':p.spec.actions.length?'업무 API 준비 완료':'업무 테이블 준비 완료';
    p.message=p.kind==='eai'?'컨트롤러와 요청 주소를 확인했습니다. 외부 서버에는 데이터를 전송하지 않았습니다.':
      p.spec.table+' 테이블'+(p.spec.actions.length?'과 API 등록을':'을')+' 확인했습니다.'+
      (Number.isSafeInteger(result.verification?.rows)?' 현재 '+result.verification.rows+'건입니다.':'');
    p.status='done';p.appliedVersion=p.version;p.version++;p.until=Date.now()+ttl;
    return expose(p);
  }catch(e){
    // A failed or disconnected write is never replayed automatically.
    p.status='error';p.expected=undefined;p.version++;
    p.message='적용을 완료하지 못했습니다. 현재 상태를 확인한 뒤 새 계획을 준비합니다.';
    throw e;
  }finally{p.active=committing=false;}
}
async function loadTools(kind){
  if(kind==='deploy')return import('./enterprise/studioDeploy.mjs');
  if(kind==='enterprise_ops')return import('./enterprise/studioOperations.mjs');
  if(kind==='remote_pc')return import('./enterprise/studioRemote.mjs');
  if(kind==='local_pc')return import('./studioLocal.mjs');
  if(kind==='screen_edit')return import('./studioScreenEdit.mjs');
  if(kind==='source_edit')return import('./studioSourceEdit.mjs');
  if(kind==='transfer')return import('./studioTransfer.mjs');
  if(kind==='transfer_test')return import('./studioTransferTest.mjs');
  if(kind==='api_test')return import('./studioApiTest.mjs');
  if(kind==='screen_designer')return import('./studioDesigner.mjs');
  if(kind==='eai')return import('./mci/studioEai.mjs');
  return import('./studioCrud.mjs');
}
export async function managedTarget(table,ctx,load=loadTools){
  validateTable(table);
  const tools=await load('crud');
  const saved=tools.getManagedCrud?.(table,await tableInfo(table));
  if(!saved?.actions?.length)toolError('먼저 AI 작업실에서 이 테이블의 업무 API를 만들고 적용합니다.');
  const ready=await tools.inspectCrud(saved,{...ctx,readOnlyTest:true});
  const registered=listRegisteredControllers().find(c=>c.basePath===ready.basePath);
  if(!registered||!ready.managed||ready.files.some(f=>f.change!=='reuse'))
    toolError('등록된 소스가 작업실의 기록과 다릅니다. 컨트롤러를 다시 확인합니다.');
  return {...saved,basePath:ready.basePath,controllerName:registered.name,
    controllerDigest:digest(readFileSync(registered.file,'utf8'))};
}
async function followup(kind,text,prev,source,calls,ctx,load){
  const req=ctx.req;
  const screen=kind==='screen_designer';
  const tools=await load(kind);
  const linked=prev?.kind==='screen_edit'&&prev?.lastScreen?.route?.match(/^\/api\/([a-z][\w-]*)$/i)?.[1];
  const initial=linked?{table:linked,basePath:prev.lastScreen.route}:prev?.spec;
  const eai=initial?.eai===true;
  if(prev?.status==='ready'&&(prev.kind==='crud'||prev.kind==='eai'))
    toolError('아직 등록하지 않은 계획입니다. 먼저 내용을 확인하고 “진행해”를 입력합니다.');
  if(eai&&screen)reject('화면 디자이너는 현재 일반 업무 API의 목록 조회를 연결합니다.');
  const needed=eai?[kind,'eai_controller']:[kind];
  authorize(req,needed);
  await progress(ctx,kind,screen?'저장한 목록 주소와 화면에서 표시할 열을 확인합니다.':'시험할 API와 요청 항목을 확인합니다.');
  let spec,expected;
  if(eai){
    const named=tableName(text);
    if((named&&named!=='eai'&&named!=='mci'&&named!==initial.basePath.split('/').at(-1))||
      /(?:간식|우유|일반\s*(?:업무|API)|등록해|저장해|\d\s*원|목록을?\s*조회)/i.test(text))
      reject('이 대화에서는 등록한 외부 인터페이스만 시험합니다. 일반 API는 새 대화에서 시험합니다.');
    if(/https?:|[?#%\\]|\b(?:get|put|delete|patch)\b|\{|\}/i.test(text)||[...text.matchAll(/\/api\/[^\s가-힣]+/ig)].some(m=>m[0].replace(/\.$/,'')!==initial.basePath))
      reject('등록한 외부 인터페이스의 주소와 정의서 예시만 시험할 수 있습니다.');
    spec={...initial,method:'POST',path:initial.basePath};
  }else{
    const input=screen?screenDesignerSpec:apiTestSpec;
    const preliminary=input(text,initial,calls);
    const table=preliminary.path.split('/')[2];
    const managed=await managedTarget(table,ctx,load);
    const options=input(text,screen&&initial?.table===managed.table?{...managed,framework:initial.framework,name:initial.name}:managed,calls);
    if(screen){
      if(options.path!==managed.basePath||!managed.actions.includes('list'))
        reject('목록 조회를 지원하는 업무 API를 먼저 등록합니다.');
      spec={...managed,name:options.title,framework:options.framework};
    }else spec={...managed,...options};
  }
  if(screen)expected=await tools.inspectDesigner(spec,ctx);
  else expected=tools.inspectApiTest(spec,ctx);
  ctx.signal.throwIfAborted();
  if(!screen&&spec.method==='GET'){
    const result=await tools.runApiTest(spec,{...ctx,expected});
    const status=result.apiResult.statusCode;
    return store(prev,{kind,source,status:'done',spec,tools:needed,result,
      title:'API 시험 결과 · HTTP '+status,
      message:status===200?'목록 또는 상세 응답을 확인합니다.':'응답 상태와 API 등록 여부를 확인합니다.'},req);
  }
  return store(prev,{kind,source,status:'ready',spec,tools:needed,expected,
    title:screen?'목록 화면 · '+expected.screen.name:'시험 요청 · POST '+spec.path,
    message:screen?'“진행해”라고 입력하면 화면 디자이너에 프로젝트를 저장합니다.':
      '전송할 내용을 확인합니다. “진행해”라고 입력하면 한 번 보냅니다.'},req);
}
async function extended(kind,action,text,prev,ctx,planner,load){
  const {req,signal}=ctx;
  const [inspect,,label]=changes[kind];
  const needed=kind==='transfer_test'?['transfer_test','api_test']:kind==='deploy'?['deploy','remote_pc']:[kind];
  authorize(req,needed);
  const mod=await load(kind);
  await ctx.progress(kind,label+' 대상을 확인합니다.');
  let expected;
  if(kind==='transfer_test'){
    const table=transferTable(text,prev?.spec?.table);
    const current=await managedTarget(table,ctx,load);
    if(action==='upload'&&!req.body.upload)return store(prev,{kind,spec:{table},status:'needs_input',tools:needed,
      title:'시험할 이미지가 필요합니다.',message:'이미지 첨부를 눌러 PNG, JPG 또는 WebP 파일 한 장을 선택합니다.'},req);
    expected=mod[inspect](current,action,req.body.upload);
    if(action!=='upload'){
      const result=await mod.runTransferTest(expected.spec,{...ctx,expected});
      return store(prev,{kind,spec:expected.spec,status:'done',tools:needed,source:'standard',result,
        title:action==='events'?'실시간 알림 연결 확인':'이미지 목록',message:'HTTP '+result.apiResult.statusCode},req);
    }
  }else{
    if(kind==='screen_edit'&&/(?:프로젝트|화면)\s*(?:목록|리스트)|list (?:projects|screens)/i.test(text)&&!/위젯|열|추가|편집|변경|바꿔|설정/.test(text)){
      const list=await mod.listScreenProjects(ctx);
      const rows=list.flatMap(({projectId,name,screens})=>screens.map(x=>({projectId,name,screenId:x.screenId,title:x.title,path:x.path})));
      return store(prev,{kind,spec:{},status:'done',tools:needed,source:'standard',result:{rows},
        title:'화면 프로젝트',message:'프로젝트 이름이나 번호와 편집할 내용을 입력합니다.'},req);
    }
    let calls=[];
    // Source edits use a separate local-only planner. Never forward file contents here.
    if(kind==='local_pc'&&!mod.localAvailable(req))reject('해당 서버 PC에서 직접 로그인한 관리자만 사용할 수 있습니다.',403);
    if(!['source_edit','enterprise_ops','remote_pc','deploy'].includes(kind)&&
      (kind!=='local_pc'||!/(?:https?:|[\\/]|password|secret|token|암호|비밀번호|인증)/i.test(text))){
      const last=prev?.spec;
      try{calls=await planner(text,last?{table:last.table,basePath:last.basePath}:null,[kind],signal,mod.localTool?[mod.localTool]:[]);}
      catch{signal.throwIfAborted();}
    }
    expected=await mod[inspect]({text,previous:prev?.spec,screen:prev?.lastScreen,status:prev?.status,calls},ctx);
  }
  signal.throwIfAborted();
  if(expected.readOnly===true){
    authorize(req,needed);
    return store(prev,{kind,status:'done',spec:expected.spec,result:expected,tools:needed,source:'standard',title:label+' 결과',
      message:expected.message||'점검 결과를 확인합니다.'},req);
  }
  return store(prev,{kind,status:'ready',spec:expected.spec,expected,source:expected.source||'standard',tools:needed,
    title:label,message:'변경할 내용을 확인합니다. “진행해”를 입력하면 적용합니다.'},req);
}
export function userSafeError(err){
  if(err?.studio || (Number.isInteger(err?.status)&&err.status>=400&&err.status<500&&(!err.code||String(err.code).startsWith("EAI_"))&&/[가-힣]/.test(err.message||'')))
    return String(err.message).replace(/(?:[A-Za-z]:[\\/]|file:\/\/)\S+/g,'[작업 경로]').slice(0,380);
  return '작업을 마치지 못했습니다. DB 연결, 입력한 이름, 실행 기록을 확인합니다.';
}
async function dispatchConsole(candidate,text,prev,ctx){
  const {req,signal}=ctx;
  if(prev?.active||(prev&&prev.version!==req.body.taskVersion))toolError('계획이 변경되었습니다. 최신 계획에서 계속합니다.');
  const needed=candidate.advanced?['console','enterprise_ops']:['console'];
  authorize(req,needed);
  if(prev?.status==='ready'&&prev.action!==candidate.id)
    toolError('아직 적용하지 않은 계획이 있습니다. 먼저 적용하거나 취소합니다.');
  signal.throwIfAborted();
  const props={kind:'console',action:candidate.id,tools:needed,title:candidate.label,
    source:candidate.source||'standard',spec:{}};
  const actionCtx={...ctx,text};
  if(candidate.context)props.inquiry=candidate.context(text,ctx.previousInquiry);
  else if(candidate.id.startsWith('inspect.'))props.question=parseFieldQuestion(text,ctx.priorQuestion);
  await progress(ctx,'console',candidate.label+' · 권한과 요청 범위를 확인합니다.');
  if(candidate.inspect){
    const expected=await inspectAction(candidate,actionCtx);
    signal.throwIfAborted();
    return store(prev,{...props,status:'ready',message:expected.message,expected},req);
  }
  const result=await executeAction(candidate,actionCtx);
  signal.throwIfAborted();
  // Keep the last business target when a read is interleaved with development.
  if(prev?.status==='done'&&prev.spec?.table)props.spec=prev.spec;
  return store(prev,{...props,status:result.workflow?'needs_input':'done',message:result.message,result},req);
}

export async function supervise(req,text,{signal=AbortSignal.timeout(125000),progress=async()=>{},planner=askPlanner,load=loadTools}={}){
  if(!licensedStudio()){
    const previous=plans.get(req.body?.taskId);
    const owned=previous&&previous.owner===ownerOf(req)&&previous.until>Date.now();
    const pendingEnterprise=owned&&previous.tools?.some(t=>Object.hasOwn(studioFlags,t)||t==='eai_controller');
    const follow=owned&&previous.action==='edition.enterprise'&&
      /^(?:그럼|그러면|그거|그건|그걸|거기|그\s*기능|아까|이어서|그래도|다시|진행해|확인해|yes\b|continue\b|what about|do it|check it)/i.test(text)&&
      !/컨트롤러|콘트롤러|대시보드|모니터링|메모리|API 테스트|화면 디자이너/.test(text);
    if(req.body?.file||requiresEnterprise(text)||pendingEnterprise||follow){
      assertEnabled();
      const message=notice(req.body?.locale==='en'?'':text);
      const response={kind:'console',action:'edition.enterprise',tools:[],status:'done',
        title:/[가-힣]/.test(text)?'에디션 안내':'Edition',message,source:'standard'};
      if(granting(req)&&!req.body?.file&&(!previous||owned&&!previous.active&&previous.version===req.body.taskVersion&&previous.status!=='ready'))
        return store(owned?previous:null,response,req);
      return {id:'',version:0,...response};
    }
  }
  const only=standbyInspection(req);
  if(only){
    // No model, development tool, previously prepared plan, or request arguments on standby.
    authorize(req,['enterprise_ops']);
    const ops=await loadTools('enterprise_ops');
    const data=await ops.inspectOps({text:only},{req,signal,progress});
    if(!data.readOnly||data.spec?.topic!=='ha')reject('대기 서버에서는 이중화 점검만 가능합니다.',403);
    authorize(req,['enterprise_ops']);
    return {id:'',version:0,status:'done',title:'이중화 점검',tools:['enterprise_ops'],source:'standard',
      message:data.message,rows:data.rows,warnings:data.warnings,operations:data.operations};
  }
  const {taskId,taskVersion,file,upload}=req.body||{};
  const ctx={req,services:{},signal,progress};
  clean();
  const prev=taskId?plans.get(taskId):null;
  if(taskId&&(!prev||prev.owner!==ownerOf(req)))reject('이 작업을 찾을 수 없거나 유효 시간이 지났습니다. 새 대화에서 요청합니다.',409);
  if(file&&/(?:원격|다른\s*(?:서버|PC)|\bremote\b)/i.test(text))reject('원격 관리 요청과 정의서 작업은 구분합니다.');
  if(file&&upload)reject('전문 정의서와 이미지는 한 번에 하나씩 첨부합니다.');
  let kind=classify(text,prev,file);
  const infoOnly=/(?:설명해|예시만|어떻게\s*하|방법을|하지\s*마|하지\s*말아|how to|explain|do not|don.t (?:apply|run|execute))/i.test(text)&&!/계획만|미리\s*보기|적용하지\s*말고/.test(text);
  if(upload&&(infoOnly||['apply','cancel'].includes(kind)))reject('이미지를 전송하려면 대상 테이블과 업로드 요청을 입력합니다.');
  if(!file&&!upload&&!['apply','cancel'].includes(kind)&&granting(req)){
    if(prev?.status==='done'){
      if(prev.question)ctx.priorQuestion=prev.question;
      if(prev.inquiry){
        ctx.previousInquiry=prev.inquiry;
        if(prev.action==='inspect.screen')ctx.priorQuestion=prev.inquiry;
      }
    }
    const item=await resolveAction(text,ctx,{infoOnly,kind,previous:prev?.kind});
    if(item)return dispatchConsole(item,text,prev,ctx);
  }
  let action;
  if(!file&&!['apply','cancel'].includes(kind)&&!infoOnly){
    action=transferTestKind(text,upload);
    if(/(?:배포|deploy(?:ment)?\b)/i.test(text)){
      if(upload)reject('배포 요청은 등록한 업무 API만 지정합니다.');
      kind='deploy';
    }else if(/(?:원격|다른\s*(?:서버|PC)|\bremote\b)/i.test(text) ||
      (['remote_pc','deploy'].includes(prev?.kind)&&/(?:그\s*(?:서버|노드|PC)|거기|같은\s*(?:서버|노드|PC))/.test(text))){
      if(upload)reject('원격 관리 요청에는 파일을 첨부할 수 없습니다.');
      kind='remote_pc';
    }else if(upload)kind='transfer_test';
    else if(isSourceEdit(text,prev))kind='source_edit';
    else if(/(?:로컬\s*(?:PC|컴퓨터|명령)|이\s*(?:PC|컴퓨터)에서|local (?:pc|command)|서버\s*명령)/i.test(text))kind='local_pc';
    else if(licensedStudio()&&(await loadTools('enterprise_ops')).isOps(text,prev))kind='enterprise_ops';
    else if(studioCapabilities().local_pc&&(await loadTools('local_pc')).isLocal(text,prev))kind='local_pc';
    else if(action&&!/(?:화면|위젯|디자이너|screen|widget)/i.test(text))kind='transfer_test';
    else if(kind==='api_test'&&!/(?:화면|위젯|디자이너|screen|widget)/i.test(text))kind='api_test';
    else if(isTransfer(text,prev))kind='transfer';
    else if(isScreenEdit(text,prev)||/화면\s*프로젝트\s*목록|프로젝트\s*목록|list (?:projects|screens)/i.test(text))kind='screen_edit';
    else if(action)kind='transfer_test';
  }else if(infoOnly&&!file)kind='chat';
  if(kind==='chat'&&!file)return null;
  if(!granting(req)){if(file||upload||taskId)reject('관리자 계정에서만 개발 도구를 사용할 수 있습니다.',403);return null;}
  if(kind==='apply')return commit(prev,taskVersion,ctx,load);
  if(prev?.active || (prev&&prev.version!==taskVersion))toolError('작업이 변경됐습니다. 최신 메시지를 확인합니다.');
  if(kind==='cancel'){
    if(prev?.status==='done')reject('이미 반영된 변경은 취소로 되돌리지 않습니다.');
    if(prev)plans.delete(prev.id);
    return {id:'',version:0,title:'계획 취소',message:'변경을 적용하지 않았습니다.',status:'cancelled',tools:[]};
  }
  if(Object.hasOwn(studioFlags,kind)&&!studioCapabilities()[kind])
    reject('Enterprise의 설정 → 기능 관리 → AI 작업실에서 해당 도구를 먼저 켭니다.',403);
  if(kind==='deploy'&&!studioCapabilities().remote_pc)reject('배포하려면 등록한 서버 원격제어도 켭니다.',403);
  if(Object.hasOwn(changes,kind))return extended(kind,action,text,prev,ctx,planner,load);
  if(/(?:\b(?:drop|truncate|grant|revoke|alter|exec|execute|insert|delete\s+from)\b|;\s*(?:select|update)|테이블.{0,12}(?:삭제|제거|비워)|(?:열|컬럼|칼럼|필드).{0,6}(?:삭제|제거|드롭)|(?:전부|모두|일괄)\s*삭제|덮어쓰|데이터.{0,5}(?:삭제|지워)|비밀번호|password|access.?token|api.?key)/i.test(text))
    reject('데이터 삭제, 임의 SQL 실행, 인증정보 사용 및 기존 코드 덮어쓰기는 지원하지 않습니다.');
  const allowed=studioTools(req);
  const eai=kind==='eai';
  const follow=kind==='api_test'||kind==='screen_designer';
  authorize(req,[follow?kind:eai?'eai_controller':'db']);
  if(file&&(!/\.xlsx?$/i.test(file.filename||'')||typeof file.fileBase64!=='string'||file.fileBase64.length>2796204))
    reject('2MB 이하의 Excel 전문 정의서를 선택합니다.');
  if(eai&&!file&&!prev?.spec?.analysis)return store(prev,{kind,status:'needs_input',title:'전문 정의서가 필요합니다.',
    message:'TO 시트가 있는 .xlsx 또는 .xls 파일을 첨부합니다. 파일을 읽어 연동 유형과 요청 주소를 제안합니다.',tools:['eai_controller']},req);
  let calls=[];let source='standard';
  const direct=kind==='list'||kind==='describe'||kind==='count';
  await progress('plan',direct?'업무 DB의 조회 범위를 확인합니다.':'요청에서 필요한 작업과 실행 순서를 정리합니다.');
  if(!direct&&(!prev || file || !/(?:조회만|조회\s*전용|테이블만|공개|로그인|필수|선택|\/api\/|길이|열을 추가)/.test(text))){
    try{
      const candidates=follow?[kind]:eai?['eai_controller']:allowed.filter(name=>name==='controller'||name==='db');
      calls=await planner(text,prev?.spec,candidates,signal);
      source=calls.length?'model':'standard';
    }catch{signal.throwIfAborted();}
  }
  signal.throwIfAborted();
  if(prev&&plans.get(prev.id)!==prev)toolError('이 작업의 계획이 변경됐습니다.');
  if(follow)return followup(kind,text,prev,source,calls,ctx,load);
  if(direct){
    const table=kind==='list'?null:tableName(text)||prev?.spec?.table;
    if(kind!=='list'&&!table)reject('조회하려는 업무 테이블 이름을 지정합니다.');
    const result=await readDatabase(kind,table,ctx);
    const message=kind==='list'?'조회할 수 있는 업무 테이블을 최대 100개까지 표시합니다.':
      result.exists?table+' 테이블에 '+result.verification.rows+'건이 있습니다.':table+' 테이블은 아직 없습니다.';
    if(prev&&(prev.active||prev.version!==taskVersion||plans.get(prev.id)!==prev))toolError('현재 계획이 변경됐습니다.');
    if(prev?.status==='ready'){
      if(kind==='list'||table!==prev.spec?.table)toolError('먼저 계획을 적용하거나 취소합니다. 별도 조회는 새 대화에서 진행합니다.');
      return {...expose(prev),rows:result.rows,message:message+' 아래의 이전 계획은 아직 적용하지 않았습니다.',verification:result.verification};
    }
    return store(prev,{kind:'db',status:'done',source,tools:['db'],title:'업무 DB 조회',message,result,
      spec:table?prev?.spec?.table===table?prev.spec:{table}:{}},req);
  }
  const tools=await load(eai?'eai':'crud');
  let spec,expected;
  if(eai){
    await progress('eai_controller','전문 유형과 컨트롤러의 요청 경로를 검사합니다.');
    const raw=file?await tools.parseEai(file,ctx):prev.spec;
    spec=eaiRevision(raw,text,calls);
    expected=await tools.inspectEai(spec,ctx);
  }else{
    await progress('db','업무 DB의 테이블과 열을 확인합니다.');
    spec=crudSpec(text,prev?.spec?.table&&prev.spec.fields?prev.spec:null,calls);
    validateTable(spec.table);
    const info=await tableInfo(spec.table);
    if(info.exists && (!prev?.spec?.fields?.length || prev.spec.table!==spec.table)){
      const saved=tools.getManagedCrud?.(spec.table,info);
      if(saved)spec=crudSpec(text,saved,calls);
    }
    if(info.exists&&!spec.fields.length)spec.fields=info.columns.filter(c=>c.name!=='id').map(c=>fieldFor(c.name,c));
    if(!spec.fields.length)return store(prev,{kind:'crud',status:'needs_input',title:spec.table+' · 열 이름이 필요합니다.',
      message:'필요한 열 이름을 입력합니다. 예를 들어 name, price, memo 열을 추가합니다.',source,tools:['db'],spec},req);
    spec=normalizeCrud(spec);
    if(spec.actions.length)await progress('controller','표준 SQL, 서비스, 컨트롤러와 기존 주소를 대조합니다.');
    expected=await tools.inspectCrud(spec,ctx);
  }
  signal.throwIfAborted();
  if(prev&&plans.get(prev.id)!==prev)toolError('작업 내용이 바뀌었습니다. 최신 계획을 확인합니다.');
  return store(prev,{kind:eai?'eai':'crud',status:'ready',tools:eai?['eai_controller']:getTools(spec),source,spec,expected,
    title:eai?'외부 인터페이스 · '+(spec.interfaceId||spec.controllerName):spec.table+' · '+(spec.actions.length?'업무 API':'테이블'),
    message:'아직 변경하지 않았습니다. 자연어로 계획을 수정할 수 있습니다. “진행해”라고 입력하면 적용합니다.'},req);
}

// The server setting governs every conversation. Clients can ask for *more*
// review, never override an administrator's decision to require it.
export const confirmStudioChanges=()=>/^(?:1|true|on|yes)$/i.test(process.env.AIDOT_STUDIO_CONFIRM?.trim()||'');
const previewOnly=/(?:계획만|제안만|미리\s*보기|먼저\s*(?:보여|확인)|검토(?:만|하고)|승인\s*후|적용\s*전|(?:실행|적용|변경|수정|전송|저장|등록|삭제|추가|생성|진행|만들|바꾸|건드리|보내|고치|연결)(?:하)?지\s*마|하지\s*말|안\s*(?:해|바꿔|만들)|\b(?:dry[ -]?run|preview|plan only|do not|don.t|never|without applying)\b)/i;
const planningQuestion=/(?:[?？]\s*$|가능(?:한|해|하)|어떻게|방법|도움말|설명해|예시만|예를\s*들어|what if|how (?:can|do|to)|is it possible)/i;
const seenRequests=new Map();
export async function runStudio(req,text,options={}){
  const start=Date.now();
  try{
    const task=await processRequest(req,text,options);
    if(task)recordAction(req,task.action||task.tools?.join('+')||'draft',task.status,start);
    return task;
  }catch(error){
    recordAction(req,'request','failed',start,error.status);
    throw error;
  }
}
async function processRequest(req,text,options={}){
  const request=req.body?.requestId;
  const key=granting(req)&&typeof request==='string'&&/^[\w.-]{8,100}$/.test(request)?ownerOf(req)+request:null;
  if(key){
    for(const [id,expiry] of seenRequests)if(expiry<Date.now())seenRequests.delete(id);
    if(seenRequests.has(key))toolError('이미 처리 중이거나 처리한 요청입니다. 먼저 결과를 확인합니다.');
    if(seenRequests.size>=4096)reject('요청이 많습니다. 잠시 후 다시 시도합니다.',429);
    seenRequests.set(key,Date.now()+ttl);
  }
  const previous=plans.get(req.body?.taskId);
  const review=confirmStudioChanges()||previewOnly.test(text)||planningQuestion.test(text)||previous?.status==='ready';
  const task=await supervise(req,text,options);
  if(!task||task.status!=='ready'||review||confirmStudioChanges()||plans.get(task.id)?.expected?.reviewRequired)return task;
  const plan=plans.get(task.id);
  if(!plan||plan.version!==task.version||plan.owner!==ownerOf(req))toolError('최신 계획을 다시 확인합니다.');
  // Identical checks, ownership, stale-state protection and lock as the manual path.
  return commit(plan,task.version,{req,services:{},signal:options.signal??AbortSignal.timeout(125000),
    progress:options.progress??(async()=>{})},options.load??loadTools);
}
