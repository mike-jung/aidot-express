// Only the supervisor owns drafts. The model and the browser may propose but never authorize tools.
import {candidates,contextQuestion,indirect,verifiedRead,ordinarySubject,judgeContext,askChoice,choiceReply,readTemplate,ambiguous} from './studioContextAgent.mjs';
import {remember,recall} from './studioContext.mjs';
import {requiresEnterprise,notice} from './studioEdition.mjs';
import {standbyInspection} from '../../../src/core/studioReadIntent.mjs';
import {readFileSync} from 'node:fs';
import {listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {randomUUID} from 'node:crypto';
import db from '../../../src/database/appDb.js';
import {readClause,requestIntent,liveQuestion,explicitMutation} from './studioIntent.mjs';
import {askPlanner, endpointFor, classify, crudSpec, fieldFor, reject, apiTestSpec, screenDesignerSpec, tableName} from './studioPlanner.mjs';
import {normalizeCrud,tableInfo,digest} from './studioCrudSchema.mjs';
import {assertEnabled} from './studioChat.mjs';

import {isTransfer,combinedFileCreation,transferSettings,ordinaryFileTarget} from './studioTransfer.mjs';
import {pageIntent,pagedQuery,paginationShape,pageSummary} from './studioPagination.mjs';
import {isScreenEdit} from './studioScreenEdit.mjs';
import {isSourceEdit} from './studioSourceEdit.mjs';
import {transferTestKind,transferTable,onlyFileList} from './studioTransferTest.mjs';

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
const getTools=spec=>spec?.actions?.length?['db','controller',...(spec.fileTransfer?['transfer']:[])]:['db'];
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
  const references=remember(prev,studioTools(req).includes('eai_controller'));
  const recentBook=prev?.kind==='eai'&&prev.status==='done'&&prev.spec?.analysis?
    {until:prev.until,draft:prev.spec}:prev?.workbook;
  const workbook=props.kind!=='eai'&&props.status==='done'&&props.action!=='edition.enterprise'&&
    recentBook?.until>Date.now()&&studioTools(req).includes('eai_controller')?recentBook:undefined;
  const p={...props,references,workbook,lastScreen,id,version:version+1,until:Date.now()+ttl,owner:ownerOf(req)};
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
        const current=await managedTarget(p.spec.table,ctx,load,true);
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
    p.message=p.kind==='eai'?result.controllerName+' · POST '+result.basePath+' 등록을 확인했습니다. 외부 서버에 전송하지 않았습니다.':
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
export async function managedTarget(table,ctx,load=loadTools,fileOnly=false){
  if(fileOnly){
    const current=await ordinaryFileTarget(table,ctx);
    if(current)return current;
  }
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
  const en=req.body?.locale?req.body.locale==='en':!/[가-힣]/.test(text);
  const screen=kind==='screen_designer';
  const tools=await load(kind);
  const linked=prev?.kind==='screen_edit'&&prev?.lastScreen?.route?.match(/^\/api\/([a-z][\w-]*)$/i)?.[1];
  const initial=linked?{table:linked,basePath:prev.lastScreen.route}:prev?.spec;
  if(prev?.status==='ready'&&(prev.kind==='crud'||prev.kind==='eai'))
    toolError('아직 등록하지 않은 계획입니다. 먼저 내용을 확인하고 “진행해”를 입력합니다.');
  if(initial?.eai)reject('EAI 컨트롤러 이름과 가상 또는 실제 시험 대상을 지정합니다.');
  const needed=[kind];
  authorize(req,needed);
  await progress(ctx,kind,screen?'저장한 목록 주소와 화면에서 표시할 열을 확인합니다.':'시험할 API와 요청 항목을 확인합니다.');
  let spec,expected;
  {
    const input=screen?screenDesignerSpec:apiTestSpec;
    const page=!screen&&pageIntent(text,prev);
    let requested=endpointFor(text,initial);
    const table=requested.split('/')[2];
    // "A page of products" may refer to the last product controller. Never
    // silently switch between two real tables or rewrite an explicit API name.
    if(page&&initial?.table&&table===initial.table+'s'&&
       /\bpage\s+(?:\d+\s+)?of\s+/i.test(text)&&!/(?:\/api\/|\b(?:table|controller|api)\b)/i.test(text)){
      const plural=await tableInfo(table);
      if(plural.exists||listRegisteredControllers().some(c=>c.basePath===requested))
        reject(en?'Specify /api/'+initial.table+'/paged or /api/'+table+'/paged.':'/api/'+initial.table+'/paged 또는 /api/'+table+'/paged 중 하나를 지정합니다.');
      requested='/api/'+initial.table;
    }
    const managed=await managedTarget(requested.split('/')[2],ctx,load);
    if(page&&requested!==managed.basePath&&requested!==managed.basePath+'/paged')reject('페이지 조회 주소를 확인합니다.');
    const cursor=prev?.pageCursor?.table===managed.table&&prev.pageCursor.digest===managed.controllerDigest?prev.pageCursor:undefined;
    if(page==='summary'){
      if(!cursor)toolError('먼저 현재 컨트롤러의 첫 페이지를 조회합니다.');
      return store(prev,{kind,source,status:'done',spec:managed,tools:needed,title:'listPaged',pageCursor:cursor,
        message:(en?'Last response · ':'직전 응답 · ')+(en?cursor.english:cursor.korean),
        result:{rows:[cursor.header]}},req);
    }
    if(page==='describe'){
      const endpoint='GET '+managed.basePath+'/paged';
      const keys=Object.keys(paginationShape(managed).rules);
      const message=managed.pagination?endpoint+'?page=1&perPage=20 · '+(en?'Query parameters: ':'조회 조건 · ')+keys.join(', '):
        en?'listPaged is not registered for this controller.':'이 컨트롤러에는 listPaged가 등록되지 않았습니다.';
      return store(prev,{kind,source,status:'done',spec:managed,tools:needed,title:'listPaged',message,pageCursor:cursor,
        result:{rows:managed.pagination?keys.map(parameter=>({API:endpoint,parameter})):[]}},req);
    }
    const prior=cursor?{...cursor.query,totalPages:cursor.header.totalPages}:null;
    const options=page==='api_test'?{method:'GET',path:managed.basePath+'/paged',body:{},pageQuery:pagedQuery(text,managed,prior,en)}:
      input(text,screen&&initial?.table===managed.table?{...managed,framework:initial.framework,name:initial.name}:managed,calls);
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
    const h=result.apiResult.body?.header;
    const pageCursor=spec.pageQuery&&status===200&&Number.isSafeInteger(h?.totalPages)?{
      table:spec.table,digest:spec.controllerDigest,query:spec.pageQuery,
      header:{page:h.page,perPage:h.perPage,total:h.total,totalPages:h.totalPages},
      english:pageSummary(result.apiResult,true),korean:pageSummary(result.apiResult,false)
    }:undefined;
    return store(prev,{kind,source,status:'done',spec,tools:needed,result,pageCursor,
      title:'API 시험 결과 · HTTP '+status,
      message:spec.pageQuery?pageSummary(result.apiResult,en):
        status===200?'목록 또는 상세 응답을 확인합니다.':'응답 상태와 API 등록 여부를 확인합니다.'},req);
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
    const en=req.body?.locale==='en'||!/[가-힣]/.test(text);
    if(!table)return store(prev,{kind,spec:{},status:'needs_input',tools:needed,
      title:en?'Choose a controller':'컨트롤러 확인',message:en?'Name the controller. For example, “List files on the catalog controller.”':'대상 컨트롤러를 지정합니다. 예를 들어 “catalog 컨트롤러의 파일 목록을 보여 줘”라고 요청합니다.'},req);
    const current=await managedTarget(table,ctx,load,true);
    if(action==='upload'&&!req.body.upload)return store(prev,{kind,spec:{table},status:'needs_input',tools:needed,
      title:en?'Choose a file':'시험할 파일이 필요합니다.',message:en?'Attach an image (PNG, JPG, WebP) or a document (PDF, TXT, CSV) up to 5 MB.':'이미지 첨부(PNG, JPG, WebP) 또는 문서 첨부(PDF, TXT, CSV)에서 5MB 이하의 파일 하나를 선택합니다.'},req);
    expected=mod[inspect](current,action,req.body.upload,{text,previous:prev,en});
    if(!['upload','publish','unpublish'].includes(action)){
      const result=await mod.runTransferTest(expected.spec,{...ctx,expected,en});
      const titles={events:['실시간 알림 연결 확인','Live connection'],details:['파일 전송 API','File transfer APIs'],download:['파일 조회','File lookup'],count:['파일 개수','File count'],list:['파일 목록','File list']};
      return store(prev,{kind,spec:expected.spec,status:'done',tools:needed,source:'standard',result,
        title:titles[action][en?1:0],message:result.message||'HTTP '+result.apiResult.statusCode},req);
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
    expected=await mod[inspect]({text,previous:prev?.spec,screen:prev?.lastScreen,
      inquiry:prev?.action==='inspect.screen'?prev.inquiry:undefined,status:prev?.status,calls},ctx);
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
  if(candidate.eai)needed.push('eai_controller');
  authorize(req,needed);
  if(prev?.status==='ready'&&prev.action!==candidate.id)
    toolError('아직 적용하지 않은 계획이 있습니다. 먼저 적용하거나 취소합니다.');
  signal.throwIfAborted();
  const props={kind:'console',action:candidate.id,tools:needed,title:candidate.label,
    source:candidate.source||'standard',spec:{}};
  const actionCtx={...ctx,text,selection:{}};
  if(candidate.context)props.inquiry=candidate.context(text,ctx.previousInquiry);
  else if(candidate.id.startsWith('inspect.'))props.question=parseFieldQuestion(text,ctx.priorQuestion);
  await progress(ctx,'console',candidate.label+' · 권한과 요청 범위를 확인합니다.');
  if(candidate.inspect){
    const expected=await inspectAction(candidate,actionCtx);
    if(candidate.eai&&typeof expected.request.spec?.target==='string')
      props.inquiry={kind:'eai',target:expected.request.spec.target};
    signal.throwIfAborted();
    return store(prev,{...props,status:'ready',message:expected.message,expected},req);
  }
  const result=await executeAction(candidate,actionCtx);
  signal.throwIfAborted();
  if(result.scope?.kind==='eai')props.inquiry=result.scope;
  if(candidate.id==='inspect.screen'&&result.scope){
    props.inquiry={kind:'screen',topic:props.inquiry?.topic,...result.scope};
  }
  // Resolve references against the actual, unique resource, not the last
  // business write. managedTarget rechecks its registration before each use.
  const table=actionCtx.selection.table;
  const last=prev?.status==='done'&&prev.spec?.table?prev.spec:undefined;
  const subject=props.question?.target?.replace(/(?:Controller|Service)$/i,'').toLowerCase();
  if(table)props.spec=last?.table===table?last:{table,basePath:'/api/'+table};
  else if(last&&!candidate.eai&&(!subject||(['service','sql'].includes(props.question.kind)&&subject===last.table)))props.spec=last;
  return store(prev,{...props,status:result.workflow?'needs_input':'done',message:result.message,result},req);
}

// The supervisor owns both ends of disambiguation. A selection only
// identifies a preset metadata read and is never interpreted as approval.
function checkChoice(prev,ctx) {
  ctx.signal.throwIfAborted();
  if(!prev||prev.active||prev.until<=Date.now()||prev.owner!==ownerOf(ctx.req)||
    plans.get(prev.id)!==prev||ctx.req.body.taskVersion!==prev.version)
    toolError('최신 작업에서 계속합니다.');
  authorize(ctx.req,['console']);
}
async function selectedRead(pick,en,prev,ctx,source){
  checkChoice(prev,ctx);
  const {ref}=pick;
  if(!Number.isSafeInteger(ref.at)||ref.at+15*60*1000<=Date.now())toolError('조회 시간이 지났습니다. 대상 이름과 함께 다시 질문합니다.');
  const q=readTemplate(pick,en);
  const data=['controller','table','route'].includes(ref.kind);
  const saved={...ctx,previousInquiry:data?undefined:ref,priorQuestion:data?ref:undefined};
  const item=q&&await resolveAction(q.text,saved,{infoOnly:true,kind:'read',previous:prev.kind});
  checkChoice(prev,ctx);
  const target=data&&q&&parseFieldQuestion(q.text,ref);
  if(!item||item.mode!=='read'||item.inspect||item.apply||item.workflowKind||item.link||
     (q.action==='eai'?(!item.eai||!['manage.eaiQuestion','eai.Question'].includes(item.id)):
      item.id!==q.action&&!(q.action==='observe.metrics'&&item.id==='observe.access'))||
     (data&&(!target||target.target?.toLowerCase()!==ref.target.toLowerCase()||target.kind!==ref.kind))){
    return store(prev,{kind:'console',status:'needs_input',action:'intent.clarify',tools:['console'],
      title:en?'Name the target':'대상 확인',source:'standard',
      message:en?'Name the target and the field to inspect. No action was taken.':'대상과 확인할 항목을 함께 입력합니다. 실행한 작업은 없습니다.'},ctx.req);
  }
  return dispatchConsole({...item,source},q.text,prev,saved);
}
async function clarifyRead(items,text,en,prev,ctx,ask){
  checkChoice(prev,ctx);
  const verified=!ask&&verifiedRead(text,items);
  if(verified)return selectedRead(verified,en,prev,ctx,'standard');
  const decision=!ask&&await judgeContext(text,items,ctx,ctx.contextAgent);
  checkChoice(prev,ctx);
  if(decision)return selectedRead(decision,en,prev,ctx,'model');
  return store(prev,askChoice(items,en),ctx.req);
}

export async function supervise(req,text,{signal=AbortSignal.timeout(125000),progress=async()=>{},planner=askPlanner,load=loadTools,contextAgent}={}){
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
  const ctx={req,services:{},signal,progress,contextAgent};
  clean();
  const prev=taskId?plans.get(taskId):null;
  if(taskId&&(!prev||prev.owner!==ownerOf(req)))reject('이 작업을 찾을 수 없거나 유효 시간이 지났습니다. 새 대화에서 요청합니다.',409);
  if(file&&/(?:원격|다른\s*(?:서버|PC)|\bremote\b)/i.test(text))reject('원격 관리 요청과 정의서 작업은 구분합니다.');
  if(file&&upload)reject('전문 정의서와 업로드할 파일은 한 번에 하나씩 첨부합니다.');
  if(granting(req)&&!file&&!upload&&/^(?:이\s*대화의?\s*|현재\s*)?(?:작업\s*)?(?:맥락|문맥|기억)(?:을|를)?\s*(?:초기화|잊어|지워|비워)(?:해)?\s*(?:줘|주세요)?[.! ]*$|^(?:forget|clear|reset) (?:the |my )?(?:task |conversation )?(?:context|memory)[.! ]*$/i.test(text.trim())){
    if(prev?.active||prev&&prev.version!==taskVersion)toolError('최신 작업을 확인합니다.');
    if(prev)plans.delete(prev.id);
    const ko=req.body?.locale!=='en'&&/[가-힣]/.test(text);
    return {id:'',version:0,status:'done',tools:[],action:'context.clear',source:'standard',title:ko?'작업 맥락':'Task context',
      message:ko?'이 대화의 작업 대상과 대기 중인 계획을 지웠습니다. 일반 대화까지 비우려면 새 대화를 시작합니다.':
        'Cleared this task’s references and pending plan. Start a new chat to clear ordinary messages too.'};
  }
  if(prev?.action==='context.choose'&&prev.status==='needs_input'&&classify(text,prev)!=='cancel'){
    checkChoice(prev,ctx);
    authorize(req,prev.tools);
    const selected=!file&&!upload&&choiceReply(prev.choices,text);
    if(selected)return selectedRead(selected,req.body?.locale==='en'||prev.language==='en',prev,ctx,'standard');
    return store(prev,askChoice(prev.choices,req.body?.locale==='en'||prev.language==='en'),req);
  }
  const pathMention=/\.xlsx?\b/i.test(text);
  if(pathMention&&upload)reject('전문 정의서와 업로드할 파일은 한 번에 하나씩 지정합니다.');
  const book=prev?.kind==='eai'&&prev.spec?.analysis;
  const backToBook=prev?.workbook?.until>Date.now()&&prev.status==='done'&&
    /(?:아까|앞서|이전|첨부|분석한|그|이)\s*(?:읽은\s*|올린\s*|분석한\s*)?(?:엑셀|파일|정의서|전문)|\b(?:that|the previous|the attached|earlier|that earlier) (?:workbook|spreadsheet)\b/i.test(text);
  const bookQuestion=book&&!['apply','cancel'].includes(classify(text,prev))&&
    !/(?:서버|현재|지금)\s*(?:메모리|CPU|부하|트래픽)|메모리\s*사용|\b(?:cpu|memory usage|server load)\b/i.test(text);
  if(file||pathMention||bookQuestion||backToBook){
    authorize(req,['eai_controller']);
    if(!granting(req))reject('관리자 계정에서만 정의서를 사용할 수 있습니다.',403);
    if(prev&&(prev.active||prev.version!==taskVersion))toolError('최신 작업에서 계속합니다.');
    const {workbookRequest}=await import('./mci/studioWorkbook.mjs');
    const prior=backToBook&&!file&&!pathMention?{...prev,kind:'eai',spec:prev.workbook.draft}:prev;
    const draft=await workbookRequest(file,text,prior,ctx);
    if(backToBook&&draft?.expected)draft.expected.reviewRequired=true;
    signal.throwIfAborted();
    authorize(req,['eai_controller']);
    if(draft)return store(prev,draft,req);
  }
  const intent=requestIntent(text);
  const negative=intent.blocked;
  const read=negative?onlyFileList(text)||readClause(text):text;
  // A constraint can expose only a verified read. If the rest is not a
  // supported question, it must never be sent to the planner as a command.
  const constrained=negative&&read!==text.trim()&&!file&&!upload&&!requestIntent(read).blocked;
  let kind=classify(text,prev,file);
  const en=req.body?.locale==='en'||!/[가-힣]/.test(text);
  const answer=(ko,english)=>{
    assertEnabled();
    return {id:'',version:0,kind:'console',action:'intent.clarify',status:'needs_input',tools:[],
      source:'standard',title:en?'Request details':'요청 확인',message:en?english:ko};
  };
  if(negative&&!constrained&&/(?:원격|배포|\bdeploy\b|\bremote\b)/i.test(text))reject('배포나 원격 명령을 실행하지 않았습니다.');
  if(negative&&kind!=='cancel'&&!constrained){
    if(prev?.status==='ready'&&!prev.active&&taskVersion===prev.version)plans.delete(prev.id);
    return answer('실행하지 않았습니다. 조회만 원하면 대상과 확인할 항목을 알려 주세요.',
      'Nothing was run. To inspect a resource, specify its name and what you want to check.');
  }
  if(constrained){text=read;kind='chat';}
  const infoOnly=intent.infoOnly||constrained;
  const combined=!file&&!upload&&!infoOnly&&!['apply','cancel'].includes(kind)&&granting(req)&&combinedFileCreation(text);
  const paging=!file&&!upload&&!prev?.spec?.eai&&!negative&&pageIntent(text,prev);
  if(paging==='invalid'&&granting(req))return answer(
    '페이지 조회는 한 컨트롤러에서 GET으로 실행합니다. 대상과 페이지 번호를 지정합니다. 변경하지 않았습니다.',
    'Name one controller and a page number for a GET request. No changes were made.');
  if(paging&&granting(req)&&(paging==='describe'||paging==='summary'||!infoOnly)){
    if(prev&&(prev.active||prev.version!==taskVersion))toolError('최신 작업에서 계속합니다.');
    if(prev?.status==='ready'&&(prev.kind!=='crud'||paging!=='crud'))toolError('먼저 이전 계획을 적용하거나 취소합니다.');
    if(paging!=='crud')return followup('api_test',text,prev,'standard',[],ctx,load);
  }
  if(!file&&!upload&&granting(req)&&liveQuestion(text)&&
     /그래픽\s*카드|온도|발열|소비\s*전력|예상|예측|\bgpu\b|temperature|power consumption|predict|forecast/i.test(text)&&
     !/\/api\/|테이블|컬럼|파라미터|필드|\b(?:table|column|field|parameter)s?\b/i.test(text))
    return answer('요청한 값은 서버 모니터링에서 측정하거나 예측하지 않습니다. 현재 CPU와 메모리 사용량, 최근 요청 수를 확인할 수 있습니다.',
      'Server monitoring does not measure or predict that value. Ask for current CPU and memory usage or recent request counts.');
  // Route only bounded image reads before generic "list", count and help
  // classification. Reading a list can never consume or upload an attachment.
  if(!combined&&!file&&!upload&&!['apply','cancel'].includes(kind)&&granting(req)){
    const imageQuery=transferTestKind(text,null,prev);
    if(['list','count','download','details'].includes(imageQuery)||(!infoOnly&&['publish','unpublish'].includes(imageQuery))){
      if(prev&&(prev.active||prev.version!==taskVersion))toolError('최신 작업에서 계속합니다.');
      if(imageQuery!=='details'||prev?.spec?.table||/(?:컨트롤러|콘트롤러|\/api\/|controller\b|\b(?:for|on|in|of)\s+\w+|[a-z]\s*(?:의|에|파일|이미지|업로드))/i.test(text))
        return extended('transfer_test',imageQuery,text,prev,ctx,planner,load);
    }
  }
  if(upload&&(infoOnly||['apply','cancel'].includes(kind)||
    !/(?:업로드(?!한|된)|올려|전송해|첨부해|저장해|\bupload\b)/i.test(text)||
    /(?:목록|몇\s*개|조회|\b(?:list|show|count)\b)/i.test(text)))reject('파일을 전송하려면 대상 테이블과 업로드 요청을 입력합니다.');
  // A request to list the database tables is an exact metadata read.
  // Do not let a model reclassify the word "database" as a health check.
  const listTables=kind==='list'&&/^(?:please\s+)?(?:(?:can|could|would)\s+you\s+)?(?:list|show)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:business\s+|database\s+)?tables(?:\s+in\s+(?:(?:this|my|the)\s+)?(?:business\s+)?(?:database|db))?[.?!\s]*$/i.test(text);
  if(!combined&&!paging&&!listTables&&!file&&!upload&&!['apply','cancel'].includes(kind)&&granting(req)){
    if(prev?.status==='done'){
      if(prev.question)ctx.priorQuestion=prev.question;
      else if(prev.kind==='crud'&&prev.spec?.table)ctx.priorQuestion={kind:prev.spec.actions?.length?'controller':'table',target:prev.spec.table};
      if(['screen_designer','screen_edit'].includes(prev.kind) && prev.lastScreen?.projectId && prev.lastScreen.screenId){
        ctx.previousInquiry={kind:'screen',id:prev.lastScreen.projectId,screenId:prev.lastScreen.screenId};
      }
      if(prev.kind==='eai'&&prev.spec?.eai)
        ctx.previousInquiry={kind:'eai',target:prev.spec.controllerName};
      if(prev.inquiry){
        ctx.previousInquiry=prev.inquiry;
        if(prev.action==='inspect.screen')ctx.priorQuestion=prev.inquiry;
      }
    }
    if(prev?.status==='done'&&prev.version!==taskVersion)toolError('최신 작업에서 계속합니다.');
    if(prev?.status==='done'&&!constrained){
      const history=remember(prev,studioTools(req).includes('eai_controller'));
      // A pronoun referring to an earlier read is never authorization to edit
      // a field on an inferred table, or to create a similarly named project.
      if(/^(?:아까|앞서|이전|전에|이전에|그\s*(?:필드|화면))/.test(text)&&
         /그\s*(?:필드|화면|컬럼|테이블|컨트롤러)/.test(text)&&
         /바꿔|변경해|연결해|지워|삭제해|만들어/.test(text)&&!['screen','eai'].includes(ctx.previousInquiry?.kind)&&!ctx.priorQuestion)
        return answer('어떤 대상을 변경할까요? 이름과 변경할 항목을 함께 입력합니다. 아직 변경하지 않았습니다.',
          'Which resource should change? Name it and specify the change. Nothing was changed.');
      if(contextQuestion(text)&&ordinarySubject(text)&&!explicitMutation(text))return null;
      const uncertain=ambiguous(text);
      const choices=candidates(history,text);
      const multiple=choices.length>1&&choices.every(c=>c.intent===choices[0].intent)&&
        /(?:아까|앞서|이전|방금|earlier|previous)/i.test(text);
      if(uncertain||multiple||indirect(text)&&!(ctx.previousInquiry?.kind==='observe'&&/^(그중|그 중|of that traffic)/i.test(text))){
        if(choices.length)return clarifyRead(choices,text,en,prev,ctx,uncertain||multiple);
        return answer('어느 대상의 어떤 항목을 확인할까요? 이름과 항목을 함께 입력합니다.',
          'Which item should I check? Please name the target and the field.');
      }
      const match=recall(history,text);
      if(match?.clarify&&choices.length&&!/(?:번째|번|#|first|second)/i.test(text))
        return clarifyRead(choices,text,en,prev,ctx,true);
      if(match?.clarify)return answer('대상이 여러 개이거나 목록 번호가 맞지 않습니다. 이름과 확인할 항목을 함께 지정합니다.','The reference is ambiguous or outside the list. Name the earlier target and field.');
      if(match?.ref){
        const {ref,text:question}=match;
        const transfer=['controller','table','service','sql','route'].includes(ref.kind);
        const saved={...ctx,previousInquiry:transfer?undefined:ref,priorQuestion:transfer?ref:undefined};
        const item=await resolveAction(question,saved,{infoOnly:true,kind:'read',previous:prev.kind});
        if(item?.mode==='read'&&(
          (ref.kind==='eai'&&item.eai)||(ref.kind==='screen'&&item.id==='inspect.screen')||
          (ref.kind==='observe'&&item.id.startsWith('observe.'))||
          (transfer&&/^inspect\.(controller|table|service|sql|route)$/.test(item.id))))
          return dispatchConsole(item,question,prev,saved);
      }
    }
    const item=await resolveAction(text,ctx,{infoOnly,kind:constrained?'read':kind,previous:prev?.kind});
    if(item&&(!infoOnly||(!item.inspect&&!item.workflowKind&&(!constrained||item.mode==='read'))))
      return dispatchConsole(item,text,prev,ctx);
    if(prev?.status==='done'&&!constrained&&contextQuestion(text)){
      const items=candidates(remember(prev,studioTools(req).includes('eai_controller')),text);
      if(items.length)return clarifyRead(items,text,en,prev,ctx,false);
    }
    if(prev?.status==='done'&&/^(?:아까|앞서|그\s*(?:필드|테이블|컬럼|항목|화면|컨트롤러|전문|목록)|back to (?:the )?previous )/i.test(text)&&
       /[?？]|필수|몇\s*개|보여|알려|\b(?:what|which|show)\b/i.test(text)&&!explicitMutation(text)){
      return answer('어느 대상을 조회할지 확인할 수 없습니다. 이름과 확인할 항목을 함께 입력합니다.',
        'I could not resolve the earlier reference. Name the target and field to inspect.');
    }
  }
  // Do not send an unresolved interface request to a general writer, API
  // tester or remote shell. A live protocol call needs its own reviewed plan.
  if(!['cancel','apply'].includes(kind)&&granting(req)&&!upload&&(
    kind==='eai'||/(?:EAI|MCI|엠\s*씨\s*아이|이\s*에이\s*아이|전문\s*(?:정의|파일|항목|필드)|외부\s*(?:미들웨어|인터페이스))/i.test(text)||
    ctx.previousInquiry?.kind==='eai'&&/(?:테스트|호출|요청해|전송|실제|가상|그거|삭제|수정|그\s*[컨콘]트롤러|\b(?:send|test|live|mock|delete|edit|change)\b)/i.test(text))){
    authorize(req,['eai_controller']);
    if(!infoOnly&&/(?:생성|만들|등록|\b(?:generate|create|register|build)\b)/i.test(text))
      return store(prev,{kind:'eai',status:'needs_input',title:'전문 정의서가 필요합니다.',
        message:'TO 시트가 있는 .xlsx 또는 .xls 파일을 첨부하거나 서버 전문 폴더의 경로를 지정합니다.',tools:['eai_controller']},req);
    const clarification=answer('등록된 EAI 컨트롤러 이름 또는 인터페이스 ID와 원하는 작업을 함께 지정합니다. 예를 들어 “EAI 컨트롤러 목록”, “EAI 주문조회 요청 필드를 보여 줘”처럼 질문합니다. 변경하거나 전송하지 않았습니다.',
      'Name the EAI controller or interface ID and the action, for example “List EAI controllers” or “Show the input fields for OrderController”. Nothing was changed or sent.');
    if(ctx.previousInquiry?.kind==='eai'&&prev?.status==='done'){
      const {id,version,...props}=clarification;
      return store(prev,{...props,status:'done',inquiry:ctx.previousInquiry,tools:['eai_controller']},req);
    }
    return clarification;
  }
  if(constrained)return answer('변경하지 않았습니다. 확인할 대상과 항목만 다시 요청합니다.',
    'No changes were made. Please ask just the read-only question and name the resource.');
  if(infoOnly&&!constrained&&/(?:원격|배포|\bdeploy\b|\bremote\b)/i.test(text))reject('배포나 원격 명령을 실행하지 않았습니다.');
  if(infoOnly&&!file&&!upload&&granting(req)&&studioTools(req).includes('db')&&
     /테이블|\btable\b/i.test(text)&&/(?:만들|생성|\b(?:create|make|build|generate)\b)/i.test(text)){
    // Check the name only. The user has asked whether this is possible,
    // not for an approved plan, a row count or a mutation.
    const table=tableName(text);
    if(table&&validTable(table)){
      authorize(req,['db']);
      const info=await tableInfo(table);
      signal.throwIfAborted();
      authorize(req,['db']);
      return info.exists?answer(
        table+' 테이블이 이미 있습니다. 같은 이름으로 새로 만들지 않았습니다. 기존 컬럼을 확인한 뒤 추가할 항목만 지정합니다.',
        'The '+table+' table already exists. Nothing was changed. Check its columns before adding any fields.'):
        answer(table+' 테이블은 현재 업무 DB에 없습니다. 이름은 사용할 수 있습니다. 실행하지 않았습니다. 컬럼과 함께 “계획만 보여 줘”라고 입력하면 생성 계획을 확인합니다.',
        'No table named '+table+' exists in the business database. The name is available. Nothing was created. Include the columns and “plan only” to review the proposed table.');
    }
  }
  if(infoOnly&&(file||/(?:테이블|콘트롤러|컨트롤러|컬럼|화면|등록|만들|생성|적용|실행|저장|변경|수정|호출|전송|배포|\/api\/|\b(?:create|change|edit|make|update|run|apply|post|deploy|send|execute|modify|add)\b)/i.test(text))){
    return answer('방법이나 가능성을 묻는 질문으로 이해했습니다. 변경하거나 실행하지 않았습니다. 대상과 원하는 작업에 “계획만 보여 줘”를 덧붙이면 적용 전에 확인할 수 있습니다.',
      'I treated this as a question. Nothing was run or changed. To check a proposed change, name the target and action and add “plan only”.');
  }
  let action;
  if(combined)kind='build';
  else if(!file&&!listTables&&!['apply','cancel'].includes(kind)&&!infoOnly){
    action=transferTestKind(text,upload,prev);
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
    else if(kind==='api_test'&&!/(?:화면|위젯|디자이너|데이터\s*소스|screen|widget|data\s*source)/i.test(text))kind='api_test';
    else if(isTransfer(text,prev))kind='transfer';
    else if(isScreenEdit(text,prev)||/화면\s*프로젝트\s*목록|프로젝트\s*목록|list (?:projects|screens)/i.test(text))kind='screen_edit';
    else if(action)kind='transfer_test';
  }else if(infoOnly&&!file&&kind!=='cancel')kind='chat';
  if(kind==='chat'&&!file){
    if(granting(req)&&liveQuestion(text))return answer(
      '현재 도구에서 질문에 맞는 측정값을 찾지 못했습니다. 예를 들어 “최근 5분 동안 요청이 몇 건이야?”처럼 항목과 기간을 지정합니다.',
      'I could not verify that measurement. Specify the metric and time window, for example “How many requests came in over the last 5 minutes?”');
    return null;
  }
  if(!granting(req)){if(file||upload||taskId)reject('관리자 계정에서만 개발 도구를 사용할 수 있습니다.',403);return null;}
  if(kind==='apply')return commit(prev,taskVersion,ctx,load);
  if(prev?.active || (prev&&prev.version!==taskVersion))toolError('작업이 변경됐습니다. 최신 메시지를 확인합니다.');
  if(kind==='cancel'){
    if(prev?.action==='context.choose')checkChoice(prev,ctx);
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
  const follow=kind==='api_test'||kind==='screen_designer';
  authorize(req,[follow?kind:'db']);
  let calls=[];let source='standard';
  const direct=kind==='list'||kind==='describe'||kind==='count';
  await progress('plan',direct?'업무 DB의 조회 범위를 확인합니다.':'요청에서 필요한 작업과 실행 순서를 정리합니다.');
  if(!paging&&!direct&&(!prev || file || !/(?:조회만|조회\s*전용|테이블만|공개|로그인|필수|선택|\/api\/|길이|열을 추가)/.test(text))){
    try{
      const candidates=follow?[kind]:allowed.filter(name=>name==='controller'||name==='db');
      calls=await planner(text,prev?.kind==='eai'?undefined:prev?.spec,candidates,signal);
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
  const tools=await load('crud');
  let spec,expected;
  {
    await progress('db','업무 DB의 테이블과 열을 확인합니다.');
    const crudText=combined?.crud||text;
    spec=crudSpec(crudText,prev?.spec?.table&&prev.spec.fields?prev.spec:null,calls);
    validateTable(spec.table);
    const info=await tableInfo(spec.table);
    if(info.exists && (!prev?.spec?.fields?.length || prev.spec.table!==spec.table)){
      const saved=tools.getManagedCrud?.(spec.table,info);
      if(saved)spec=crudSpec(crudText,saved,calls);
    }
    if(info.exists&&!spec.fields.length)spec.fields=info.columns.filter(c=>c.name!=='id').map(c=>fieldFor(c.name,c));
    if(!spec.fields.length)return store(prev,{kind:'crud',status:'needs_input',title:spec.table+' · 열 이름이 필요합니다.',
      message:'필요한 열 이름을 입력합니다. 예를 들어 name, price, memo 열을 추가합니다.',source,tools:['db'],spec},req);
    if(combined){
      authorize(req,['transfer']);
      spec=transferSettings(combined.files,spec);
    }
    spec=normalizeCrud(spec);
    if(spec.actions.length)await progress('controller','표준 SQL, 서비스, 컨트롤러와 기존 주소를 대조합니다.');
    expected=await tools.inspectCrud(spec,ctx);
  }
  signal.throwIfAborted();
  if(prev&&plans.get(prev.id)!==prev)toolError('작업 내용이 바뀌었습니다. 최신 계획을 확인합니다.');
  return store(prev,{kind:'crud',status:'ready',tools:getTools(spec),source,spec,expected,
    title:spec.table+' · '+(spec.actions.length?'업무 API':'테이블'),
    message:'아직 변경하지 않았습니다. 자연어로 계획을 수정할 수 있습니다. “진행해”라고 입력하면 적용합니다.'},req);
}

// The server setting governs every conversation. Clients can ask for *more*
// review, never override an administrator's decision to require it.
export const confirmStudioChanges=()=>/^(?:1|true|on|yes)$/i.test(process.env.AIDOT_STUDIO_CONFIRM?.trim()||'');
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
  const review=confirmStudioChanges()||requestIntent(text).review||previous?.status==='ready';
  const task=await supervise(req,text,options);
  if(!task||task.status!=='ready'||review||confirmStudioChanges()||plans.get(task.id)?.expected?.reviewRequired)return task;
  // Mentioning an object after a previous change can yield a valid CRUD draft.
  // The model must not turn a noun phrase or reported speech into permission.
  if(task.kind==='crud'&&!explicitMutation(text))return task;
  const plan=plans.get(task.id);
  if(!plan||plan.version!==task.version||plan.owner!==ownerOf(req))toolError('최신 계획을 다시 확인합니다.');
  // Identical checks, ownership, stale-state protection and lock as the manual path.
  return commit(plan,task.version,{req,services:{},signal:options.signal??AbortSignal.timeout(125000),
    progress:options.progress??(async()=>{})},options.load??loadTools);
}
