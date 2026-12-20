import fs from 'node:fs';
import path from 'node:path';
import blocklist from '../../../src/core/blocklist.js';
import {workspaceRoots,writeDirFor} from '../../../src/core/appPaths.js';
import {getAgent} from '../../../src/core/ha/index.js';
import {listRegisteredControllers,unregisterControllerByBasePath,loadSingleControllerFile} from '../../../src/core/controllerLoader.js';
import {getApp} from './ControllerMetaService.js';
import {tableInfo,digest,fail,conflict} from './studioCrudSchema.mjs';
import {getManagedCrud,inspectCrudBundle} from './studioCrud.mjs';
import {codeName,summary} from './studioObserveShared.mjs';
import {check,parseText,read,timestamp} from './studioOperationalCommon.mjs';

// Never treat a human or external block as an AI pause. A restart preserves
// all blocks and intentionally forgets the authority to auto-reload a file.
const paused=new Map(),pending=new Set();
const names=['controllers','services','sqls'];
function inventory() {
  const file=blocklist.BLOCKLIST_FILE;
  const stat=fs.lstatSync(file,{throwIfNoEntry:false});
  if(stat){
    if(!stat.isFile()||stat.nlink!==1||stat.size>1024*1024)conflict('차단 목록 파일의 상태를 확인합니다.');
    const raw=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!names.includes(k)||
      !Array.isArray(raw[k])||raw[k].some(item=>typeof item?.name!=='string'||!item.name.trim())))
      conflict('차단 목록 형식이 올바르지 않습니다.');
  }
  return blocklist.list();
}
export const blocked=read('blocked','차단된 업무 모듈','업무 모듈 차단 목록을 보여 줘','List blocked business modules',
  /^(?:(?:업무\s*모듈\s*)?차단\s*목록(?:을)?\s*(?:보여|알려|조회해|확인해)\s*(?:줘|주세요)?|(?:show|list) blocked (?:business )?modules)$/i,
  ['BlocklistController','list'],()=> {
    const all=inventory();
    const rows=names.flatMap(kind=>all[kind].map(r=>({kind,name:codeName(r.name),sinceUtc:timestamp(r.at)})));
    return summary('현재 서버에서 차단된 모듈 '+rows.length+'건입니다. 사유와 담당 계정은 제외합니다.',rows);
  });
