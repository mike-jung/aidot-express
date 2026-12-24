// The model supplies data, never SQL, file paths, decorators, imports or code.
import {createHash} from 'node:crypto';
import config from '../../../src/config/index.js';
import db from '../../../src/database/appDb.js';
import {appSchemaName, validAppSchema, qualifyAppTable} from '../../../src/database/tablePrefix.js';
import {listSecuredTables} from '../../../src/secure/registry.js';

export const digest = value => createHash('sha256').update(typeof value==='string' ? value : JSON.stringify(value)).digest('hex');
export const fail = (message,status=400) => { throw Object.assign(new Error(message),{status,studio:true}); };
export const conflict = message => fail(message,409);
const verbs=['list','get','create','update','delete'];
const reserved = new Set(('select from as where distinct having order group by join left right inner outer like on case end then '+
  'when else and or not between exists in is all index key default primary foreign references alter table references values '+
  'constraint null true false auto_increment insert delete update drop create add table change column columns rename limit '+
  'replace return returning trigger view database schema show explain grant revoke procedure sql load lock union unique '+
  'set into data current_timestamp current_date current_time desc asc rank transaction check unsigned select row rows '+
  'con prn aux nul constructor prototype requestcode request_code').split(' '));
const identifier = value => typeof value==='string' && /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(value) &&
  value.length<=48 && !reserved.has(value) && !/^(?:lpt|com)[0-9]$/.test(value);
const protectedName=/^(?:sqlite|mysql|sys|information_schema|performance_schema|admin|aidot|schema_migrations|users?|user_sessions|refresh_tokens|login_events|session|access_logs?|request_steps|request_traces|eicu|auth|oauth|identity|permission|secure|internal|system|ha|workspace|api|lab|mci|eai|health|metrics|uploads?|config|license|backup|ai_studio|sse|events)(?:_|$)/;
const secretName=/(?:password|passwd|secret|token|authorization|credential|private_?key|api_?key|session_?id|(?:^|_)(?:pwd|otp|salt|hash|passkey|mfa)(?:_|$))/i;
const fieldTypes = {varchar:'VARCHAR',int:'INT',text:'TEXT',date:'DATE',datetime:'DATETIME'};
function validateTable(table) {
  if (!identifier(table) || protectedName.test(table) || secretName.test(table))
    fail('업무용 영문 소문자 테이블 이름을 지정합니다. 시스템 이름과 경로는 사용할 수 없습니다.');
}
export const transferEvents=['created','updated','removed'];
export function normalizeCrud(spec,defaults={}) {
  const {table,fields,actions=verbs,access='auth'}=spec??{};
  validateTable(table);
  if (!Array.isArray(fields) || !fields.length || fields.length>32) fail('업무 컬럼은 1개부터 32개까지 지정합니다. id는 자동으로 생성됩니다.');
  if (!Array.isArray(actions) || actions.some(a=>!verbs.includes(a)) || new Set(actions).size!==actions.length)
    fail('지원하는 작업을 중복 없이 선택합니다.');
  if (access!=='auth' && access!=='public') fail('인증 필요 여부를 확인합니다.');
  const names=new Set(['id']);
  let chars=0;
  const normalized=fields.map(f=>{
    const {name,type,required=false}=f??{};
    if (!identifier(name) || names.has(name) || secretName.test(name)) fail('영문 소문자 컬럼 이름을 확인합니다. id, 비밀 정보, 중복 이름은 허용되지 않습니다.');
    names.add(name);
    if (typeof type!=='string' || !Object.hasOwn(fieldTypes,type) || typeof required!=='boolean')
      fail('컬럼 형식과 필수 여부를 확인합니다.');
    const field={name,type,required};
    if(type==='varchar'){
      const length=f.length===undefined?255:f.length;
      if (!Number.isInteger(length) || length<1 || length>4000 || (chars+=length)>15000)
        fail('문자열 길이는 1~4000자이며 전체 길이는 최대 15000자입니다.');
      field.length=length;
    }
    return field;
  });
  const result={table,fields:normalized,actions:verbs.filter(a=>actions.includes(a)),access};
  const pagination=spec.pagination??defaults.pagination;
  if(pagination!==undefined){
    if(typeof pagination!=='boolean'||pagination&&!actions.length)fail('페이지 조회를 연결할 업무 컨트롤러가 필요합니다.');
    if(pagination)result.pagination=true;
  }
  // Older ownership records omit these keys. Omission on a later CRUD edit
  // retains the approved settings, while an explicit false removes a route.
  for(const key of ['fileTransfer','realtime']){
    const flag=spec[key]===undefined?defaults[key]:spec[key];
    if(flag===undefined)continue;
    if(typeof flag!=='boolean'||(flag&&!actions.length))fail('파일 전송과 실시간 알림은 업무 컨트롤러에만 설정합니다.');
    result[key]=flag;
  }
  if(result.fileTransfer){
    // Unversioned manifests from earlier servers contain neither policy key.
    // Keep them byte-compatible while defaulting to the narrowest policy.
    for(const [key,allowed] of [['fileAccess',['admin','owner','members']],['filePublicLinks',['off','admin','owner']]]){
      const value=spec[key]===undefined?defaults[key]:spec[key];
      if(value===undefined)continue;
      if(!allowed.includes(value))fail('파일 저장 범위와 공개 링크 권한을 확인합니다.');
      result[key]=value;
    }
    if((result.fileAccess??'admin')==='admin'&&result.filePublicLinks==='owner')
      fail('일반 사용자의 공개 링크에는 개인 또는 회원 저장 범위가 필요합니다.');
  }
  if(result.realtime){
    const seconds=spec.heartbeatSeconds===undefined?defaults.heartbeatSeconds??25:spec.heartbeatSeconds;
    const events=spec.notifyOn===undefined?defaults.notifyOn??transferEvents:spec.notifyOn;
    if(!Number.isInteger(seconds)||seconds<5||seconds>60)fail('하트비트는 5~60초 사이의 정수로 지정합니다.');
    if(!Array.isArray(events)||!events.length||events.some(e=>!transferEvents.includes(e))||new Set(events).size!==events.length)
      fail('알림 대상은 등록, 수정, 삭제 중에서 지정합니다.');
    result.heartbeatSeconds=seconds;
    result.notifyOn=transferEvents.filter(e=>events.includes(e));
  }
  return result;
}

