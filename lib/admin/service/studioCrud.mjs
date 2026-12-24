// A bounded, deterministic Studio tool. Plans contain no executable model output,
// database credentials, record values or absolute file names.
import fs from 'node:fs';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import db from '../../../src/database/appDb.js';
import {writeDirFor,workspaceRoots,existingDirs} from '../../../src/core/appPaths.js';
import {isBlocked} from '../../../src/core/blocklist.js';
import {loadSingleServiceFile,loadSingleControllerFile,listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import container from '../../../src/core/container.js';
import sqlRegistry,{SqlRegistry} from '../../../src/core/sqlLoader.js';
import {getApp} from './ControllerMetaService.js';
import {markLoaded} from './WorkspaceLoadService.js';
import {managedFileRoutes,generateControllerCode,generateServiceCodeStandalone,generateSqlFromTable} from './codeGenerator.js';
import {metaPathFor} from './metaStorage.js';
import {normalizeCrud,tableInfo,planTable,verifyTable,digest,fail,conflict} from './studioCrudSchema.mjs';
import {transferChannel,transferCode,transferRoutes} from './studioTransferCode.mjs';
import sseHub from '../../../src/core/sse.js';
import {paginationShape,pagedSql,pagedCode} from './studioPagination.mjs';

const catalog={
  list:['get','/','list','list','findAll'],
  get:['get','/:id','getById','get','findById'],
  create:['post','/','create','create','insert'],
  update:['put','/:id','update','update','update'],
  delete:['delete','/:id','remove','remove','deleteById']
};
const same=(a,b)=>path.resolve(a)===path.resolve(b);
const different=()=>conflict('미리보기 이후 업무 DB 또는 파일이 변경됐습니다. 다시 확인한 뒤 적용합니다.');
const stop=signal=>{if(signal?.aborted)fail('작업을 취소했습니다.',409);};
const json=obj=>JSON.stringify(obj,null,2)+'\n';
function names(spec) {
  const stem=spec.table.split('_').map(s=>s[0].toUpperCase()+s.slice(1)).join('');
  const basePath='/api/'+spec.table;
  const service=stem+'Service',controller=stem+'Controller';
  const sqldir=writeDirFor('sql',{create:false});
  const root=path.dirname(sqldir);
  if (!workspaceRoots().some(w=>same(w,root)))conflict('설정에서 쓰기 가능한 업무 작업 폴더를 먼저 지정합니다.');
  const svcdir=writeDirFor('services',{create:false}),ctldir=writeDirFor('controllers',{create:false});
  if(!same(path.dirname(svcdir),root)||!same(path.dirname(ctldir),root))conflict('SQL, 서비스, 컨트롤러의 작업 폴더가 서로 다릅니다.');
  const sqlFile=path.join(sqldir,spec.table+'.sql');
  const serviceFile=path.join(svcdir,service+'.js'),controllerFile=path.join(ctldir,controller+'.js');
  const owner=path.join(root,'.studio-crud',spec.table+'.json');
  if(spec.actions.length)for (const file of [sqlFile,serviceFile,controllerFile])safeParents(file);
  return {root,controller,service,basePath,owner,sqlFile,serviceFile,controllerFile};
}
function safeParents(file) {
  for(let d=path.dirname(file);;d=path.dirname(d)){
    const st=fs.lstatSync(d,{throwIfNoEntry:false});
    if (st && (st.isSymbolicLink()||!st.isDirectory())) conflict('작업 폴더에 바로 가기 또는 잘못된 경로가 있습니다.');
    if(path.dirname(d)===d)break;
  }
}
function read(file) {
  safeParents(file);
  const st=fs.lstatSync(file,{throwIfNoEntry:false});
  if(!st)return null;
  if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1||st.size>512*1024)conflict('일반 파일만 작업할 수 있습니다.');
  return fs.readFileSync(file,'utf8');
}
const relative=(n,file)=>path.relative(n.root,file).split(path.sep).join('/');
function ownership(n,info,table) {
  const raw=read(n.owner);
  if(raw===null)return {raw,record:null};
  let record;
  try {record=JSON.parse(raw);}catch {conflict('작업실 생성 기록을 읽지 못했습니다. 원본은 유지합니다.');}
  if(record?.format!==1 || record.databaseKey!==info.databaseKey || record.spec?.table!==table ||
    typeof record.ownsTable!=='boolean' || !record.files || typeof record.files!=='object' ||
    Array.isArray(record.files) || digest(normalizeCrud(record.spec))!==digest(record.spec))
    conflict('작업실 생성 기록과 연결된 업무 DB가 다릅니다.');
  const required=record.spec.actions.length?
    [n.sqlFile,n.serviceFile,metaPathFor(n.serviceFile),n.controllerFile,metaPathFor(n.controllerFile)]:[];
  if (required.length!==Object.keys(record.files).length ||
    required.some(f=>!/^[a-f0-9]{64}$/.test(record.files[relative(n,f)])))
    conflict('생성한 파일의 기록이 올바르지 않습니다.');
  return {raw,record};
}

