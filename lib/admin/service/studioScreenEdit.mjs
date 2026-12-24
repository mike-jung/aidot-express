// Server-owned, replayable drafts. The client only sees a summary, never a
// stored document, project variables, custom functions or the restore snapshot.
import { isDeepStrictEqual } from 'node:util';
import { randomUUID } from 'node:crypto';
import container from '../../../src/core/container.js';
import { aiAssistantEnabled } from '../../../src/core/featureSwitches.mjs';
import { listAvailableControllers, listRegisteredControllers } from '../../../src/core/controllerLoader.js';
import { conflict, digest, fail } from './studioCrudSchema.mjs';
import { commands, targetProject, screenOrdinal, namedScreen } from './studioScreenCommands.mjs';
import { editDocument, screenSummary } from './studioScreenDocument.mjs';
import { replyInEnglish } from './studioLanguage.mjs';
export { screenEditTool, isScreenEdit } from './studioScreenCommands.mjs';

// Keep at most one undo point per session/project and never write customer
// content to the file system. A newer change or server restart invalidates it.
const snapshots = new Map();
const ttl=15*60*1000;
const maxBytes=2*1024*1024;
const owner=ctx=>digest([ctx.req.user.realm,ctx.req.user.id,ctx.req.user.username,ctx.req.user.sid]);
const keyFor=(ctx,id)=>owner(ctx)+':'+id;
function prune() {
  for (const [key,value] of snapshots) if (value.expires<=Date.now()) snapshots.delete(key);
}
function remember(key,entry) {
  prune();
  snapshots.delete(key);
  while(snapshots.size>=64 || [...snapshots.values()].reduce((n,s)=>n+s.bytes,entry.bytes)>16*1024*1024) {
    snapshots.delete(snapshots.keys().next().value);
  }
  snapshots.set(key,{...entry,id:randomUUID(),expires:Date.now()+ttl});
}
function guard(ctx) {
  const user=ctx?.req?.user;
  if(!aiAssistantEnabled() || user?.realm!=='admin' || user.role!=='admin' || ctx.req.viaTicket || user.viaTicket ||
    (user.id==null && !user.username)) fail('AI 작업실에서 관리자 계정으로 로그인해야 화면을 편집할 수 있습니다.',403);
  ctx.signal?.throwIfAborted();
}
function projects(ctx) {
  if(ctx.services?.screenProjectService) return ctx.services.screenProjectService;
  if(!container.has('ScreenProjectService')) fail('화면 디자이너가 준비되지 않았습니다.',503);
  return container.resolve('ScreenProjectService');
}
const design=p=>({config:p.config,layout:p.layout,screens:p.screens});
const revision=p=>digest([Number(p.id),p.name,p.description,p.status,p.vars,design(p)]);
const size=p=>Buffer.byteLength(JSON.stringify(design(p)));
function validProject(p) {
  if(!p || p.status!=='active') conflict('프로젝트가 없거나 삭제되었습니다. 목록을 다시 확인합니다.');
  if(!Array.isArray(p.screens) || !p.config || !p.layout || !Array.isArray(p.vars) ||
      p.screens.some(s=>!s?.id || s.kind==='composite' && (!Array.isArray(s.rows) ||
        s.rows.some(row=>!Array.isArray(row?.widgets)||row.widgets.some(w=>!w?.id || !w.kind))))) {
    fail('프로젝트의 화면 형식을 확인합니다. 원본은 그대로 유지합니다.');
  }
  if(size(p)>maxBytes) fail('화면 구성이 2MB를 초과합니다. 디자이너에서 직접 편집합니다.');
}

export async function listScreenProjects(ctx) {
  guard(ctx);
  const api=projects(ctx);
  const list=[];
  for (const item of await api.listAllBrief()) {
    guard(ctx);
    const p=await api.findById(item.id);
    if (!p || p.status!=='active' || !Array.isArray(p.screens)) continue;
    list.push({projectId:Number(p.id),name:p.name,
      screens:p.screens.map(s=>({screenId:s.id,title:s.title,path:s.path}))});
  }
  guard(ctx);
  return list;
}

