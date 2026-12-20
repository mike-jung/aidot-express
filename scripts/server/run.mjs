import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import { assertSecureNode } from '../../src/core/nodeSecurity.cjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { ensureDependencies } from '../startup-dependencies.mjs';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const bundleRoot = path.dirname(appRoot);

export function bootstrapMode(requested, noInstall = false) {
  const manifestFile = path.join(bundleRoot, 'SERVER_MANIFEST.json');
  let release;
  if (fs.existsSync(manifestFile)) {
    release = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    if (release.schema !== 1 || !['public', 'full'].includes(release.edition)) throw new Error('Invalid server release manifest');
    const packagedMode = release.dependenciesMode || 'offline';
    if (!['offline', 'online'].includes(packagedMode)) throw new Error('Invalid release dependency mode');
    if (requested && requested !== packagedMode) throw new Error('The packaged dependency mode cannot be overridden: ' + packagedMode);
    requested = packagedMode;
  }
  const mode = requested || 'online';
  if (!['offline', 'online'].includes(mode)) throw new Error('Use --dependencies offline or online');
  return { mode: noInstall ? 'offline' : mode, packaged: !!release };
}

// Limit port suggestions to first-run local terminals. Explicit ports, saved
// profiles and service/automation launches must retain their configured URLs.
async function freeLoopbackPort(port) {
  const {createServer}=await import('node:net');
  return new Promise((resolve,reject)=>{
    const probe=createServer(socket=>socket.destroy());
    probe.once('error',err=>['EADDRINUSE','EACCES'].includes(err.code)?resolve(false):reject(err));
    probe.listen({host:'127.0.0.1',port,exclusive:true},()=>probe.close(()=>resolve(true)));
  });
}

async function askPortChange(port,control) {
  const {createInterface}=await import('node:readline/promises');
  const io=createInterface({input:process.stdin,output:process.stdout,historySize:0});
  const abort=new AbortController();
  io.on('SIGINT',()=>abort.abort());
  io.on('close',()=>abort.abort());
  try {
    const answer=await io.question(
      '[시작] 기본 포트 7901 또는 7902를 사용할 수 없습니다.\n'+
      '기존 서비스를 유지하고 이 서버에 HTTPS '+port+'번과 제어 '+control+'번을 사용할까요? [y/N] > ',
      {signal:abort.signal});
    return /^(y|yes|예)$/i.test(answer.trim());
  } catch { return false; }
  finally { io.close(); }
}

export async function firstRunPorts(values,dataDir,{
  interactive=!!(process.stdin.isTTY&&process.stdout.isTTY),available=freeLoopbackPort,confirm=askPortChange
}={}) {
  if(!interactive||values['prepare-only']||values['db-config']!==undefined||
     values.port!==undefined||values['control-port']!==undefined||
     (values.bind!==undefined&&values.bind!=='127.0.0.1')||
     fs.existsSync(path.join(dataDir,'.env')))return {};
  for(let port=7901;port<=7929;port+=2){
    if(!await available(port)||!await available(port+1))continue;
    if(port===7901)return {};
    if(!await confirm(port,port+1))throw Error('설정을 취소했습니다. DB와 설정 파일을 변경하지 않았습니다.');
    return {port:String(port),'control-port':String(port+1)};
  }
  throw Error('빈 포트 쌍을 찾지 못했습니다. --port와 --control-port로 사용할 포트를 지정하세요.');
}