// The boot loader also discovers nested service and controller files. Do not shadow
// one just because it has not been imported into the live registry yet.
function* candidates(dir,kind) {
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    const file=path.join(dir,item.name);
    if(item.isDirectory() && kind!=='sql' && item.name!=='meta') yield* candidates(file,kind);
    else if ((kind==='sql'?/\.sql$/i:/\.(?:m?js|ts)$/i).test(item.name)) yield file;
  }
}
function collisions(spec,n,record,staged=false) {
  const owned=!!record?.spec.actions?.length;
  if(!spec.actions.length&&!owned)return;
  if(!spec.actions.length)conflict('기존 API를 유지하려면 사용할 API 작업을 함께 지정합니다.');
  if(!getApp())fail('API를 등록할 서버가 준비되지 않았습니다.',503);
  const targets=[
    ['controllers',n.controller,n.controllerFile],['services',n.service,n.serviceFile],['sql',spec.table,n.sqlFile]
  ];
  for(const [kind,key,target] of targets){
    if(isBlocked(kind==='sql'?'sqls':kind,key))conflict('차단된 파일은 작업실에서 변경할 수 없습니다.');
    for(const dir of existingDirs(kind)) {
      for(const file of candidates(dir,kind)){
        if(path.parse(file).name.toLowerCase()!==key.toLowerCase())continue;
        if(!(owned||staged) || !same(target,file))conflict('이미 사용 중인 파일입니다. 원본이 유지되도록 다른 테이블 이름을 선택합니다.');
      }
    }
  }
  if(container.list().some(k=>String(k).toLowerCase()===n.service.toLowerCase()&&(!owned||k!==n.service)) ||
    sqlRegistry.listFiles().some(x=>x.name.toLowerCase()===spec.table&&(!owned||x.name!==spec.table)))
    conflict('다른 서비스 또는 SQL이 이 이름을 사용 중입니다.');
  for (const other of [...listRegisteredControllers(),...(globalThis.__legacyControllers??[])]) {
    if (owned && other.file && same(other.file,n.controllerFile) && other.name===n.controller && other.basePath===n.basePath)continue;
    const base=String(other.basePath??'').replace(/\/+$/,'').toLowerCase();
    if(String(other.name).toLowerCase()===n.controller.toLowerCase() || base===n.basePath || base.startsWith(n.basePath+'/'))
      conflict('다른 컨트롤러가 이 이름이나 주소를 사용 중입니다.');
    for(const route of (other.routes??[])){
      const full=(base+'/'+(route.path??'')).replace(/\/+/g,'/').toLowerCase();
      const parts=full.split('/').filter(Boolean);
      if(parts[0]==='api'&&parts[1] && (parts[1]===spec.table || /^[:*]/.test(parts[1])))
        conflict('기존 요청 주소와 겹칩니다. 다른 테이블 이름을 지정합니다.');
    }
  }
}