function column(f) {
  return f.name+' '+fieldTypes[f.type]+(f.type==='varchar'?'('+f.length+')':'')+(f.required?' NOT NULL':' NULL');
}
const lookup=async (query,params={})=>(await db.execute(query,params)).rows;
export async function tableInfo(table) {
  validateTable(table);
  // Never put a generic read/write API in front of a protected model. The Public
  // registry stub has no table policies. Errors in a real policy must fail closed.
  if((listSecuredTables()??[]).some(name=>name.toLowerCase()===table))
    fail('보호 정책이 적용된 테이블은 전용 서비스를 사용합니다.',403);
  const driver=db.currentAdapter();
  if (db.isDbUnavailable() || !['sqlite','mariadb'].includes(driver)) fail('연결된 MariaDB 또는 SQLite 업무 DB를 확인합니다.',503);
  const sqlite=driver==='sqlite';
  if (sqlite && !['sqlite','sqlite3','mock'].includes(String(config.db.type).toLowerCase()))
    fail('설정한 DB 연결이 복구된 후 다시 시도합니다. 대체 DB에는 기록하지 않습니다.',503);
  const schema=sqlite?'main':appSchemaName() || config.db.database;
  if (!sqlite && (!validAppSchema(schema) || (await lookup('SELECT DATABASE() AS db'))[0]?.db!==schema))
    conflict('연결된 업무 DB가 설정과 다릅니다.');
  const target=sqlite?table:qualifyAppTable(table);
  const args={table};
  const found=sqlite?
    await lookup("SELECT name AS actual, type AS kind, sql AS definition FROM sqlite_master WHERE type IN ('table','view') AND name=:table COLLATE NOCASE",args):
    await lookup('SELECT TABLE_NAME AS actual, TABLE_TYPE AS kind FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:table',args);
  if(found.some(c=>c.actual!==table))conflict('대소문자가 다른 기존 테이블이 있습니다. 이름을 확인합니다.');
  if (found.length && (found.length!==1 || found[0].kind!==(sqlite?'table':'BASE TABLE') ||
        /^CREATE VIRTUAL/i.test(found[0].definition??''))) conflict('일반 업무 테이블만 연결할 수 있습니다.');
  const exists=found.length===1;
  const columns=[];
  if(exists) {
    if(sqlite) {
      const cols=await lookup('SELECT name,type,"notnull" AS nn,pk,hidden,dflt_value AS dval FROM pragma_table_xinfo(:table) ORDER BY cid',args);
      for (const c of cols) {
        const type=c.type.toLowerCase();
        columns.push({name:c.name,type:type==='integer'?'int':type.split('(')[0],
          length:Number(type.match(/\((\d+)\)/)?.[1]??0),required:Boolean(c.nn),pk:!!c.pk,
          auto:!!c.pk && type==='integer' && /\bAUTOINCREMENT\b/i.test(found[0].definition),
          computed:!!c.hidden,hasDefault:c.dval!=null});
      }
    } else {
      const cols=await lookup('SELECT COLUMN_NAME AS col, DATA_TYPE AS typ, CHARACTER_MAXIMUM_LENGTH AS len, IS_NULLABLE AS nullable, '+
        'COLUMN_KEY AS keytype, EXTRA AS details, COLUMN_DEFAULT AS dval FROM INFORMATION_SCHEMA.COLUMNS '+
        'WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=:table ORDER BY ORDINAL_POSITION',args);
      for (const c of cols) columns.push({name:c.col,type:c.typ.toLowerCase(),length:Number(c.len??0),required:c.nullable==='NO',
        pk:c.keytype==='PRI',auto:/auto_increment/i.test(c.details),computed:/generated|invisible/i.test(c.details),hasDefault:c.dval!=null});
    }
  }
  // Hash the connection identity too. Do not expose file paths, account names or connection strings.
  const databaseKey=digest(sqlite?[driver,config.db.file??'']: [driver,config.db.host,config.db.port,schema]);
  return {driver,schema,target,exists,columns,databaseKey};
}

