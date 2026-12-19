/** First-run DB choices shared by source, portable release, service and setup dialog.
 * Database credentials are never arguments. The only writable target is the
 * project's own store. Only an approved setup may create missing schemas.
 */
import fs from 'node:fs';
import path from 'node:path';
import { X509Certificate, randomBytes, createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { Writable } from 'node:stream';
import { createInterface } from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { databaseReadOnly, databaseTls, verifiedDatabaseTls } from '../../src/security/profile.js';
import protection from '../../src/core/httpsConfig.cjs';
import dotenv from 'dotenv';
import {builtInDirs,migrationFiles,planMariaMigrations} from '../../src/database/migrationCatalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const BUSINESS_SCHEMA='aidot-app';
const maxJson=32768;
const keys=['mode','host','port','user','password','passwordFile','database','ssl','caFile','allowMigration','imageFile'];
export class DatabaseSetupError extends Error {
  constructor(message) {super('[DB_SETUP] '+message); this.name='DatabaseSetupError';}
}
const fail=msg=>{throw new DatabaseSetupError(msg);};
const local=host=>['localhost','127.0.0.1','::1'].includes(host.toLowerCase());
const guarded=fn=>{try{return fn();}catch{fail('파일을 열 수 없습니다. 경로와 권한을 확인하세요.');}};
function regular(file, max=maxJson) {
  const stat=guarded(()=>fs.lstatSync(file));
  if (!stat.isFile()||stat.size>max) fail('일반 설정 파일의 크기와 경로를 확인하세요.');
  return guarded(()=>fs.readFileSync(file,'utf8')).replace(/^\uFEFF/,'');
}
export async function readDatabasePlan(file,stream=process.stdin) {
  let content, base=process.cwd();
  if(file==='-'){
    if(stream.isTTY)fail('표준 입력으로 JSON을 전달하거나 설정 파일 경로를 지정하세요.');
    const chunks=[]; let size=0;
    for await(const part of stream){
      const b=Buffer.from(part); if((size+=b.length)>maxJson) fail('설정 파일은 32KB 이하여야 합니다.');
      chunks.push(b);
    }
    content=Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/,'');
  }else{
    const target=path.resolve(file);base=path.dirname(target);
    content=regular(target);
  }
  let plan;
  try{plan=JSON.parse(content);}catch{fail('DB 설정 JSON 문법을 확인하세요.');}
  if(!plan||typeof plan!=='object'||Array.isArray(plan)) fail('DB 설정에는 한 개의 객체가 필요합니다.');
  for(const key of ['caFile','passwordFile','imageFile']){
    if(plan[key]!==undefined){
      if(typeof plan[key]!=='string'||!plan[key].trim()||/[\x00-\x1f]/.test(plan[key]))fail('설정 파일 안의 경로를 확인하세요.');
      plan[key]=path.resolve(base,plan[key]);
    }
  }
  if(plan.passwordFile){
    if(plan.password!==undefined)fail('비밀번호와 비밀번호 파일 중 한 가지만 선택하세요.');
    plan.password=regular(plan.passwordFile,4096).replace(/\r?\n$/,'');
    delete plan.passwordFile;
  }
  return plan;
}
function string(value, label, limit=255) {
  if(typeof value!=='string'||!value.trim()||value.length>limit||/[\x00-\x1f\x7f]/.test(value))fail(label+' 입력을 확인하세요.');
  for(const delimiter of ["'",'`','"']){
    if(!value.includes(delimiter)&&dotenv.parse('V='+delimiter+value+delimiter).V===value)return value;
  }
  fail(label+'에 함께 사용할 수 없는 따옴표가 있습니다.');
}
export function normalizeDatabasePlan(input,{probeOnly=false}={}) {
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!keys.includes(k)))
    fail('지원하지 않는 DB 설정 항목이 있습니다.');
  const mode=input.mode;
  if(mode==='sqlite'){
    if(Object.keys(input).some(k=>k!=='mode'&&k!=='allowMigration'))fail('SQLite에는 서버 접속 정보를 넣지 마세요.');
    return {mode};
  }
  if(!['docker','existing'].includes(mode))fail('DB 방식을 docker, existing, sqlite 중에서 선택하세요.');
  const isDocker=mode==='docker';
  const port=Number(input.port??(isDocker?13306:3306));
  if(!Number.isInteger(port)||port<1||port>65535||!['string','number'].includes(typeof(input.port??1)))fail('DB 포트는 1~65535의 정수여야 합니다.');
  const database=string(input.database??(isDocker?'aidot_express':''),'DB 이름',64);
  if(database.toLowerCase()===BUSINESS_SCHEMA)fail('aidot-app은 업무 DB입니다. 다른 시스템 DB 이름을 입력하세요.');
  if(!/^[A-Za-z0-9_][A-Za-z0-9_-]*$/.test(database)||/^(mysql|sys|information_schema|performance_schema)$/i.test(database))fail('애플리케이션 전용 DB 이름을 확인하세요.');
  const user=string(input.user??(isDocker?'aidot':''),'DB 사용자',128);
  if(isDocker){
    if([input.host,input.password,input.passwordFile,input.caFile,input.ssl].some(v=>v!==undefined))fail('Docker 방식은 로컬 주소와 자동 생성한 인증 정보를 사용합니다.');
    if(![user,database].every(x=>/^[A-Za-z][A-Za-z0-9_]{0,31}$/.test(x))||user.toLowerCase()==='root')fail('Docker 계정과 DB 이름은 영문으로 시작하는 32자 이내의 영문, 숫자, 밑줄을 사용하세요.');
    const imageFile=input.imageFile===undefined?undefined:path.resolve(string(input.imageFile,'이미지 경로',1500));
    return {mode,port,user,database,imageFile,host:'127.0.0.1',ssl:false};
  }
  if(input.imageFile!==undefined)fail('기존 DB 연결에는 Docker 이미지가 필요하지 않습니다.');
  if(!probeOnly&&input.allowMigration!==true)fail('전용 DB인지 확인하고 초기 테이블 생성 및 마이그레이션에 동의하세요.');
  const host=string(input.host,'DB 주소',253);
  if(!isIP(host)&&(!host.split('.').every(label=>/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label))||/^[\d.]+$/.test(host)))fail('DB 주소에는 호스트 이름이나 IP만 입력하세요.');
  const password=string(input.password,'DB 비밀번호',1024);
  const caFile=input.caFile?path.resolve(string(input.caFile,'CA 파일 경로',1500)):'';
  const ssl=input.ssl??(!!caFile||!local(host));
  if(typeof ssl!=='boolean'||!ssl&&(!local(host)||caFile))fail('원격 DB는 인증서를 확인하는 TLS 연결이 필요합니다.');
  return {mode,host,port,database,user,password,ssl,caFile};
}
function readCa(file){
  try{
    const pem=databaseTls(file).ca;
    const blocks=pem.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g);
    if(!blocks?.length||/PRIVATE KEY/.test(pem))throw Error();
    return blocks.map(b=>new X509Certificate(b).toString()).join('\n');
  }catch{fail('CA 파일은 공개 인증서만 담은 PEM 파일을 선택하세요.');}
}
// Bind terminal consent to this in-memory plan. A JSON file cannot forge it.
const approvals = new WeakMap();