function codeFor(spec,n,info) {
  const files=new Map(),routes=[];
  if (!spec.actions.length)return {files,routes};
  const methods=[],queries=new Set();
  const auth=spec.access==='auth';
  for(const action of spec.actions) {
    const [method,route,type,handlerName,sql]=catalog[action];
    methods.push(type);
    queries.add(sql);
    routes.push({method,path:route,type,handlerName,auth,roles:[]});
  }
  const description='AI 작업실 · '+spec.table;
  if(spec.pagination){
    routes.unshift({method:'get',path:'/paged',type:'listPaged',handlerName:'listPaged',auth,roles:[]});
    methods.push({type:'listPaged',sqlQueryName:'findPaged'});
    queries.add('findPaged');
  }
  const meta={name:n.controller,basePath:n.basePath,controllerType:'DB',serviceName:n.service,description,auth,roles:[],routes};
  transferRoutes(meta,spec,info);
  const serviceMeta={name:n.service,sqlFile:spec.table,methods,description};
  const sql=generateSqlFromTable({fileName:spec.table,tableName:info.target,description,
    columns:[{name:'id',pk:true},...spec.fields.map(f=>({name:f.name}))]});
  const [header,...blocks]=sql.split(/(?=^-- @name: )/m);
  const sqlCode=header+blocks.filter(block=>queries.has(/^-- @name: (\w+)/.exec(block)?.[1])).join('')+
    (spec.pagination?pagedSql(spec,info.target):'');
  if(new SqlRegistry().registerFile(spec.table,sqlCode).count!==queries.size)fail('SQL 생성 결과를 확인할 수 없습니다.',500);
  files.set(n.sqlFile,sqlCode);
  files.set(n.serviceFile,pagedCode(generateServiceCodeStandalone(serviceMeta,path.dirname(n.serviceFile)),spec,true));
  files.set(metaPathFor(n.serviceFile),json({...serviceMeta,_version:2}));
  // Keep the same decorators, parameter metadata and response envelope as the console.
  // Never put an entire submitted record into a log line.
  let code=generateControllerCode(meta,path.dirname(n.controllerFile))
    .replace(' -> params=${JSON.stringify(params)}','');
  code=transferCode(code,spec);
  code=pagedCode(code,spec,false);
  if(spec.pagination||spec.actions.some(a=>a!=='list')) {
    code=code.replace('import {','import {\n  RequestRules,');
    for(const r of routes){
      if(['list','sse','custom'].includes(r.type))continue;
      const fields={};
      if(r.type==='listPaged')Object.assign(fields,paginationShape(spec).rules);
      if(r.path==='/:id')fields.id={type:'integer',in:'path',minimum:1,maximum:Number.MAX_SAFE_INTEGER,required:true};
      if(['create','update'].includes(r.type))for(const field of spec.fields){
        const type=field.type==='int'?'integer':'string';
        fields[field.name]={type,in:'body',required:field.required&&r.type==='create',nullable:!field.required,
          ...(type==='integer'?{minimum:-2147483648,maximum:2147483647,coerce:true}:{maxLength:field.length??16000})};
      }
      const signature='  async '+r.handlerName+'(';
      if(!code.includes(signature))fail('요청 규칙을 생성할 수 없습니다.',500);
      code=code.replace(signature,'  @RequestRules('+JSON.stringify(fields)+')\n'+signature);
    }
  }
  files.set(n.controllerFile,code);
  files.set(metaPathFor(n.controllerFile),json({...meta,_version:2}));
  return {files,routes:[...(spec.fileTransfer?managedFileRoutes(meta):[]),...routes].map(r=>({method:r.method.toUpperCase(),path:n.basePath+(r.path==='/'?'':r.path)}))};
}
function changes(n,files,record,readOnlyTest){
  const edits=[];
  for(const [target,next]of files){
    const previous=read(target),key=relative(n,target);
    const expected=record?.files[key];
    // A reviewed source patch retains the original generator digest. Only API
    // tests may use a matching review. The write path never enables this branch.
    if(readOnlyTest&&previous!==null&&target!==metaPathFor(n.serviceFile)&&target!==metaPathFor(n.controllerFile)&&
       expected===digest(next)&&record?.reviews?.[key]===digest(previous)){
      edits.push({target,previous,next:previous,path:key,change:'reuse'});
      continue;
    }
    if(previous===null?expected!==undefined:digest(previous)!==expected)
      conflict('직접 작성하거나 수정한 파일은 덮어쓰지 않습니다. '+key);
    edits.push({target,previous,next,path:key,change:previous===null?'create':previous===next?'reuse':'update'});
  }
  return edits;
}