export async function main(args = process.argv.slice(2)) {
  const { values } = parseArgs({ args, options: {
    'license-status':{type:'boolean'}, 'license-file':{type:'string'}, 'license-mode':{type:'string'},
    'data-dir': { type: 'string' }, 'prepare-only': { type: 'boolean' }, 'no-install': { type: 'boolean' },
    dependencies: { type: 'string' }, hosts: { type: 'string' }, port: { type: 'string' },
    'control-port': { type: 'string' }, bind: { type: 'string' }, ip: { type: 'string' }, database: { type: 'string' }, 'db-config': {type:'string'}
  } });
  assertSecureNode();
  const { mode, packaged } = bootstrapMode(values.dependencies, values['no-install']);
  // No application modules may be loaded before this point: an online bundle
  // deliberately contains no app/node_modules. The helper uses Node built-ins only.
  await ensureDependencies(appRoot, { mode, includeDev: false, log: message => console.log('[bootstrap] ' + message) });
  const { ensureServiceConfig, absoluteDirectory } = await import('./config.mjs');
  const defaultDataDir = packaged ? path.join(bundleRoot, 'data') : path.join(bundleRoot, path.basename(appRoot) + '-server-data');
  const dataDir = absoluteDirectory(values['data-dir'] || process.env.AIDOT_DATA_DIR || defaultDataDir);
  if(values['license-status']){
    if(values['license-file']!==undefined || values['license-mode']!==undefined)throw Error('--license-status is read-only');
    return showLicenseStatus(dataDir);
  }
  if(values['license-mode']!==undefined && !['enterprise','public'].includes(values['license-mode']))
    throw Error('--license-mode public|enterprise');
  if(values['license-file']!==undefined && (!values['license-file'] || values['license-mode']==='public'))
    throw Error('Use --license-file FILE with Enterprise or use --license-mode public separately');
  Object.assign(values,await firstRunPorts(values,dataDir));
  const cfg = await ensureServiceConfig({ dataDir, hosts: values.hosts, ip: values.ip, port: values.port,
    controlPort: values['control-port'], bind: values.bind, dbSetup:{database:values.database,configFile:values['db-config'],offline:mode==='offline'} });
  if(values['license-mode'] || values['license-file'])
    await configureLicense(cfg,values['license-mode']||'enterprise',values['license-file']);
  const edition = JSON.parse(fs.readFileSync(path.join(appRoot,'package.json'),'utf8')).aidotEdition;
  if (packaged && edition === 'public') {
    const {startPairedEnterprise} = await import('./enterprise-launch.mjs');
    if (await startPairedEnterprise({dataDir:cfg.dataDir,env:cfg.env,prepareOnly:values['prepare-only']})) return;
  }
  // On restart check the saved endpoint first. System service accounts do
  // not need access to the Docker socket while the managed database is up.
  if (!cfg.created && cfg.env.DB_SETUP_MODE === 'docker' && !values['prepare-only']) {
    const { probeDatabase, prepareDatabase }=await import('./db-choice.mjs');
    const {DB_HOST:host,DB_USER:user,DB_PORT:dbPort,DB_DATABASE:database,DB_PASSWORD:password}=cfg.env;
    if (host!=='127.0.0.1') throw Error('[DB_SETUP] Docker DB는 로컬에서만 연결할 수 있습니다.');
    try {await probeDatabase({host,user,port:Number(dbPort),database,password});}
    catch {
      const secret=path.join(dataDir,'db-docker','app.secret');
      if(!fs.existsSync(secret)||!fs.lstatSync(secret).isFile()||fs.readFileSync(secret,'utf8')!==password)
        throw Error('[DB_SETUP] 기존 Docker 인증 정보가 없어 자동 재구성을 중단했습니다. 원래 데이터 경로와 볼륨을 확인하세요.');
      await prepareDatabase({mode:'docker',user,port:dbPort,database},{dataDir,offline:mode==='offline',ports:[cfg.port,cfg.controlPort]});
    }
  }
  process.chdir(appRoot);
  process.env.AIDOT_ENV_FILE = cfg.envFile;
  process.env.AIDOT_DATA_DIR = cfg.dataDir;
  process.env.AIDOT_ENV_EXCLUSIVE = 'true';
  process.env.AIDOT_SERVICE_MODE = '1';
  process.env.NODE_ENV = 'production';
  // prepare-only returns before the regular config loader. Apply the same
  // license settings here so Public mode never prepares an Enterprise helper.
  for (const key of ['AIDOT_LICENSE_MODE','AIDOT_LICENSE_FILE','AIDOT_LICENSE_SIGNATURE_POLICY']) {
    if (Object.hasOwn(cfg.env,key)) process.env[key] = cfg.env[key];
  }
  const validation = spawnSync(process.execPath, ['--input-type=module', '-e',
    "await import('./src/config/index.js');"], { cwd: appRoot, env: process.env, encoding: 'utf8', timeout: 30000, windowsHide: true });
  if (validation.error || validation.status !== 0) {
    if (validation.stderr) console.error(validation.stderr.trim());
    throw new Error('Service configuration preflight failed; existing settings and certificates were preserved');
  }
  console.log(`[bootstrap] ${cfg.created ? 'Created' : 'Preserved'} service configuration: ${cfg.envFile}`);
  console.log(`[bootstrap] ${mode} dependencies verified; HTTPS console: ${cfg.url}`);
  if (cfg.created) console.log(`[bootstrap] Trust the public CA ${cfg.env.HTTPS_CA_FILE}; web console sign-in help: docs/SERVER_INSTALL.md#browser-console.`);
  if (values['prepare-only'] && edition !== 'public' &&
      (await import('../../src/core/license/license.js')).enterpriseEnabled()) {
    const {prepareBoard} = await import('../../lib/admin/board/prepare.mjs');
    prepareBoard(cfg.dataDir,{AIDOT_BOARD_ENABLED:process.env.AIDOT_BOARD_ENABLED,...cfg.env});
  }
  if (values['prepare-only']) { console.log('[bootstrap] Preparation complete; migrations run on server start.'); return; }
  // One owner for both children. Public and pre-upgrade bundles do not contain the optional HA module.
  const operations=path.join(appRoot,'scripts/server/ha-ops.mjs');
  if (edition==='full' && fs.existsSync(operations)) {
    const {attachOperations}=await import(pathToFileURL(operations).href);
    attachOperations(cfg,(await import('../../src/core/license/license.js')).enterpriseEnabled());
  } else if(fs.existsSync(path.join(cfg.dataDir,'managed-front.json'))) {
    throw Error('The requested front is missing. Install the Full HA server package.');
  }
  // Run in the service process, preserving supervisor shutdown/IPC handlers.
  // The normal server boot runs pending migrations and controls /health/ready.
  await import('../../src/loader/register.mjs');
  await import(pathToFileURL(path.join(appRoot, 'src/supervisor.js')).href);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error('Server bootstrap: ' + error.message); process.exitCode = 1; });
}

