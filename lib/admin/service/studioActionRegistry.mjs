// The registry owns dispatch. No client, model, or route metadata chooses an HTTP verb or arbitrary function.
import {createHash} from 'node:crypto';
import {channel} from 'node:diagnostics_channel';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {studioTools,licensedStudio} from './studioAccess.mjs';
import {actions as security} from './studioSecurityQuestions.mjs';
import {actions as features} from './studioFeatureQuestions.mjs';
import {guideAction} from './studioProductGuide.mjs';
import {capabilityScope,withCapabilityQuestions} from './studioCapabilitiesGuide.mjs';
import {actions as navigation} from './studioNavigation.mjs';
import {actions as observe,liveInspection} from './studioObserve.mjs';
import {actions as settings} from './studioSettings.mjs';
import {actions as designerQuestions} from './studioDesignerQuestions.mjs';
import {actions as tester} from './studioTestQuestions.mjs';
import {actions as questions} from './studioFieldQuestion.mjs';
import {actions as identity} from './studioIdentity.mjs';
import {parseIdentityCommand} from './studioIdentityCommands.mjs';
import {actions as tls} from './studioTls.mjs';
import {actions as operational} from './studioOperational.mjs';
import {actions as accounts} from './studioAccounts.mjs';
import {actions as scenarios} from './studioScenario.mjs';
import {requestIntent} from './studioIntent.mjs';
import {suggestRead} from './studioReadRouter.mjs';

const failure=(message,status=409)=>{throw Object.assign(Error(message),{studio:true,status});};
const audit=channel('aidot.studio.action');
export function recordAction(req,action,state,start,code){
  // No free text, row values, login names, file contents or tokens on the audit channel.
  const event={action,state,elapsedMs:Date.now()-start,code:Number.isInteger(code)?code:undefined,
    actor:Number.isSafeInteger(req.user?.id)?req.user.id:undefined};
  audit.publish(event);
  if(req.log?.info)req.log.info('[studio] '+JSON.stringify(event));
}