async function plan(input,ctx,readOnlyTest=false) {
  stop(ctx.signal);
  const initial=normalizeCrud(input),n=names(initial);
  const info=await tableInfo(initial.table);
  const {raw,record}=ownership(n,info,initial.table);
  const spec=normalizeCrud(input,record?.spec);
  collisions(spec,n,record);
  const {ddl,operations,warnings,additions}=planTable(info,spec,record);
  if (record && record.spec.fields.some(old=>!spec.fields.some(f=>digest(f)===digest(old))))conflict('기존 컬럼의 삭제나 형식 변경은 지원하지 않습니다.');
  const generated=codeFor(spec,n,info);
  const edits=changes(n,generated.files,record,readOnlyTest);
  if(record?.spec.actions.length&&sqlRegistry.listFiles().some(s=>s.name===spec.table)){
    const snapshot=new SqlRegistry();
    snapshot.registerFile(spec.table,edits[0].previous);
    if(digest(snapshot.getFile(spec.table).statements)!==digest(sqlRegistry.getFile(spec.table).statements))
      conflict('등록된 SQL과 생성한 원본이 다릅니다. 작업 폴더와 등록된 SQL을 확인합니다.');
  }
  const {table,access}=spec;
  const {schema,exists}=info;
  const files=edits.map(({path,change})=>({path,change}));
  const routes=generated.routes;
  if(routes.length){
    operations.push('SQL · 서비스 · 컨트롤러 '+(edits.every(x=>x.change==='reuse')?'재사용':'생성 또는 갱신'), 'API '+routes.length+'개 등록 및 확인');
    if(access==='public')warnings.push('업무 데이터 API는 로그인 없이 호출할 수 있습니다. 공개할 데이터와 변경 권한을 확인합니다.');
    if(spec.pagination)operations.push('페이지 조회 · GET '+n.basePath+'/paged?page=1&perPage=20');
    if(spec.realtime){
      operations.push('실시간 알림 · GET '+n.basePath+'/events · 하트비트 '+spec.heartbeatSeconds+'초 · '+spec.notifyOn.join(', '));
      warnings.push('실시간 알림은 이 서버 프로세스에서 처리된 변경만 전달합니다.');
    }else if(record?.spec.realtime)operations.push('실시간 알림 해제 및 구독 종료');
    if(spec.fileTransfer){
      operations.push('파일 전송 · '+n.basePath+'/files · fileAccess='+ (spec.fileAccess??'admin')+' · filePublicLinks='+(spec.filePublicLinks??'off'));
      if((spec.filePublicLinks??'off')!=='off')
        warnings.push('공개할 파일만 visibility=public을 지정합니다. 공개 주소를 가진 사람은 로그인 없이 해당 파일을 받습니다.');
      if(spec.fileAccess==='members')
        warnings.push('회원 공유 공간에서는 공개 링크가 없어도 로그인한 일반 회원끼리 파일을 볼 수 있습니다.');
      if((record?.spec.filePublicLinks??'off')!=='off'&&
        (record.spec.fileAccess!==spec.fileAccess||record.spec.filePublicLinks!==spec.filePublicLinks))
        warnings.push('공개 설정을 바꾸어도 기존 링크는 영구 삭제되지 않습니다. 필요한 링크는 먼저 해제합니다.');
      warnings.push('PNG, JPEG, WebP 한 장을 최대 5MB까지 전송합니다. 서버별 비공개 저장소에 보관하며 다른 노드로 자동 복사하지 않습니다.');
    }else if(record?.spec.fileTransfer)operations.push('이미지 전송 경로 해제 · 저장한 파일은 유지');
    if(record?.spec.actions.some(a=>!spec.actions.includes(a)))warnings.push('선택에서 제외한 기존 요청 경로가 해제됩니다.');
  }
  const state={format:1,databaseKey:info.databaseKey,ownsTable:record?.ownsTable??!exists,spec,
    files:Object.fromEntries(edits.map(x=>[x.path,digest(x.next)]))};
  const fingerprint=digest({state,info,old:raw,workspace:n.root,files,ddl});
  edits.push({target:n.owner,previous:raw,next:json(state)});
  const result={spec,schema,table,basePath:routes.length?n.basePath:undefined,files,routes,operations,warnings,fingerprint,managed:!!record,exists,additions};
  return {spec,n,info,edits,ddl,result,state,previous:record?.spec};
}

export async function inspectCrud(spec,ctx={}) {
  return (await plan(spec,ctx,ctx.readOnlyTest===true)).result;
}