// This command only reports the next start. It does not open a socket, create a
// database, refresh TLS credentials or change a running server's license.
async function showLicenseStatus(dataDir){
  const {default:io}=await import('../../src/core/httpsConfig.cjs');
  const {resolveLicenseFile,createLicenseStore,fullInstalled,licenseMode}=await import('../../src/core/license/license.js');
  const settings={...process.env,...io.readEnv(path.join(dataDir,'.env'))};
  const file=resolveLicenseFile(dataDir,settings), mode=licenseMode(settings);
  const state=createLicenseStore({file,required:mode==='enterprise',env:settings}).status(true);
  const next=mode!=='public'&&(state.state==='active'||(state.state==='off'&&mode==='auto'&&fullInstalled));
  const addon=!fullInstalled?await (await import('./enterprise-launch.mjs')).selectEnterprise({dataDir,env:settings}):null;
  const edition=addon?.blocked?'Blocked':next&&(fullInstalled||addon?.available)&&!addon?.protectionOnly?'Enterprise':'Public';
  const lic=state.license;
  console.log(JSON.stringify({nextStart:edition,mode,file,state:state.state,site:lic?.site??null,licenseId:lic?.licenseId??null,
    signaturePolicy:state.signaturePolicy,algorithm:lic?.alg??(lic?'Ed25519':null),keyId:lic?.keyId??null,
    type:lic?.type??null,issuedAt:lic?.issuedAt??null,expiresAt:lic?.expiresAt??null,
    daysLeft:lic?.expiresAt?Math.max(0,Math.ceil((Date.parse(lic.expiresAt)-Date.now())/86400000)):null,
    ...(addon?.protectionOnly?{protectionOnly:true}:{}),
    ...(addon?.reason&&addon.reason!=='PUBLIC'?{packageStatus:addon.reason}:{})},null,2));
}
async function configureLicense(cfg,mode,source){
  const {default:io}=await import('../../src/core/httpsConfig.cjs');
  const {resolveLicenseFile,createLicenseStore}=await import('../../src/core/license/license.js');
  const {default:dotenv}=await import('dotenv');
  const {dataDir,envFile,env}=cfg;
  const file=resolveLicenseFile(dataDir,{...process.env,...env});
  const store=createLicenseStore({file,required:true,env:{...process.env,...env}});
  if(!source&&mode==='enterprise'&&store.status(true).state!=='active')
    throw Error('유효한 라이선스 파일을 먼저 지정하세요. --license-file FILE');
  const original=fs.readFileSync(envFile);
  const text=io.decodeEnv(original);
  const edit=/^[ \t]*(?:export[ \t]+)?AIDOT_LICENSE_MODE[ \t]*(?:=|:[ \t]+)[^\r\n]*/gm;
  const line='AIDOT_LICENSE_MODE='+mode;
  const nl=text.includes('\r\n')?'\r\n':'\n';
  const changed=edit.test(text)?text.replace(edit,line):text+(text.endsWith('\n')?'':nl)+line+nl;
  const expected={...dotenv.parse(text),AIDOT_LICENSE_MODE:mode};
  const after=dotenv.parse(changed);
  if(Object.keys(after).length!==Object.keys(expected).length||Object.entries(expected).some(([k,v])=>after[k]!==v))
    throw Error('Check duplicate or multiline .env settings');
  const committed=()=>{
    if(!fs.readFileSync(envFile).equals(original))throw Error('.env changed during update');
    if(changed!==text){
      const tmp=envFile+'.'+randomUUID()+'.tmp';
      try {io.writePrivateFile(tmp,changed);fs.renameSync(tmp,envFile);}
      finally {fs.rmSync(tmp,{force:true});}
    }
    env.AIDOT_LICENSE_MODE=mode;
  };
  if(source){
    if(path.dirname(file)!==path.join(dataDir,'license') || !/\.(?:json|lic|license)$/i.test(file))
      throw Error('AIDOT_LICENSE_FILE points outside the managed license folder. Replace the file at its configured location.');
    const entry=fs.lstatSync(source);
    if(!entry.isFile()||entry.size>16384)throw Error('LICENSE_INVALID');
    store.apply(fs.readFileSync(source,'utf8'),{committed});
  } else committed();
  console.log('[bootstrap] License mode: '+mode);
}