function target(text,resume){
  const t=parseText(text);
  const m=(resume?
    /^(?:([a-z][a-z0-9_]{0,46})\s*(?:컨트롤러|콘트롤러)(?:를|의)?\s*(?:다시\s*시작|재개|차단을?\s*해제)해\s*(?:줘|주세요)?|resume (?:the )?([a-z][a-z0-9_]{0,46}) controller)$/i:
    /^(?:([a-z][a-z0-9_]{0,46})\s*(?:컨트롤러|콘트롤러)(?:를)?\s*(?:일시\s*중지|차단)해\s*(?:줘|주세요)?|pause (?:the )?([a-z][a-z0-9_]{0,46}) controller)$/i).exec(t);
  return m&&(m[1]||m[2]);
}
function authorize(ctx,resume) {
  check(ctx,['BlocklistController',resume?'unblock':'block']);
  const agent=getAgent();
  if(!agent.isActive()||agent.status().enabled!==false)conflict('단독 서버에서만 업무 API를 일시 중지하거나 재개합니다.');
  if(!getApp())fail('업무 API 서버를 확인합니다.',503);
}
function unchanged(condition) {
  if(!condition)conflict('작업실 생성 기록, 차단 목록 또는 요청 주소가 변경되었습니다. 컨트롤러 화면에서 확인합니다.');
}
function sourceStamp(root,files) {
  const stamps=[];
  for(const name of files){
    const file=path.resolve(root,name);
    unchanged(file.startsWith(root+path.sep));
    for(let dir=path.dirname(file);;dir=path.dirname(dir)){
      unchanged(fs.lstatSync(dir).isDirectory());
      if(dir===path.dirname(dir))break;
    }
    const stat=fs.lstatSync(file);
    unchanged(stat.isFile()&&stat.nlink===1&&stat.size<=524288);
    stamps.push([file,digest(fs.readFileSync(file,'utf8'))]);
  }
  return digest(stamps);
}
function currentRoutes() {
  return [...listRegisteredControllers(),...(globalThis.__legacyControllers??[])].map(r=>[r.basePath,r.file,r.name,r.routes]);
}
async function preparation(ctx,resume) {
  authorize(ctx,resume);
  const table=target(ctx.text,resume);
  if(!table)fail('컨트롤러에 연결된 테이블 이름을 지정합니다.');
  const info=await tableInfo(table);
  const spec=getManagedCrud(table,info);
  if(!spec?.actions?.length||spec.realtime||spec.fileTransfer)
    conflict('작업실에서 생성한 표준 업무 API만 지원합니다. 실시간 알림이나 파일 전송이 있는 컨트롤러는 직접 점검합니다.');
  let item=paused.get(table);
  if(!resume){
    const check=await inspectCrudBundle(spec,{signal:ctx.signal,requireLive:true});
    const live=listRegisteredControllers().find(x=>x.basePath===check.basePath);
    unchanged(live?.file&&live.name&&check.files.length===5);
    const root=path.dirname(writeDirFor('controllers',{create:false}));
    const files=[...check.files.map(f=>f.path),'.studio-crud/'+table+'.json'];
    unchanged(workspaceRoots().includes(root)&&files.some(f=>path.resolve(root,f)===live.file));
    item={table,root,files,source:sourceStamp(root,files),name:live.name,file:live.file,basePath:live.basePath,
      routes:digest(live.routes),count:live.routes.length,db:digest(info),spec:digest(spec)};
  }else{
    unchanged(item&&digest(info)===item.db&&digest(spec)===item.spec&&workspaceRoots().includes(item.root));
    unchanged(item.source===sourceStamp(item.root,item.files)&&item.remaining===digest(currentRoutes()));
  }
  authorize(ctx,resume);
  const all=inventory();
  const entries=all.controllers.filter(r=>r.name===item.name);
  if(resume)unchanged(entries.length===1&&digest(entries[0])===item.block);
  else unchanged(!entries.length&&!paused.has(table));
  const snapshot=digest([item,digest(all),currentRoutes()]);
  return {item,plan:{spec:{table,resume},fingerprint:snapshot,
    message:resume?'승인하면 검증한 원본을 다시 등록합니다.':'승인하면 새 요청을 차단합니다. 서버 재시작 후에도 차단됩니다.',
    rows:[{컨트롤러:item.name,주소:item.basePath,관련API:item.count,변경:resume?'재개':'일시 중지',접근:spec.access==='public'?'공개':'인증 필요'}],
    warnings:resume?[]:['작업실에서 다시 열려면 이 서버를 재시작하기 전에 재개를 요청합니다. 재시작한 경우 컨트롤러 화면에서 직접 확인합니다.']}};
}
function recheck(ctx,item,resume,plan) {
  authorize(ctx,resume);
  unchanged(plan.fingerprint===digest([item,digest(inventory()),currentRoutes()])&&sourceStamp(item.root,item.files)===item.source);
}
function pause(ctx,item,plan) {
  recheck(ctx,item,false,plan);
  const record=blocklist.block('controllers',item.name,{reason:'AI Studio pause',by:ctx.req.user.username||'-'});
  if(!unregisterControllerByBasePath(getApp(),item.basePath,item.file)){
    blocklist.unblock('controllers',item.name);
    conflict('업무 API를 찾을 수 없어 일시 중지를 취소했습니다.');
  }
  paused.set(item.table,{...item,block:digest(record),remaining:digest(currentRoutes())});
}
async function resumeApi(ctx,item,plan) {
  recheck(ctx,item,true,plan);
  const previous=blocklist.blockInfo('controllers',item.name);
  unchanged(blocklist.unblock('controllers',item.name));
  try{
    await loadSingleControllerFile(getApp(),item.file,{verifyRegistration(){
      authorize(ctx,true);
      const live=listRegisteredControllers().filter(x=>x.basePath===item.basePath);
      return live.length===1&&live[0].name===item.name&&live[0].file===item.file&&digest(live[0].routes)===item.routes&&
        sourceStamp(item.root,item.files)===item.source&&!inventory().controllers.some(x=>x.name===item.name);
    }});
    paused.delete(item.table);
  }catch{
    if(!inventory().controllers.some(x=>x.name===item.name)){
      const restored=blocklist.block('controllers',item.name,{reason:previous.reason,by:previous.by});
      item.block=digest(restored);
    }
    conflict('등록 검증에 실패해 차단을 유지합니다. 컨트롤러 화면에서 확인합니다.');
  }
}
async function run(ctx,resume,approved) {
  const key=target(ctx.text,resume);
  if(pending.has(key))conflict('같은 업무 API 작업이 진행 중입니다.');
  pending.add(key);
  try{
    const {item,plan}=await preparation(ctx,resume);
    if(!approved)return plan;
    unchanged(approved.fingerprint===plan.fingerprint&&digest(approved.spec)===digest(plan.spec));
    if(resume)await resumeApi(ctx,item,plan);
    else pause(ctx,item,plan);
    return {rows:plan.rows,message:resume?'업무 API를 다시 등록하고 요청 주소와 권한을 확인했습니다.':'이 서버에서 해당 업무 API의 새 요청을 차단했습니다.'};
  }catch(error){
    ctx.signal?.throwIfAborted();
    if(error.studio)throw error;
    fail('업무 API 작업을 완료하지 못했습니다. 컨트롤러와 차단 목록을 확인합니다.',503);
  }finally{pending.delete(key);}
}
function command(resume) {
  return Object.freeze({
    id:resume?'operational.resume':'operational.pause',reviewRequired:true,
    label:resume?'업무 컨트롤러 재개':'업무 컨트롤러 일시 중지',
    example:resume?'product 컨트롤러를 재개해 줘':'product 컨트롤러를 일시 중지해 줘',
    exampleEn:resume?'Resume product controller':'Pause product controller',
    available:()=>getAgent().status().enabled===false,
    match:text=>!!target(text,resume),
    inspect:ctx=>run(ctx,resume),apply:(ctx,approved)=>run(ctx,resume,approved)
  });
}
export const lifecycle=[blocked,command(false),command(true)];