// Compare the deterministic generator output without publishing source text.
// File storage uses a database-specific namespace. Regenerate just that opaque
// identifier with a fixed test value when comparing two installations.
function bundleManifest(p) {
  if(!p.spec.actions.length || !p.info.exists || p.ddl.length) {
    conflict('업무 테이블과 모든 열이 일치해야 합니다. DB 구조는 변경하지 않습니다.');
  }
  const files=codeFor(p.spec,p.n,{...p.info,databaseKey:'canonical-storage-namespace'}).files;
  const hashes=[...files].map(([file,content])=>[relative(p.n,file),digest(content)]);
  return digest([p.spec,p.info.driver,p.info.schema,p.info.columns,hashes]);
}
function verifyRegistration(p) {
  const {spec,n}=p;
  const live=listRegisteredControllers().filter(c=>c.basePath===n.basePath);
  const meta=JSON.parse(p.edits.find(e=>e.target===metaPathFor(n.controllerFile)).next);
  const routes=meta.fileTransfer===true?[...managedFileRoutes(meta),...meta.routes]:meta.routes;
  if(live.length!==1 || !live[0].file || !same(live[0].file,n.controllerFile) ||
     live[0].name!==n.controller || !container.has(n.service) || live[0].routes.length!==routes.length ||
     routes.some(route=>!live[0].routes.some(r=>r.method.toUpperCase()===route.method.toUpperCase() &&
       r.path===route.path && r.handler===route.handlerName && !!r.sse===(route.type==='sse') &&
       (r.guard?.type==='auth')===route.auth && digest(r.guard?.roles||[])===digest(route.roles||[])))) {
    conflict('서비스와 컨트롤러의 실제 요청 경로 또는 접근 권한이 생성 기록과 다릅니다.');
  }
  const checked=new SqlRegistry();
  checked.registerFile(spec.table,p.edits[0].next);
  const service=container.resolve(n.service);
  if(spec.pagination&&(typeof service.listPaged!=='function'||!checked.getFile(spec.table).has('findPaged'))||
     spec.actions.some(a=>typeof service[catalog[a][2]]!=='function' ||
      !checked.getFile(spec.table).has(catalog[a][4]))) {
    conflict('등록한 서비스 메서드와 SQL을 확인할 수 없습니다.');
  }
  return checked;
}
export async function inspectCrudBundle(input,ctx={}) {
  const p=await plan(input,ctx);
  const manifest=bundleManifest(p);
  if(p.previous?.actions.length) {
    const prior=codeFor(p.previous,p.n,p.info).files;
    if(p.edits.some(e=>e.path && prior.get(e.target)!==e.previous)) {
      conflict('직접 변경한 소스나 생성기 버전이 다른 파일을 사용하지 않습니다.');
    }
  }
  if(ctx.requireLive) {
    if(!p.result.managed || p.result.files.some(f=>f.change!=='reuse')) conflict('등록된 원본이 생성 결과와 다릅니다.');
    const parsed=verifyRegistration(p);
    if(!sqlRegistry.listFiles().some(f=>f.name===p.spec.table) ||
        digest(parsed.getFile(p.spec.table).statements)!==digest(sqlRegistry.getFile(p.spec.table).statements)) {
      conflict('등록된 SQL이 작업실 생성 원본과 다릅니다.');
    }
  }
  return {...p.result,manifest,previous:p.previous};
}

// Supply cross-conversation defaults only for a matching workspace/DB pair.
// Callers must still inspect the complete revision and approve its fingerprint.
export function getManagedCrud(table,info) {
  if(!info?.exists)return null;
  const probe=normalizeCrud({table,fields:[{name:'name',type:'varchar'}],actions:[]});
  const n=names(probe);
  const {record}=ownership(n,info,table);
  return record?.spec??null;
}

// Compare again immediately before each replace, including the private ownership record.
// Keep previous contents for recovery; never DROP a table, column or customer row.
function replaceFile(file,previous,next) {
  if(read(file)!==previous)different();
  if(previous===next)return;
  if(next===null){fs.unlinkSync(file);return;}
  fs.mkdirSync(path.dirname(file),{recursive:true});
  safeParents(file);
  const temp=file+'.'+randomUUID()+'.tmp';
  try{
    fs.writeFileSync(temp,next,{flag:'wx',mode:0o600});
    if(read(file)!==previous)different();
    if(previous===null) fs.copyFileSync(temp,file,fs.constants.COPYFILE_EXCL);
    else fs.renameSync(temp,file);
  }finally{fs.rmSync(temp,{force:true});}
}