function restorePoint(ctx,id,current) {
  prune();
  const saved=snapshots.get(keyFor(ctx,id));
  if (!saved) conflict('복원할 기록이 없습니다. 같은 로그인 세션과 서버에서 최근 15분 이내의 편집만 복원할 수 있습니다.');
  if (saved.afterDigest!==revision(current)) conflict('마지막 편집 이후 프로젝트가 바뀌어 이전 내용을 덮어쓸 수 없습니다.');
  return saved;
}

async function prepare(plan,current,ctx) {
  guard(ctx);
  const en=replyInEnglish(ctx.req,ctx.req.body?.message);
  validProject(current);
  const {projectId,screenId,actions,beforeDigest}=plan;
  if (projectId!==Number(current.id) || beforeDigest!==revision(current)) {
    conflict('검토한 원본이 변경되었습니다. 최신 화면에서 다시 시작합니다.');
  }
  let result,restoreId;
  if (actions.length===1 && actions[0].op==='restore') {
    const prior=restorePoint(ctx,projectId,current);
    restoreId=prior.id;
    const project={...current,...structuredClone(prior.design)};
    const selected=project.screens.find(s=>s.id===prior.screenId)||project.screens[0];
    result={project,selected,bindings:[],warnings:[],operations:en?[
      'Undo the latest screen edit in '+current.name+'.',
      'Restore the previous screen, layout and settings. Business data stays unchanged.',
    ]:[
      current.name+' 프로젝트에서 마지막으로 저장한 화면 편집을 되돌립니다.',
      '설정, 레이아웃과 화면을 이전 상태로 복원합니다. 서버와 DB 업무 데이터는 변경하지 않습니다.',
    ]};
  } else {
    result=editDocument(current,actions,screenId,await listAvailableControllers(),en);
  }
  guard(ctx);
  const {project,selected,operations,warnings,bindings}=result;
  validProject(project);
  const afterDigest=revision(project);
  const spec={projectId,screenId,actions,beforeDigest,afterDigest};
  const fingerprint=digest([owner(ctx),spec,bindings,restoreId]);
  const screen=screenSummary(project,selected);
  if(beforeDigest===afterDigest) warnings.push(en?'These settings already match. No changes are needed.':'이미 같은 설정입니다. 저장된 내용은 변경하지 않습니다.');
  else warnings.push(en?'You can undo the last edit for 15 minutes in the same session, until the server restarts.':
    '같은 로그인 세션과 서버에서 마지막 편집을 15분 동안 복원할 수 있습니다. 서버가 다시 시작되면 복원 기록이 사라집니다.');
  const routes=bindings.map(({method,path})=>({method,path}));
  const preview={spec,screen,operations,warnings,fingerprint,files:[],basePath:screen.route,routes};
  return {preview,project,selected,bindings,restoreId};
}