export function planTable(info,spec,owner) {
  const {exists,columns,target,driver}=info;
  const {fields}=spec;
  const operations=[],warnings=[],ddl=[];
  const sqlite=driver==='sqlite';
  if (!exists) {
    if (owner) conflict('이전에 만든 테이블이 없습니다. 백업과 업무 DB 설정을 확인합니다.');
    operations.push(target+' 테이블 생성');
    const id=sqlite?'id INTEGER PRIMARY KEY AUTOINCREMENT':'id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY';
    ddl.push('CREATE TABLE '+target+' ('+[id,...fields.map(column)].join(', ')+')'+(sqlite?'':' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'));
    return {ddl,operations,warnings,additions:[]};
  }
  const pk=columns.filter(c=>c.pk);
  if (pk.length!==1 || pk[0].name!=='id' || !pk[0].auto || !['int','bigint'].includes(pk[0].type))
    conflict('기존 테이블에는 자동 증가 기본 키 id가 필요합니다.');
  for(const col of columns) {
    if (col.name==='id')continue;
    const field=fields.find(f=>f.name===col.name);
    if (!field && ['created_at','updated_at'].includes(col.name) && (col.hasDefault||!col.required))continue;
    if (!field || col.computed || col.type!==field.type || col.required!==field.required ||
      (field.type==='varchar' && col.length!==field.length)) conflict('기존 테이블과 컬럼 이름, 형식, 길이 또는 필수 조건이 다릅니다. 기존 컬럼은 변경하지 않습니다.');
  }
  const extra=fields.filter(f=>!columns.some(c=>c.name===f.name));
  if (extra.length) {
    if (!owner?.ownsTable) conflict('AI 작업실이 만든 테이블에만 컬럼을 추가할 수 있습니다.');
    if (extra.some(f=>f.required)) conflict('기존 행을 보호하기 위해 선택 입력 컬럼만 추가할 수 있습니다.');
    if (sqlite)for(const f of extra)ddl.push('ALTER TABLE '+target+' ADD COLUMN '+column(f));
    else ddl.push('ALTER TABLE '+target+' '+extra.map(f=>'ADD COLUMN '+column(f)).join(', '));
    operations.push('선택 입력 컬럼 추가 · '+extra.map(f=>f.name).join(', '));
  } else operations.push(target+' 테이블 재사용');
  if (!owner?.ownsTable)warnings.push('직접 만든 기존 업무 테이블을 사용합니다. 데이터와 공개 범위를 먼저 확인합니다.');
  return {ddl,operations,warnings,additions:extra.map(f=>f.name)};
}

export async function verifyTable(info,spec){
  const current=await tableInfo(spec.table);
  if (info.databaseKey!==current.databaseKey || !current.exists || planTable(current,spec,null).ddl.length) conflict('적용 후 업무 테이블 구조가 예상과 다릅니다.');
  const query='SELECT COUNT(*) AS row_count FROM '+current.target;
  const rows=Number((await lookup(query))[0].row_count);
  if (!Number.isSafeInteger(rows) || rows<0) conflict('테이블 건수를 확인하지 못했습니다.');
  return {query,rows};
}
