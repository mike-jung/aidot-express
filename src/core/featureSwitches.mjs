// Use the same highest priority file as the config loader and the console editor.
import {loginRule,stronger} from './loginPolicy.mjs';
import {identityPolicy} from '../security/policy.js';
import path from 'node:path';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import config, { activeTransport, loadedEnvFiles } from '../config/index.js';
import envFiles from './httpsConfig.cjs';
import {socketConfiguration, socketScope} from './socketConfig.mjs';
import {enterpriseEnabled} from './license/license.js';

// Installed code and the current entitlement can differ after a mode change.
// Runtime listeners are attached to an existing server only on process start.
let listeners;
const hasEnterprise = () => config.edition === 'full' && enterpriseEnabled();
export function setEnterpriseListeners({remoteSupport, bxp}) {
  listeners = {remoteSupport:!!remoteSupport, bxp:!!bxp};
}
export function remoteSupportEnabled() {
  return hasEnterprise() && (listeners?.remoteSupport ?? !!process.env.AIDOT_BOARD_ADDON_DIR);
}

export function featuresEnvPath() {
  if (loadedEnvFiles.length) return loadedEnvFiles[0];
  if (process.env.AIDOT_ENV_FILE) return path.resolve(process.env.AIDOT_ENV_FILE);
  const root = process.env.AIDOT_DATA_DIR || process.env.ELECTRON_USER_DATA_PATH || process.env.ELECTRON_USER_DATA;
  return root ? path.resolve(root, '.env') : fileURLToPath(new URL('../../.env', import.meta.url));
}

export function featuresDirectory() {
  return path.dirname(featuresEnvPath());
}

// No model installation or network connection is implied by enabling the menu.
export function aiAssistantEnabled() {
  const value = process.env.FEATURE_AI_ASSISTANT;
  return value === undefined || /^(?:1|true|yes|on)$/i.test(value.trim());
}

function feature(key, env, label, description, read, apply) {
  return {key, env, label, description, read, apply, restart: !apply};
}