export async function probeDatabase(profile, connect, ca, {preview=false}={}) {
  return checkServer(profile,connect,ca,null,{preview});
}

// This path is read-only, including when either schema does not yet exist.
export async function inspectDatabase(input, connect) {
  const p=normalizeDatabasePlan(input,{probeOnly:true});
  if (p.mode!=='existing') fail('기존 MariaDB 또는 MySQL 연결 정보를 입력하세요.');
  return checkServer(p,connect,p.caFile?readCa(p.caFile):undefined,null,{review:true});
}

async function migrationReview(db) {
  const files=migrationFiles(builtInDirs,root,'mariadb','none');
  if(!files.some(f=>f.fileName==='001_init_auth.sql')||!files.some(f=>f.fileName==='001_init_admin.sql'))
    fail('기본 마이그레이션 파일을 찾을 수 없습니다. 설치 파일을 확인하세요.');
  const rows=await db.query('SELECT file_name FROM schema_migrations');
  const applied=new Set(rows.map(r=>r.file_name));
  const plans=await planMariaMigrations(files,applied,sql=>db.query(sql));
  const changes=[...plans.values()].filter(p=>p.pending).map(p=>({
    file:p.fileName,recorded:p.recorded,missing:p.missing,
    destructive:p.statements.some(sql=>/\bDROP\s+(COLUMN|INDEX)\b/i.test(sql)),
    digest:createHash('sha256').update(JSON.stringify(p.statements)).digest('hex')
  }));
  return {total:files.length,changes};
}