const development=[
  ['db','업무 DB','업무 테이블 목록을 보여 줘','List business tables'],
  ['controller','업무 API 생성','product 테이블에 name, price, memo 열을 만들고 CRUD 컨트롤러를 만들어 줘. 계획만 보여 줘.','Create a product CRUD controller with name, price and memo. Plan only.'],
  ['api_test','API 테스트','GET /api/product','GET /api/product'],
  ['screen_designer','화면 생성','/api/product 목록을 보여 주는 Vue 화면을 만들어 줘. 계획만 보여 줘.','Create a Vue screen for /api/product. Plan only.'],
  ['screen_edit','화면 프로젝트','화면 프로젝트 목록을 보여 줘','List screen projects'],
  ['transfer','파일 전송과 알림','product에 파일 전송과 SSE를 추가해 줘. 계획만 보여 줘.','Enable file transfer and SSE on product. Plan only.'],
  ['source_edit','소스 변경','product SQL의 조회 순서를 가격 오름차순으로 바꿔 줘. 계획만 보여 줘.','Change the sort order in sql/product.sql to price ascending. Plan only.'],
  ['screen_edit','화면 편집','이 화면의 제목을 “제품 관리”로 바꿔 줘. 계획만 보여 줘.','Rename this screen to “Product management”. Plan only.'],

];
export function register(items){
  const map=new Map();
  for(const item of items){
    if(typeof item.id!=='string'||!/^[a-z]+\.[A-Za-z0-9_-]+$/.test(item.id)||map.has(item.id)||
      !item.label||!item.example||typeof item.match!=='function'||
      !(typeof item.run==='function'?!item.inspect&&!item.apply:typeof item.inspect==='function'&&typeof item.apply==='function'))
      throw Error('Invalid or duplicate studio action '+item.id);
    if(item.workflowKind&&(!item.run||!Object.hasOwn(workflows,item.workflowKind)))throw Error('Invalid protected form '+item.id);
    const advanced=item.id.startsWith('manage.')||['settings.operations','settings.operation'].includes(item.id);
    map.set(item.id,Object.freeze({...item,advanced,mode:item.workflowKind?'form':item.link?'open':item.inspect?'write':'read'}));
  }
  return map;
}
// A bounded diagnostic workflow. Each step retains its own entitlement checks,
// including log-view rights. No raw data is passed from one adapter to another.
const diagnosis={
  id:'diagnose.server',label:'서버 종합 점검',example:'서버 종합 점검을 해 줘',exampleEn:'Run a server health report',
  match:t=>/^(?:(?:서버|시스템)\s*(?:종합|전체|통합)\s*(?:상태\s*)?(?:점검|진단)(?:을|해)?\s*(?:해\s*)?(?:줘|주세요)?|(?:run|show) (?:a )?server health report)[.!]?$/i.test(t.trim()),
  async run(ctx){
    const rows=[],warnings=[];
    for(const id of ['health','metrics','alerts','performance','jobs','logs']){
      const step=observe.find(x=>x.id==='observe.'+id);
      if(!allowed(step))continue;
      ctx.signal.throwIfAborted();
      verify(ctx.req,step);
      await ctx.progress?.('console',step.label);
      try{
        const result=await step.run({...ctx,text:step.example});
        rows.push({점검:step.label,결과:result.message,요약:result.rows?.length?result.rows.slice(0,2).map(row=>Object.entries(row).map(([k,v])=>k+' '+String(v).slice(0,64)).join(' · ')).join(' / '):'표시할 항목 없음'});
      }catch{
        ctx.signal.throwIfAborted();
        warnings.push(step.label+' 정보를 확인하지 못했습니다.');
      }
    }
    if(!rows.length)failure('점검 결과가 없습니다. 수집 상태와 조회 권한을 확인합니다.',503);
    return {rows,warnings,message:'서버 점검 '+rows.length+'개 항목을 조회했습니다. 세부 결과는 각 항목의 이름으로 요청합니다.'};
  }
};
// The planner cannot select a component, endpoint, path or arbitrary form data.
const workflows=Object.freeze({identity:'identity.',tls:'tls.',recovery:'manage.',license:'manage.'});
export function formDescriptor(item,value){
  if(!item.workflowKind)return;
  const kind=item.workflowKind;
  if(!Object.hasOwn(workflows,kind)||!item.id.startsWith(workflows[kind])||value?.kind!==kind||
    typeof value.action!=='string'||!/^[A-Za-z][A-Za-z0-9_-]{0,56}$/.test(value.action))
    failure('등록된 작업과 입력 양식이 다릅니다.',409);
  const suffix=value.action[0].toUpperCase()+value.action.slice(1);
  const expected={identity:'identity.'+value.action,tls:'tls.'+value.action,
    recovery:'manage.asset'+suffix,license:'manage.license'+suffix};
  if(item.id!==expected[kind])failure('검토한 작업과 보안 양식이 다릅니다.');
  const descriptor={kind,action:value.action};
  if(kind==='identity'){
    if(typeof value.secure!=='boolean')failure('계정 입력 작업을 확인합니다.',409);
    descriptor.secure=value.secure;
    if(value.id!==undefined){
      if(typeof value.id!=='string'||!/^[1-9]\d{0,14}$/.test(value.id))failure('계정 번호를 확인합니다.',400);
      descriptor.id=value.id;
    }
    if(value.realm!==undefined){
      if(!['admin','user'].includes(value.realm))failure('계정 영역을 확인합니다.',400);
      descriptor.realm=value.realm;
    }
  }
  return descriptor;
}
const common=[diagnosis,withCapabilityQuestions(guideAction(catalog),catalog),...security,...features,...designerQuestions,...tester,...questions,...identity,...tls,...operational,...navigation,...settings,...accounts,...scenarios,...observe];
const standard=register(common);
let full, interfaces;
async function definitions(req){
  const tools=studioTools(req);
  if(!tools.includes('console'))return new Map();
  if(!licensedStudio())return standard;
  let choices=standard;
  if(tools.includes('enterprise_ops')){
    full??=Promise.all([import('./enterprise/studioManage.mjs'),import('./enterprise/studioContinuity.mjs'),
      import('./enterprise/studioRecovery.mjs'),import('./enterprise/studioDataRecovery.mjs'),import('./enterprise/studioAdministration.mjs'),
      import('./enterprise/studioMoreTools.mjs'),import('./enterprise/studioReviewQuestions.mjs')])
    .then(items=>register([...common,...items.flatMap(x=>x.actions)]));
    choices=await full;
  }
  // Development tools are enabled by the EAI generator grant. They do not
  // implicitly grant operational access (HA, system settings, etc.).
  if(tools.includes('eai_controller')){
    interfaces??=Promise.all([import('./enterprise/studioEaiQuestions.mjs'),import('./enterprise/studioEaiLifecycle.mjs'),import('./enterprise/studioEaiTest.mjs')])
      .then(parts=>parts.flatMap(p=>p.actions));
    const entries=(await interfaces).map(item=>({...item,eai:true,enterpriseOnly:true,
      id:tools.includes('enterprise_ops')?item.id:item.id.replace(/^manage\.eai/,'eai.')}));
    choices=new Map([...choices,...register(entries)]);
  }
  const {enterpriseAiCapabilities}=await import('../../../src/core/mci/aiChoice.js');
  if(enterpriseAiCapabilities(req).mciLabEnabled)return choices;
  const filtered=new Map(choices);
  filtered.delete('open.integration-assistant');
  if(filtered.has('manage.lab')&&(await import('../../../src/core/mci/labAccess.js')).labEnabled())filtered.delete('manage.lab');
  return filtered;
}
const allowed=item=>item&&(!item.available||item.available());
function verify(req,item){
  const tools=studioTools(req);
  if(!tools.includes('console')||!allowed(item)||item.eai&&!tools.includes('eai_controller')||item.advanced&&!tools.includes('enterprise_ops'))
    failure('계정 권한과 기능 설정을 다시 확인합니다.',403);
  assertAdminOperation('AiStudioController','stream');
}
export async function catalog(req,{standby=false}={}){
  const all=await definitions(req),tools=studioTools(req);
  if(!tools.includes('console'))return [];
  const list=Array.from(all.values()).filter(allowed).map(({id,label,example,exampleEn,mode,advanced,enterpriseOnly})=>
    ({id,label,example,exampleEn,mode,tier:advanced||enterpriseOnly?'enterprise':'common'}));
  const extras=licensedStudio()?(await import('./enterprise/studioCatalog.mjs')).enterpriseExamples:[];
  for(const [index,[tool,label,example,exampleEn]] of [...development,...extras].entries()){
    if(tools.includes(tool))list.push({id:'develop.'+tool+'-'+index,mode:'develop',label,example,exampleEn,
      tier:index>=development.length?'enterprise':'common'});
  }
  if(standby)return list.filter(item=>item.id.startsWith('develop.enterprise_ops-')&&
    /이중화|장애 전환/.test(item.label)).map(item=>({...item,mode:'read'}));
  return list;
}
const dangerous=/비밀\s*(?:키|번호)|암호\s*값|토큰\s*[:=]|api[-_ ]?key\s*[:=]|password\b|bearer\s|private key|credential|access[_-]?token|(?:^|\s)(?:ssh|powershell|curl|cmd\.exe)\s|-----BEGIN /i;
const external=/(?:배포|\bdeploy(?:ment)?\b|원격|다른\s*(?:서버|PC)|\bremote\b|(?:로컬|서버|이)\s*(?:pc|컴퓨터|명령)|local pc)/i;
export async function resolveAction(text,ctx,{infoOnly,kind,previous}){
  if(typeof text!=='string'||!text||text.length>1200)return;
  const all=await definitions(ctx.req);
  if(!all.size)return;
  const input=text.trim();
  if(dangerous.test(input)&&!parseIdentityCommand(input)&&!/^비밀번호 변경 (메뉴|설정) 열어 줘[.!]?$/.test(input))
    failure('비밀번호와 인증값은 대화에 넣지 않습니다. 해당 설정 화면에서 입력합니다.',400);
  if(requestIntent(input).blocked){
    failure('변경하거나 실행한 작업이 없습니다.',400);
  }
  // An exact interface operation wins over a generic API, guide or file tool.
  const scoped=[...all.values()].filter(item=>item.eai&&(!infoOnly||item.mode==='read')&&
    item.match(input,ctx.previousInquiry));
  if(scoped.length>1)failure('EAI 작업은 한 번에 하나씩 요청합니다.',400);
  if(scoped.length){verify(ctx.req,scoped[0]);return scoped[0];}
  // Match the narrowly typed security actions before general review questions.
  for(const item of all.values()){
    if(!item.id.startsWith('manage.review')||item.id==='manage.review'||item.id==='manage.reviewQuestion')continue;
    if(item.match(input)){verify(ctx.req,item);return item;}
  }
  const review=all.get('manage.reviewQuestion');
  if(review?.match(input,ctx.previousInquiry)){verify(ctx.req,review);return review;}
  const posture=all.get('inspect.security');
  if(posture?.match(input)){verify(ctx.req,posture);return posture;}
  // A question about examples in AI Studio is not an inquiry about its enable flag.
  if(capabilityScope(input)){
    const available=all.get('help.guide');verify(ctx.req,available);return available;
  }
  const feature=all.get('inspect.feature');
  if(feature?.match(input)){verify(ctx.req,feature);return feature;}
  // Prefer the selected project and concrete tester fields over a how-to article.
  for(const id of ['inspect.screen','tester.code']){
    const specific=all.get(id);
    if(specific?.match(input,ctx.previousInquiry)){verify(ctx.req,specific);return specific;}
  }
  const guide=all.get('help.guide');
  if(guide?.match(input)){verify(ctx.req,guide);return guide;}
  const nav=navigation.find(it=>it.match(input));
  if(nav){const active=all.get(nav.id);verify(ctx.req,active);return active;}
  for(const id of ['manage.supportStatus','manage.eaiRoutes','manage.eaiPool','manage.replicaStatus','manage.haCompare']){
    const precise=all.get(id);
    if(precise?.match(input)){verify(ctx.req,precise);return precise;}
  }
  if(external.test(input)||(['remote_pc','deploy'].includes(previous)&&/(?:그\s*서버|거기|같은\s*서버)/.test(input)))return;
  for(const item of tester)if(item.match(input)){const active=all.get(item.id);verify(ctx.req,active);return active;}
  const live=liveInspection(input,ctx.previousInquiry);
  if(live){const active=all.get('observe.'+live);verify(ctx.req,active);return active;}
  const question=questions.find(it=>it.match(input,ctx.priorQuestion));
  if(question){const active=all.get(question.id);verify(ctx.req,active);return active;}
  if(diagnosis.match(input))return all.get(diagnosis.id);
  const matches=[];
  for(const item of all.values())if(!item.eai&&item.mode!=='open'&&(!infoOnly||item.mode==='read')&&item.match(input))matches.push(item);
  // A specific request for one subject takes precedence over generic summaries.
  if(matches.some(it=>it.workflowKind||it.id.startsWith('operational.'))){
    for(let i=matches.length-1;i>=0;i--)
      if(matches[i].id.startsWith('observe.')||matches[i].id==='accounts.admin'||matches[i].id==='accounts.api')matches.splice(i,1);
  }
  if(matches.some(it=>it.id==='operational.renameScenario')){
    const index=matches.findIndex(it=>it.id==='scenario.detail');
    if(index>=0)matches.splice(index,1);
  }
  if(matches.length>1)failure('여러 작업이 겹칩니다. 한 번에 한 가지씩 요청합니다. '+matches.map(x=>x.label).join(', '),400);
  if(matches.length===1){verify(ctx.req,matches[0]);return matches[0];}
  if(/^(?:(?:AI\s*작업실에서?)?\s*(?:가능한|지원하는|사용 가능한)\s*(?:작업|도구|기능)(?:\s*목록)?(?:을|를)?\s*(?:보여|알려)?\s*(?:줘|주세요)?|list (?:available )?(?:tools|actions))[.!?]?$/i.test(input)){
    if(/^list /i.test(input))return {id:'intent.help',label:'Available actions',run:async()=>({message:'Examples for this account and server.',rows:(await catalog(ctx.req)).map(it=>({Action:it.id,Example:it.exampleEn||it.example}))})};
    return {id:'intent.help',label:'가능한 작업',run:async()=>({message:'현재 계정에서 사용할 수 있는 요청 예시입니다.',
      rows:(await catalog(ctx.req)).map(it=>({작업:it.label,예시:it.example}))})};
  }
  // A small, local, read-only choice set. No write or privileged tool can be proposed here.
  if(kind==='chat'&&!infoOnly&&!ctx.req.body?.taskId)return suggestRead(input,[...all.values()].filter(allowed),ctx.signal);
}
function publicResult(value){
  // Individual adapters project safe fields before returning. Disallow opaque request/response objects.
  if(!value||typeof value.message!=='string'||(value.rows!==undefined&&!Array.isArray(value.rows)))
    failure('작업 결과의 형식을 확인하지 못했습니다.',502);
  const {message,rows,warnings,operations}=value;
  const view={message,rows,warnings,operations};
  if(Buffer.byteLength(JSON.stringify(view))>131072)failure('결과가 너무 큽니다. 조회 범위를 좁혀 주세요.',413);
  return view;
}
export async function executeAction(item,ctx){
  verify(ctx.req,item);ctx.signal.throwIfAborted();
  const output=await item.run(ctx);
  const view=publicResult(output);
  // Keep the resolved identity private. Ordinal selections can change after a reorder.
  if(item.id==='inspect.screen'&&Number.isSafeInteger(output.scope?.id)&&output.scope.id>0){
    view.scope={id:output.scope.id};
    const id=output.scope.screenId;
    if(typeof id==='string'&&/^[a-z0-9_-]{1,100}$/i.test(id))view.scope.screenId=id;
  }
  if((item.eai||item.id==='manage.eaiRoutes')&&output.scope?.kind==='eai'){
    const {target,field,direction,choices}=output.scope;
    view.scope={kind:'eai',target,field,direction,choices:choices?.slice(0,100)};
  }
  if(item.workflowKind)view.workflow=formDescriptor(item,output.workflow);
  verify(ctx.req,item);
  return item.link?{...view,link:item.link}:view;
}
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
export async function inspectAction(item,ctx){
  verify(ctx.req,item);
  const plan=await item.inspect(ctx);
  if(!plan?.spec||!plan.fingerprint)failure('변경 대상과 현재 상태를 확인할 수 없습니다.');
  verify(ctx.req,item);
  // Freeze the original referent for follow-up phrases. Only server-owned
  // context may resolve 'it', even when the action is later approved.
  const inquiry=item.eai&&ctx.previousInquiry?.kind==='eai'?structuredClone(ctx.previousInquiry):undefined;
  return {...publicResult(plan),inquiry,instruction:ctx.text,request:structuredClone(plan),signature:digest(plan),
    reviewRequired:Boolean(item.reviewRequired||plan.reviewRequired),preparedAt:Date.now()};
}
export async function commitAction(id,ctx,expected){
  const item=(await definitions(ctx.req)).get(id);
  verify(ctx.req,item);
  if(item.maxAgeMs && (!Number.isSafeInteger(expected?.preparedAt)||Date.now()-expected.preparedAt>item.maxAgeMs))
    failure('승인 기한이 지났습니다. 현재 상태를 다시 확인합니다.');
  if(item.id==='manage.handoff'&&Date.now()-expected?.preparedAt>60000)failure('인계 검토 후 60초가 지났습니다. 현재 상태를 다시 확인합니다.');
  if(!item.apply||!expected||digest(expected.request)!==expected.signature||!item.match(expected.instruction,expected.inquiry))
    failure('검토한 작업과 현재 적용할 내용이 일치하지 않습니다.');
  const current={...ctx,text:expected.instruction,previousInquiry:expected.inquiry};
  const fresh=await item.inspect(current);
  if(fresh.fingerprint!==expected.request.fingerprint||digest(fresh.spec)!==digest(expected.request.spec))
    failure('검토한 이후 설정 또는 대상이 변경되었습니다. 새 계획에서 확인합니다.');
  ctx.signal.throwIfAborted();
  verify(ctx.req,item);
  return publicResult(await item.apply(current,structuredClone(expected.request)));
}