// Feature metadata is never a command string or an arbitrary environment map.
// A menu toggle never promotes a database, unlocks an account, or changes a key.
function catalog() {
  const common = [
    feature('aiAssistantEnabled','FEATURE_AI_ASSISTANT','AI 작업실','작업실 메뉴와 대화 기능을 함께 제어합니다.',
      aiAssistantEnabled, on => { process.env.FEATURE_AI_ASSISTANT = String(on); }),
    feature('trace','TRACE_ENABLED','요청 추적','요청 처리 단계를 DB에 저장합니다.',
      () => config.trace.enabled !== false, on => { config.trace.enabled = on; }),
    feature('traceSampleGet','TRACE_SAMPLE_GET','익명 조회 기록','요청 추적이 켜져 있을 때 빠른 익명 GET도 기록합니다.',
      () => config.trace.sampleGet, on => { config.trace.sampleGet = on; }),
    feature('logScanWorker','LOG_SCAN_WORKER','로그 검색 분리','별도 작업 스레드에서 로그를 검색합니다.',
      () => config.logView.worker !== false, on => { config.logView.worker = on; }),
    feature('logAdmin','LOG_ADMIN','관리자 로그','관리자 요청과 서비스 진단 기록을 추가합니다.', () => config.log.admin),
    feature('logSql','LOG_SQL','SQL 로그 파일','SQL 실행 기록을 별도 파일에도 저장합니다.', () => config.log.sql),
    feature('logInternal','LOG_INTERNAL','내부 진단 로그','서버 내부 동작을 추가로 기록합니다.', () => config.log.internal),
  ];
  // These options have meaning only if started by the corresponding launcher.
  if (process.env.AIDOT_SOURCE_LAUNCH === '1' && process.env.AIDOT_SERVICE_MODE !== '1' && config.env !== 'production') {
    common.push(
      feature('autoInstall','AIDOT_AUTO_INSTALL','의존성 자동 설치','소스 실행 시 누락되거나 변경된 패키지를 설치합니다. 끄면 설치 상태만 확인합니다.',
        () => process.env.AIDOT_START_AUTO_INSTALL === '1'),
      feature('autoBuild','AIDOT_AUTO_BUILD','콘솔 자동 빌드','소스 실행 시 변경된 콘솔을 다시 빌드합니다.',
        () => process.env.AIDOT_START_AUTO_BUILD === '1'),
    );
  }
  if (process.env.AIDOT_SUPERVISED === '1' && process.env.AIDOT_SERVICE_MODE !== '1') {
    common.push(
      feature('watchdog','SUPERVISOR_WATCHDOG','서버 응답 감시','감독 프로세스가 주기적으로 서버 응답을 확인합니다.', () => config.control.watchdog.enabled),
      feature('restartOnExit','SUPERVISOR_RESTART_ON_EXIT','비정상 종료 시 재시작','감독 프로세스가 정해진 한도 안에서 서버를 다시 시작합니다.', () => config.control.watchdog.restartOnExit),
    );
  }
  const enterprise = hasEnterprise() ? [
    feature('backup','FEATURE_BACKUP','백업 및 복원','백업 관리 메뉴를 표시합니다.',
      () => config.features.backup, on => { config.features.backup=on; }),
    feature('secureColumns','FEATURE_SECURE_COLUMNS','DB 컬럼 암호화','관리 메뉴만 전환합니다. 저장된 암호화 정책은 유지됩니다.',
      () => config.features.secureColumns, on => { config.features.secureColumns=on; }),
    feature('ha','FEATURE_HA','이중화','관리 메뉴만 전환합니다. 서버 역할과 복제 상태는 유지됩니다.',
      () => config.features.ha, on => { config.features.ha=on; }),
    feature('mciGenerator','EAI_ENABLED','EAI 연동','전문 생성 메뉴와 생성 API를 제어합니다.',
      () => config.mci.generatorEnabled, on => { config.mci.generatorEnabled=on; process.env.EAI_ENABLED=String(on); }),
    feature('remoteSupport','AIDOT_BOARD_ENABLED','서버 원격 지원','HTTPS 서버에서 현장 담당자의 승인 후 화면을 공유합니다.',
      remoteSupportEnabled),
    feature('bxp','SOCKET_ENABLED','BXP 전송','전체 업무 API 또는 선택한 API에 적용합니다. HTTPS와 같은 포트를 사용합니다.',
      () => listeners?.bxp ?? !!config.server.socket),
  ] : [];
  return [...common.map(f=>({...f,scope:'common'})),...enterprise.map(f=>({...f,scope:'enterprise'}))];
}

export function isFeatureEnabled(key) {
  return !!catalog().find(item => item.key === key)?.read();
}

function flag(value) {
  return /^(?:1|true|yes|on)$/i.test(String(value).trim());
}
function desired(f, saved) {
  if (f.key==='remoteSupport' && !Object.hasOwn(saved,f.env)) {
    return flag(process.env.AIDOT_BOARD_ENABLED ?? 'true') && activeTransport.enabled;
  }
  if (f.key==='bxp' && !Object.hasOwn(saved,f.env)) return flag(process.env.SOCKET_ENABLED);
  if (f.key==='mciGenerator' && (saved.EAI_ENABLED!==undefined || saved.MCI_GENERATOR_ENABLED!==undefined)) {
    return flag(saved.EAI_ENABLED) || flag(saved.MCI_GENERATOR_ENABLED);
  }
  return Object.hasOwn(saved,f.env) ? flag(saved[f.env]) : !!f.read();
}
function fail(status, message) {
  throw Object.assign(new Error(message), {status});
}
function readFile() {
  const file = featuresEnvPath();
  const stat = fs.lstatSync(file,{throwIfNoEntry:false});
  if (stat && (!stat.isFile() || stat.nlink !== 1 || stat.size > 1024*1024)) {
    fail(409,'서버 설정 파일의 경로와 크기를 확인해 주세요.');
  }
  return stat ? envFiles.decodeEnv(fs.readFileSync(file)) : '';
}