async function checkServer(profile, connect, ca, setupLog, {preview=false,review=false,approval}={}) {
  let db;
  let target=profile.database;
  const reviewing=review||!!approval;
  try {
    let tls;
    if(profile.ssl)tls=verifiedDatabaseTls({db:{host:profile.host,ssl:profile.caFile?{ca:ca||readCa(profile.caFile)}:true}});
    const create=connect||((await import('mariadb')).createConnection);
    const options={host:profile.host,port:profile.port,user:profile.user,password:profile.password,
      charset:'utf8mb4',connectTimeout:6500,socketTimeout:10000,
      ...(tls?{ssl:tls}:{}),multipleStatements:false,permitLocalInfile:false};
    const close=async()=>{const previous=db;db=null;if(previous)try{await previous.end();}catch{previous.destroy?.();}};
    async function verify(name){
      const [info]=await db.query('SELECT DATABASE() AS selectedDb, VERSION() AS engine, @@global.read_only AS readOnly');
      if(!info||(name&&info.selectedDb!==name))fail('선택한 DB와 연결 결과가 다릅니다. 이름의 대소문자를 확인하세요.');
      let readOnly;
      try { readOnly=databaseReadOnly(info.readOnly); }
      catch { fail('DB의 쓰기 가능 상태(read_only)를 확인하지 못했습니다. DB 버전과 서버 설정을 확인하세요.'); }
      if(readOnly)fail('읽기 전용 DB입니다. 쓰기가 가능한 서버 주소를 입력하세요.');
      if(tls){
        const rows=await db.query("SHOW SESSION STATUS LIKE 'Ssl_cipher'");
        if(!rows[0]?.Value)fail('DB의 실제 TLS 연결을 확인하지 못했습니다.');
      }
      return info;
    }
    async function openSchema(name,createMissing=false){
      await close();
      target=name;
      try {
        db=await create({...options,database:name});
        if(createMissing)fail('설정 중 DB가 생겼습니다. 다시 실행해 상태를 확인하세요.');
      }catch(err){
        if(err.code!=='ER_BAD_DB_ERROR'||(!setupLog&&!preview&&!reviewing))throw err;
        db=await create(options);
        await verify(null);
        if(!createMissing)return null;
        const result=await db.query('CREATE DATABASE IF NOT EXISTS `'+name+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
        if(!Number(result.affectedRows))fail('설정 중 DB가 생겼습니다. 다시 실행해 상태를 확인하세요.');
        await close();
        db=await create({...options,database:name});
        setupLog('[DB] '+name+' 생성 완료');
      }
      return verify(name);
    }
    const info=await openSchema(profile.database);
    if(!info&&!setupLog&&!reviewing)return '서버 연결 확인 · DB는 승인 후 생성';
    let system=info?'empty':'missing',migrations=null;
    if(info){
      const [count]=await db.query("SELECT COUNT(*) AS n, SUM(CASE WHEN table_name='schema_migrations' AND table_type='BASE TABLE' THEN 1 ELSE 0 END) AS aidot FROM information_schema.tables WHERE table_schema=DATABASE()");
      if(Number(count.n)>0&&!Number(count.aidot))fail('이미 다른 테이블이 있습니다. 비어 있거나 Aidot Express에서 사용한 전용 DB를 선택하세요.');
      if(Number(count.n)>0){
        const [cols]=await db.query("SELECT COUNT(*) AS n FROM information_schema.columns WHERE table_schema=DATABASE() AND table_name='schema_migrations' AND column_name IN ('file_name','source_path','applied_at','elapsed_ms')");
        if(Number(cols.n)!==4)fail('다른 시스템의 마이그레이션 테이블입니다. 전용 DB를 선택하세요.');
        const [known]=await db.query("SELECT COUNT(*) AS n FROM schema_migrations WHERE file_name IN ('001_init_auth.sql','002_fix_users_and_create_refresh.sql')");
        if(!Number(known.n))fail('기존 Aidot Express 설치 기록을 확인하지 못했습니다. 비어 있는 전용 DB를 선택하세요.');
        system='aidot';
        if(reviewing)migrations=await migrationReview(db);
      }
    }
    const business=(setupLog||reviewing)?await openSchema(BUSINESS_SCHEMA):null;
    const summary={host:profile.host,port:profile.port,database:profile.database,system,business:!!business,migrations};
    if(review)return summary;
    if(approval&&JSON.stringify(summary)!==JSON.stringify(approval))
      fail('확인 중 DB 또는 마이그레이션 상태가 변경됐습니다. 다시 시작해 변경 사항을 확인하세요.');
    let engine=info?.engine;
    if(setupLog){
      if(!info){
        const created=await openSchema(profile.database,true);
        engine=created.engine;
      }
      if(!business)await openSchema(BUSINESS_SCHEMA,true);
    }
    return String(engine).match(/^\d+\.\d+\.\d+(?:-MariaDB)?/i)?.[0]||'MariaDB/MySQL';
  }catch(e){
    if(e instanceof DatabaseSetupError)throw e;
    if(e.code==='ER_BAD_DB_ERROR')fail('DB가 없습니다. 이름을 확인한 뒤 최초 설정에서 DB 생성을 승인하세요.');
    if(['ER_DBACCESS_DENIED_ERROR','ER_SPECIFIC_ACCESS_DENIED_ERROR','ER_TABLEACCESS_DENIED_ERROR','ER_COLUMNACCESS_DENIED_ERROR'].includes(e.code))
      fail(target+' 접근 또는 생성 권한이 없습니다. 전달받은 DB 계정의 해당 스키마 권한을 확인하세요.');
    if(e.code==='ER_ACCESS_DENIED_ERROR')fail('계정과 비밀번호를 확인하세요.');
    if(profile.ssl&&/CERT|TLS|SSL|ENOENT|ISSUER|SELF_SIGNED|VERIFY/.test(String(e.code)))fail('TLS 인증서, CA 파일과 서버 주소를 확인하세요.');
    if(['ECONNREFUSED','ETIMEDOUT','ENOTFOUND','ER_CONNECTION_TIMEOUT'].includes(e.code))fail('DB 서버에 연결할 수 없습니다. 주소, 포트와 DB 서비스 실행 상태를 확인하세요.');
    const errno=Number.isInteger(e.errno)?' (DB 오류 '+e.errno+')':'';
    fail(target+' 연결 또는 스키마 확인 실패'+errno+'. DB 접근 권한과 설치 파일을 확인하세요.');
  }finally{if(db)try{await db.end();}catch{db.destroy?.();}}
}

async function approveExisting(plan,field,output,connect){
  const state=await inspectDatabase(plan,connect);
  const {database,system,business,migrations}=state;
  const confirm=async label=>{
    if(!/^(y|yes|예)$/i.test(await field(label+' [y/N]')))
      fail('설정을 취소했습니다. DB와 설정 파일을 변경하지 않았습니다.');
  };
  const found=[...(system==='missing'?[]:[database+(system==='empty'?' (비어 있음)':' (Aidot Express)')]),...(business?[BUSINESS_SCHEMA]:[])];
  if(found.length){
    output.write('[DB] 기존 스키마가 있습니다. '+found.join(', ')+'\n');
    await confirm('기존 스키마와 데이터를 그대로 사용할까요?');
  }
  const create=[...(system==='missing'?[database]:[]),...(business?[]:[BUSINESS_SCHEMA])];
  if(create.length)output.write('[DB] 새로 만들 스키마 · '+create.join(', ')+'\n');
  if(migrations){
    const {total,changes}=migrations;
    if(changes.length){
      output.write('[DB] 기본 마이그레이션 '+total+'건 중 변경이 필요한 파일 '+changes.length+'개\n');
      for(const c of changes){
        output.write('  - '+c.file+' ('+(c.recorded?'누락된 구조 복구':'미적용')+')'+(c.missing.length?' · '+c.missing.join(', '):'')+'\n');
        if(c.destructive)output.write('    주의 · 이전 버전의 열 또는 인덱스를 삭제하는 변경이 포함됩니다.\n');
      }
      await confirm('DB를 백업한 뒤 진행하세요. '+(create.length?'없는 스키마를 만들고 ':'')+'서버 기동 시 업그레이드할까요?');
    }else{
      output.write('[DB] 기본 마이그레이션 '+total+'건 확인 완료. 변경 사항이 없어 그대로 사용합니다.\n');
      if(create.length)await confirm('없는 스키마를 만들까요?');
    }
  }else{
    await confirm((create.length?'없는 스키마를 만들고 ':'')+database+'에 초기 테이블을 설치할까요?');
  }
  plan.allowMigration=true;
  approvals.set(plan,state);
  return plan;
}


export async function askDatabase(mode,defaults={},input=process.stdin,output=process.stdout,connect) {
  if(!input.isTTY||!output.isTTY)fail('대화형 터미널에서 실행하거나 --db-config 설정 파일을 지정하세요.');
  let hide=false;
  const sink=new Writable({write(chunk,enc,next){if(!hide)output.write(chunk);next();}});
  const io=createInterface({input,output:sink,terminal:true,historySize:0});
  const abort=new AbortController();io.on('SIGINT',()=>abort.abort());io.on('close',()=>abort.abort());
  async function field(label,def='',secret=false){
    const title=label+(def?' ['+def+']':'')+' > ';
    if(secret){output.write(title);hide=true;}
    try{const value=await io.question(secret?'':title,{signal:abort.signal});return (secret?value:value.trim())||def;}
    catch{fail('DB 설정을 취소했습니다.');}finally{hide=false;if(secret)output.write('\n');}
  }
  try{
    if(!mode){
      output.write('\nAidot Express  |  처음 사용할 데이터베이스\n  1. Docker로 새 MariaDB 설치\n  2. 기존 MariaDB 또는 MySQL 연결\n  3. SQLite로 로컬 시험\n  0. 취소\n');
      const choice=await field('선택');
      mode=({1:'docker',2:'existing',3:'sqlite'})[choice];
      if(!mode)fail('DB 설정을 취소했습니다.');
    }
    if(mode==='sqlite')return {mode};
    if(mode==='docker')return {mode,port:await field('로컬 DB 포트','13306')};
    if(mode!=='existing')fail('잘못된 DB 방식입니다.');
    const host=await field('DB 주소',defaults.DB_HOST||'127.0.0.1');
    const port=await field('DB 포트',defaults.DB_PORT||'3306');
    const database=await field('전용 DB 이름',defaults.DB_DATABASE||'aidot_express');
    const user=await field('DB 사용자',defaults.DB_USER||'aidot');
    const password=await field('DB 비밀번호','',true);
    const ca=await field('CA 인증서 파일 경로 (기본 신뢰 저장소는 Enter)');
    return await approveExisting({mode,host,port,database,user,password,...(ca?{caFile:ca}:{})},field,output,connect);
  }finally{io.close();}
}
export async function getDatabasePlan({database,configFile,env=process.env,interactive=!!(process.stdin.isTTY&&process.stdout.isTTY)}={}) {
  if(configFile!==undefined){
    if(database!==undefined||!configFile)fail('--database와 --db-config는 함께 지정할 수 없습니다.');
    return readDatabasePlan(configFile);
  }
  let mode=database||env.DB_SETUP_MODE||env.DB_TYPE;
  if(mode==='mariadb'||mode==='mysql')mode='existing';
  if(!mode&&interactive)return askDatabase(undefined,env);
  if(!mode||mode==='sqlite')return {mode:'sqlite'};
  if(mode==='docker')return {mode,...(env.DB_PORT?{port:env.DB_PORT}:{}),...(env.DB_DATABASE?{database:env.DB_DATABASE}:{}),...(env.DB_USER?{user:env.DB_USER}:{}),...(env.AIDOT_DB_IMAGE?{imageFile:env.AIDOT_DB_IMAGE}:{})};
  if(mode!=='existing')fail('사용 가능한 DB 방식은 docker, existing, sqlite입니다.');
  if(interactive&&(!env.DB_PASSWORD||!env.DB_DATABASE||env.DB_ALLOW_MIGRATION!=='true'))return askDatabase(mode,env);
  return {mode,host:env.DB_HOST||'127.0.0.1',port:env.DB_PORT||3306,user:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_DATABASE,
    caFile:env.DB_TLS_CA_FILE||'',ssl:env.DB_SSL===undefined?undefined:/^(true|1)$/.test(env.DB_SSL),
    allowMigration:env.DB_ALLOW_MIGRATION==='true'||(!database&&!env.DB_SETUP_MODE&&['mariadb','mysql'].includes(env.DB_TYPE))};
}
export async function prepareDatabase(input,{dataDir,offline=true,ports=[],log=console.log,connect,docker}={}){
  const p=normalizeDatabasePlan(input);
  if(p.mode==='sqlite')return {DB_TYPE:'sqlite',DB_SETUP_MODE:'sqlite'};
  if(local(p.host)&&ports.map(Number).includes(p.port))fail('DB와 앱의 포트가 같습니다. 다른 DB 포트를 지정하세요.');
  if(p.mode==='docker'){
    const folder=path.join(dataDir,'db-docker'),passwordFile=path.join(folder,'app.secret');
    if(fs.existsSync(folder)&&!fs.lstatSync(folder).isDirectory())fail('Docker 데이터 경로를 확인하세요.');
    p.password=fs.existsSync(passwordFile)?regular(passwordFile,128):randomBytes(32).toString('hex');
    if(!/^[a-f0-9]{64}$/.test(p.password))fail('저장된 Docker 인증파일을 확인하세요.');
    if(!fs.existsSync(dataDir)){fs.mkdirSync(dataDir,{mode:0o700,recursive:true});protection.protectPath(dataDir,true);}
    const localArchive=path.join(root,'docker','mariadb-11.8.10-linux-amd64.tar');
    if(!p.imageFile&&fs.existsSync(localArchive))p.imageFile=localArchive;
    const provision=docker||(await import('./db-docker.mjs')).ensureDockerDatabase;
    try{await provision({...p,dataDir,offline,log});}
    catch(e){fail((e.safeMessage||'Docker 준비에 실패했습니다. Docker Engine 실행 상태, 이미지, 포트, 전용 볼륨을 확인하세요.'));}
  }
  const ca=p.caFile?readCa(p.caFile):undefined;
  const approval=approvals.get(input);
  const version=await checkServer(p,connect,ca,log,{approval});
  // The service must not depend on files in a user's home directory. Persist
  // exactly the public certificate bytes used for the successful TLS probe.
  if(ca&&dataDir){
    fs.mkdirSync(dataDir,{mode:0o700,recursive:true});
    const target=path.join(dataDir,'db-ca-'+createHash('sha256').update(ca).digest('hex').slice(0,20)+'.pem');
    if(fs.existsSync(target)){
      if(regular(target,1048576)!==ca)fail('저장된 DB 인증서의 내용이 일치하지 않습니다.');
    }else fs.writeFileSync(target,ca,{encoding:'utf8',flag:'wx',mode:0o600});
    p.caFile=target;
  }
  log('[DB] '+version+' 연결 확인 · '+(p.ssl?'TLS':'로컬')+(approval?.migrations?.changes.length===0?' · 기존 DB 유지':' · 최초 기동 시 마이그레이션'));
  return {DB_TYPE:'mariadb',DB_SETUP_MODE:p.mode,DB_HOST:p.host,DB_PORT:String(p.port),DB_USER:p.user,
    DB_PASSWORD:p.password,DB_DATABASE:p.database,DB_FALLBACK_TO_SQLITE:'false',DB_AUTO_CREATE_DATABASE:'false',
    DB_SSL:String(p.ssl),DB_TLS_CA_FILE:p.caFile||'',DB_SAMPLES:'none',DB_APP_SCHEMA:BUSINESS_SCHEMA,DB_SAMPLE_SCHEMA_SEPARATE:'false',DB_SAMPLE_SCHEMA:''};
}