async function publish(p,ctx) {
  const {spec,n,info,edits,ddl,result}=p;
  let ddlCount=0;
  const written=[];
  const step=async (stage,message)=>{
    stop(ctx.signal);
    await ctx.progress?.(stage,message);
    ctx.checkPolicy?.();
    stop(ctx.signal);
  };
  try{
    await step('database',result.operations[0]);
    // The progress callback may yield to an editor, a second operator or a policy
    // change. Re-check both DB and source state before any DDL is sent.
    if ((await plan(spec,ctx)).result.fingerprint!==result.fingerprint) different();
    for(const statement of ddl){
      stop(ctx.signal);
      await db.execute(statement);
      ddlCount++;
    }
    await step('files',result.routes.length?'생성한 SQL과 소스 파일을 검사합니다.':'테이블 구조와 건수를 확인합니다.');
    const verification=await verifyTable(info,spec);
    ctx.checkPolicy?.();
    stop(ctx.signal);
    if(!same(names(spec).root,n.root))different();
    const current=ownership(n,info,spec.table);
    collisions(spec,n,current.record);
    for(const edit of edits){
      replaceFile(edit.target,edit.previous,edit.next);
      if(edit.previous!==edit.next)written.push(edit);
    }
    if(result.routes.length){
      await step('register','서비스와 컨트롤러를 등록합니다.');
      const app=getApp();
      if(!app)fail('등록할 서버가 준비되지 않았습니다.',503);
      collisions(spec,n,current.record,true);
      const check=()=>{if(edits.some(e=>read(e.target)!==e.next))different();ctx.checkPolicy?.();stop(ctx.signal);};
      check();
      await container.transaction(async()=>{
        await loadSingleServiceFile(n.serviceFile);
        if(ctx.bundleManifest) {
          // Check the actual workspace connection and projected fields, without
          // returning business records or invoking a write endpoint.
          const columns=['id',...spec.fields.map(f=>f.name)];
          await db.execute('SELECT '+columns.join(', ')+' FROM '+info.target+' WHERE 1=0');
        }
        check();
        // A verified bundle is published in one synchronous step. On a failure
        // the router restores its old layers, the DI transaction is abandoned,
        // and the file journal below restores the previous contents.
        const verify=ctx.bundleManifest ? ()=>{
          check();
          verifyRegistration(p);
          if(ctx.checkHealth)ctx.checkHealth();
          sqlRegistry.registerFile(spec.table,edits[0].next);
          return true;
        }:undefined;
        await loadSingleControllerFile(app,n.controllerFile,{verifyRegistration:verify});
        if(!verify)sqlRegistry.registerFile(spec.table,edits[0].next);
      });
      markLoaded('sql',n.sqlFile);
      markLoaded('service',n.serviceFile);
      markLoaded('controller',n.controllerFile);
      const old=p.previous;
      if(old?.realtime&&(!spec.realtime||old.access!==spec.access||old.heartbeatSeconds!==spec.heartbeatSeconds||
          digest(old.notifyOn)!==digest(spec.notifyOn)))sseHub.retireChannel(transferChannel(old));
    }
    return {...result,registered:!!result.routes.length,verification};
  }catch(error){
    let restoreFailed=false;
    for(const edit of written.reverse()){
      try{replaceFile(edit.target,edit.next,edit.previous);}catch{restoreFailed=true;}
    }
    // DDL is not generally reversible in MariaDB. Preserve ownership of a newly
    // created table even if a later step failed; never claim somebody else's files.
    if(!info.exists && ddlCount){
      const tableOnly={...p.state,spec:normalizeCrud({table:spec.table,fields:spec.fields,access:spec.access,actions:[]}),files:{}};
      try{replaceFile(n.owner,null,json(tableOnly));}catch{restoreFailed=true;}
    }
    const note=ddlCount?' 적용된 테이블과 컬럼은 데이터 보호를 위해 유지했습니다. 다시 미리보기로 확인합니다.':'';
    const reason=error?.studio?error.message:'업무 DB 설정, 파일 권한과 생성 결과를 확인합니다.';
    throw Object.assign(new Error(reason+note+(restoreFailed?' 변경된 파일을 보존했습니다. 수동 확인이 필요합니다.':'')),
      {status:restoreFailed?500:error?.status??500,partial:!!ddlCount||restoreFailed,studio:true});
  }
}

export async function applyCrud(spec,ctx={}) {
  const expected=typeof ctx.expected==='string'?ctx.expected:ctx.expected?.fingerprint;
  if(!expected)conflict('변경 내용을 먼저 확인합니다.');
  const p=await plan(spec,ctx);
  if(p.result.fingerprint!==expected)different();
  if(ctx.bundleManifest && bundleManifest(p)!==ctx.bundleManifest)different();
  stop(ctx.signal);
  const lock=p.n.owner+'.lock';
  safeParents(lock);
  fs.mkdirSync(path.dirname(lock),{recursive:true});
  const token=process.pid+' '+randomUUID();
  try{fs.writeFileSync(lock,token,{flag:'wx',mode:0o600});}
  catch(e){if(e.code==='EEXIST')conflict('같은 업무에 진행 중인 작업이 있습니다.');throw e;}
  try{
    return await publish(p,ctx);
  }finally{
    if(read(lock)===token)fs.unlinkSync(lock);
  }
}