export function getFeatureSettings() {
  const saved = dotenv.parse(readFile());
  const items = catalog().map(f => ({
    key:f.key, env:f.env, scope:f.scope, label:f.label, description:f.description,
    ...(f.key==='mciGenerator'?{noteKey:'set_eaiHint'}:{}),
    restart:f.restart, enabled:desired(f,saved), effective:!!f.read(),
  }));
  const current = Object.fromEntries(items.map(f=>[f.key,f.enabled]));
  const effective = Object.fromEntries(items.map(f=>[f.key,f.effective]));
  const pendingRestart = items.filter(f=>f.effective!==f.enabled).map(f=>f.key);
  const result = {edition:hasEnterprise()?'full':'public',items,current,effective,pendingRestart};
  if (result.edition === 'full') {
    const env = {...process.env,...saved};
    const active = config.server.socket;
    let policy;
    try {
      policy = socketScope(env);
      result.bxpScope = policy.scope;
      result.bxpPrefixes = policy.scope === 'all' ? '' : policy.prefixes.join(',');
      result.bxpRequired = policy.requireBxp;
    } catch {
      // A disabled or manually edited setting must still be repairable in the
      // console. Never display a bad allowlist as an unrestricted scope.
      result.bxpScope = 'selected';
      result.bxpPrefixes = env.SOCKET_API_PREFIXES || '';
      result.bxpRequired = false;
    }
    if (current.bxp && effective.bxp && active && (!policy || policy.scope !== active.scope ||
      policy.requireBxp !== active.requireBxp || policy.prefixes.join(',') !== active.prefixes.join(','))) {
      pendingRestart.push('bxp');
    }
  }
  return result;
}

function saveFile(original, pairs) {
  const file=featuresEnvPath();
  const before=dotenv.parse(original);
  const newline=original.includes('\r\n') ? '\r\n' : '\n';
  let text=original;
  for (const [key,value] of Object.entries(pairs)) {
    const line=key+'='+value;
    const pattern=new RegExp('^[ \\t]*(?:export[ \\t]+)?'+key+'[ \\t]*(?:=|:[ \\t]+)[^\\r\\n]*','gm');
    if(pattern.test(text)) text=text.replace(pattern,()=>line);
    else text+=(text && !text.endsWith('\n') ? newline : '')+line+newline;
  }
  // Preserve unrelated settings, including quoted, multiline and private credentials.
  const parsed=dotenv.parse(text);
  const expected={...before,...pairs};
  if(Object.keys(parsed).length!==Object.keys(expected).length ||
      Object.entries(expected).some(([k,v])=>parsed[k]!==v)) {
    fail(409,'여러 줄로 된 설정과 중복 항목을 확인해 주세요.');
  }
  if(text===original) return;
  const temporary=file+'.'+randomUUID()+'.tmp';
  try {
    envFiles.writePrivateFile(temporary,text);
    if(readFile()!==original) fail(409,'다른 변경이 있습니다. 설정을 다시 열어 주세요.');
    fs.renameSync(temporary,file);
  } finally { fs.rmSync(temporary,{force:true}); }
}

function checkBxp(input, saved, pairs) {
  const hasScope=Object.hasOwn(input,'bxpScope');
  const hasPaths=Object.hasOwn(input,'bxpPrefixes');
  if(!hasScope && !hasPaths && input.bxp !== true) return;
  const env={...process.env,...saved};
  if(hasScope && !['all','selected'].includes(input.bxpScope)) fail(400,'BXP 전송 범위를 확인하세요.');
  if(hasPaths && (typeof input.bxpPrefixes !== 'string' || /[\r\n\0]/.test(input.bxpPrefixes))) {
    fail(400,'BXP 경로는 쉼표로 구분해 주세요.');
  }
  if(hasScope) {
    env.SOCKET_API_SCOPE=input.bxpScope;
    if(input.bxpScope==='all') env.SOCKET_API_PREFIXES='';
  } else if(hasPaths) {
    // Old versions sent just a list. An empty list must never widen access.
    if(!input.bxpPrefixes.trim()) fail(400,'업무 API 경로를 추가하세요.');
    if(env.SOCKET_API_SCOPE!==undefined) env.SOCKET_API_SCOPE='selected';
  }
  if(hasPaths) env.SOCKET_API_PREFIXES=input.bxpPrefixes;
  let policy;
  try {
    policy=socketScope(env);
  } catch {
    fail(400,'BXP에 사용할 업무 API 경로 또는 필터를 확인하세요.');
  }
  if(!activeTransport.enabled && input.bxp!==false) fail(409,'BXP를 켜기 전에 HTTPS로 서버를 시작하세요.');
  try {
    socketConfiguration({...env,SOCKET_ENABLED:'true'},config.env);
  } catch {
    fail(400,'BXP 압축 대상과 허용 출처 설정을 확인하세요.');
  }
  if(policy.requireBxp) pairs.SOCKET_API_SCOPE=policy.scope;
  pairs.SOCKET_API_PREFIXES=policy.scope==='all' ? '' : policy.prefixes.join(',');
}