export async function inspectScreenEdit(input,ctx) {
  guard(ctx);
  await ctx.progress?.('screen_edit','기존 화면과 등록된 API를 확인하고 변경 사항을 비교합니다.');
  if(typeof input?.text!=='string' || !input.text.trim() || input.text.length>4000) fail('화면 편집 요청을 4,000자 이내로 입력합니다.');
  const api=projects(ctx);
  const projectId=targetProject(input,await api.listAllBrief());
  const current=await api.findById(projectId);
  guard(ctx);
  validProject(current);
  const previous=input.previous?.projectId===projectId?input.previous:null;
  const beforeDigest=revision(current);
  const incoming=commands(input);
  const explicitPage=screenOrdinal(input.text);
  const asked=input.inquiry?.kind==='screen'?input.inquiry:null;
  const context=asked&&(Number(asked.id)===projectId || asked.project?.toLowerCase()===current.name?.toLowerCase())?asked:null;
  if(!['addScreen','restore'].includes(incoming[0].op)){
    const supplied=incoming.some(a=>a.op==='selectScreen'||a.screen);
    if(explicitPage&&supplied)fail('화면 번호와 이름 중 한 가지로 대상을 지정합니다.');
    if(!supplied){
      const page=explicitPage;
      const specific=namedScreen(input.text);
      if(page&&specific)fail('화면 번호와 이름 중 한 가지로 대상을 지정합니다.');
      if(page&&!current.screens[page-1])fail('프로젝트의 화면 번호를 확인합니다.',404);
      if(!specific&&!page&&context?.screenId&&!current.screens.some(s=>s.id===context.screenId)){
        conflict('질문한 화면이 없어졌습니다. 편집할 화면을 다시 지정합니다.');
      }
      const target=specific||(page?current.screens[page-1].id:context?.screenId);
      if(target)incoming.unshift({op:'selectScreen',screen:target});
    }
  }
  const draft=previous?.beforeDigest && input.status!=='done' &&
    (input.status==='ready' || !input.status && previous.beforeDigest===beforeDigest && previous.afterDigest!==beforeDigest);
  if (draft && previous.beforeDigest!==beforeDigest) conflict('작성 중인 편집의 원본이 바뀌었습니다. 최신 화면에서 다시 시작합니다.');
  if (draft && (previous.actions[0].op==='restore'||incoming[0].op==='restore')) fail('먼저 진행 중인 편집을 취소하거나 승인합니다.');
  const actions=draft?[...previous.actions,...incoming]:incoming;
  const screenId=draft?previous.screenId:context?context.screenId:
    (input.screen?.projectId===projectId?input.screen.screenId:previous?.selectedId);
  const {preview}=await prepare({projectId,screenId,actions,beforeDigest},current,ctx);
  return preview;
}

function checkRoutes(expected) {
  if(!expected.length) return;
  const controllers=listRegisteredControllers();
  for (const target of expected) {
    const valid=controllers.flatMap(c=>c.routes.filter(r=>r.method.toUpperCase()===target.method &&
      (c.basePath+'/'+r.path).replace(/\/+/g,'/').replace(/\/$/,'')===target.path)
      .map(r=>r.handler===target.handlerName && c.name===target.controllerId &&
        !!r.sse===target.sse && isDeepStrictEqual(target.guard,r.guard)));
    if (valid.length!==1 || !valid[0]) conflict('등록된 API가 변경되었습니다. 연결을 다시 확인합니다.');
  }
}

export async function applyScreenEdit(spec,ctx) {
  guard(ctx);
  const expected=ctx.expected;
  if(!expected?.fingerprint || !isDeepStrictEqual(spec,expected.spec)) conflict('승인할 화면의 최신 변경 내용을 먼저 확인합니다.');
  await ctx.progress?.('screen_edit','승인한 원본을 대조하고 저장한 화면을 다시 읽어 확인합니다.');
  const api=projects(ctx);
  const current=await api.findById(spec.projectId);
  const {preview,project,selected,bindings,restoreId}=await prepare(spec,current,ctx);
  if(preview.fingerprint!==expected.fingerprint) conflict('승인 이후 원본 또는 API가 변경되었습니다. 다시 확인합니다.');
  const changed=spec.beforeDigest!==spec.afterDigest;
  const verify=()=>{
    guard(ctx);
    if (restoreId && restorePoint(ctx,spec.projectId,current).id!==restoreId) conflict('이전 복원 기록이 만료되었습니다.');
    checkRoutes(bindings);
  };
  verify();
  if(changed) {
    const saved=await api.replaceDesign(current,design(project),verify);
    remember(keyFor(ctx,spec.projectId),{design:design(current),screenId:spec.screenId,afterDigest:revision(saved),bytes:size(current)});
  }
  return {...preview,spec:{...preview.spec,selectedId:selected?.id},registered:true,
    screen:screenSummary(project,selected,true),message:changed?'편집한 화면을 저장했습니다. 미리보기에서 확인합니다.':'기존 화면과 같은 설정입니다. 미리보기에서 확인합니다.'};
}