// Only an already validated timing may be persisted here. Do not rewrite the
// current HA mode, credentials, peer, witness or role hook for a single edit.
export function saveHaTimingSetting(key,value) {
  if(!hasEnterprise()||config.ha?.topology==='independent')fail(403,'이 설치본에서 변경할 수 없습니다.');
  const names={tickMs:'HA_TICK_MS',demoteMs:'HA_DEMOTE_MS',takeoverMs:'HA_TAKEOVER_MS',
    minHoldMs:'HA_MIN_HOLD_MS',maxReplicaLagSec:'HA_MAX_LAG_SEC'};
  if(!Object.hasOwn(names,key)||!Number.isSafeInteger(value)||value<0)fail(400,'이중화 시간을 확인합니다.');
  saveFile(readFile(),{[names[key]]:String(value)});
}

// The MCI controller performs a separate sandbox readiness check. Never
// expose this flag via the general feature endpoint.
export function saveMciSandboxEnabled(on) {
  if (!hasEnterprise() || typeof on !== 'boolean') fail(400,'지원하지 않는 설정입니다.');
  saveFile(readFile(), {FEATURE_MCI_SANDBOX:String(on)});
}

// Invoked only by the authenticated product-license controller after validation.
export function saveLicenseMode(mode) {
  if (!['public','enterprise'].includes(mode)) fail(400,'지원하지 않는 사용 버전입니다.');
  saveFile(readFile(), {AIDOT_LICENSE_MODE:mode});
  process.env.AIDOT_LICENSE_MODE=mode;
}

export function saveFeatureSettings(input) {
  if (!input || typeof input!=='object' || Array.isArray(input) || !Object.keys(input).some(k=>k!=='requestCode')) {
    fail(400,'변경할 기능을 선택하세요.');
  }
  const known=new Map(catalog().map(f=>[f.key,f]));
  const original=readFile();
  const saved=dotenv.parse(original);
  const pairs={};
  const apply=[];
  for(const [key,value] of Object.entries(input)) {
    if(key==='requestCode') continue;
    if((key==='bxpPrefixes' || key==='bxpScope') && known.has('bxp')) continue;
    const entry=known.get(key);
    if(!entry) fail(400,'이 서버에서 지원하는 기능만 설정할 수 있습니다.');
    if(typeof value!=='boolean') fail(400,'켜기 또는 끄기를 선택하세요.');
    if(key==='remoteSupport' && value && !activeTransport.enabled) fail(409,'HTTPS 서버에서 원격 지원을 켜세요.');
    pairs[entry.env]=String(value);
    if(key==='mciGenerator' && saved.MCI_GENERATOR_ENABLED!==undefined) pairs.MCI_GENERATOR_ENABLED=String(value);
    if(entry.apply) apply.push(()=>entry.apply(value));
  }
  if(known.has('bxp')) checkBxp(input,saved,pairs);
  saveFile(original,pairs);
  for(const update of apply) update();
  return getFeatureSettings();
}

// Dedicated settings only. Never return the managed environment or accept its keys from a client.
const retentionKeys={access:'ACCESS_RETENTION_DAYS',trace:'TRACE_RETENTION_DAYS',metrics:'METRICS_RETENTION_DAYS'};
export function getRetentionSettings() {
  const saved=dotenv.parse(readFile());
  return Object.fromEntries(Object.entries(retentionKeys).map(([name,key])=>{
    const effective=config[name].retentionDays;
    const configured=saved[key]===undefined ? effective :
      (/^[0-9]{1,6}$/.test(saved[key]) ? Number(saved[key]) : null);
    return [name,{effective,configured}];
  }));
}

export function saveRetentionSettings(values,expected) {
  if(!hasEnterprise()) fail(403,'Enterprise에서 보관 설정을 변경할 수 있습니다.');
  if (!values || typeof values!=='object' || Array.isArray(values) || !Object.keys(values).length) {
    fail(400,'보관 기간을 변경할 항목을 지정합니다.');
  }
  const saved=readFile();
  const current=getRetentionSettings();
  const pairs={};
  for (const [name,days] of Object.entries(values)) {
    if(!Object.hasOwn(retentionKeys,name) || !Number.isInteger(days) || days<1 || days>730) {
      fail(400,'접속 로그, 요청 추적 또는 통계 보관 기간을 1~730일 사이로 지정합니다.');
    }
    const {effective,configured}=current[name];
    if(effective!==expected?.[name]?.effective || configured!==expected?.[name]?.configured) {
      fail(409,'검토 중 보관 설정이 변경되었습니다. 다시 확인합니다.');
    }
    if(![effective,configured].every(value=>Number.isSafeInteger(value) && value>0 && days>=value)) {
      fail(409,'자동 정리로 기존 기록이 삭제될 수 있어 보관일을 줄이거나 무기한 설정을 바꾸지 않습니다.');
    }
    pairs[retentionKeys[name]]=String(days);
  }
  saveFile(saved,pairs);
  for (const [name,days] of Object.entries(values)) config[name].retentionDays=days;
  return getRetentionSettings();
}

// One bounded, strengthening change. Never switch authentication modes or
// write credentials. The caller passes the currently active identity service.
export function getLoginSetting(key,core) {
  if(!hasEnterprise())fail(403,'Enterprise 전용 기능입니다.');
  const rule=loginRule(key,!!core);
  if(!rule||!!core!==(config.identity?.enabled===true))fail(409,'현재 인증 방식에서 사용할 수 없는 정책입니다.');
  const raw=dotenv.parse(readFile())[rule.env];
  const effective=(core?core.policy('admin'):config.auth)[rule.field];
  const configured=raw===undefined?effective:/^[1-9]\d{0,5}$/.test(raw)?Number(raw):null;
  return {effective,configured,enhanced:!!core};
}
export function saveLoginSetting(key,value,expected,core) {
  const original=readFile(),current=getLoginSetting(key,core);
  const rule=loginRule(key,!!core);
  if(current.enhanced!==expected?.enhanced||current.configured!==expected.configured||
    current.effective!==expected.effective||current.configured!==current.effective||
    !stronger(rule,value,current.effective))fail(409,'기존 정책과 승인한 변경을 확인합니다.');
  const policy=core&&identityPolicy('admin',{...core.policy('admin'),[rule.field]:value});
  saveFile(original,{[rule.env]:String(value)});
  if(core)core.policies.admin=policy;
  else config.auth[rule.field]=value;
  return getLoginSetting(key,core);
}

// Self-registration can be closed without changing existing identities.
// This operation cannot open enrollment or change authentication providers.
const enrollmentKeys={members:'AUTH_SIGNUP_OPEN',admin:'ADMIN_SIGNUP_OPEN'};
export function enrollmentSetting(realm){
  if(!hasEnterprise()||!Object.hasOwn(enrollmentKeys,realm))fail(403,'가입 설정 범위를 확인합니다.');
  const effective=realm==='members'?config.auth.registrationOpen:config.auth.adminSignupOpen;
  const saved=dotenv.parse(readFile())[enrollmentKeys[realm]];
  return {effective,configured:saved===undefined?effective:/^(true|1)$/.test(saved)?true:/^(false|0)$/.test(saved)?false:null};
}
export function closeEnrollment(realm){
  const original=readFile(),state=enrollmentSetting(realm);
  if(state.effective!==true||state.configured!==true)fail(409,'가입 허용 상태가 다릅니다.');
  saveFile(original,{[enrollmentKeys[realm]]:'false'});
  if(realm==='members')config.auth.registrationOpen=false;
  else config.auth.adminSignupOpen=false;
  return enrollmentSetting(realm);
}
