#!/usr/bin/env node
/**
 * scripts/start.mjs — `npm start` 한 번으로 전부 준비해서 서버를 띄우는 오케스트레이터.
 *
 *  순서
 *   0) Node.js LTS 보안 패치 기준 확인
 *   1) 필수 의존성과 실제 native 동작을 확인. online 모드에서만 ci/install 및 승인된 빌드 실행
 *   2) .env 가 없으면 SQLite 기본값과 랜덤 시크릿으로 생성. Full은 첫 기동에 HTTPS도 준비
 *   2a) 실제 서버 설정/TLS 검증 — 인증서 누락 시 콘솔 빌드 전에 복구 방법 안내
 *   3) 관리자 콘솔(admin-client):
 *        - admin-client/src, index.html, vite.config.js, public 의 내용 해시가 바뀌었거나 dist 가 없으면 `vite build`
 *        - 빌드가 필요한데 설치된 빌드 의존성이 lockfile과 다르면 먼저 `npm install`
 *   4) DB 마이그레이션: 서버가 기동하면서 자동 적용 (src/database/migrationRunner.js) — 별도 명령 불필요
 *   5) 서버 기동: supervisor(컨트롤 API) → 메인 서버
 *
 *  옵션 (환경변수 / 인자)
 *   --offline / --no-install   AIDOT_AUTO_INSTALL=false   설치·네트워크 복구 없이 의존성 검증
 *   --no-build     AIDOT_AUTO_BUILD=false     콘솔 자동 빌드 건너뜀
 *   --force-build                             해시와 무관하게 콘솔 빌드
 *   --prepare-only                            준비 단계만 수행하고 서버는 띄우지 않음 (CI/설치 검증용)
 *   --skip-env-pause                          이전 버전 호환 옵션 (이제 첫 실행도 자동 진행)
 *   --main                                    supervisor 없이 메인 서버만 기동 (기존 start:main 과 동일)
 *
 *  상태 파일: .cache/*.hash (git 에 포함하지 않음)
 */
import fs from 'node:fs';
import { assertSecureNode } from '../src/core/nodeSecurity.cjs';
import { serverRuntime } from '../src/core/serverRuntime.cjs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import util from 'node:util';
import { ensureEnvSecret } from '../src/core/secretPolicy.cjs';
import { ensureDependencies, hasInstalledDevDependencies, npmCommand } from './startup-dependencies.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
// Read only these two launch choices before npm/dotenv are available. An
// explicit offline/no-build launch always wins over a saved console setting.
const preferencesFile = path.resolve(process.env.AIDOT_ENV_FILE || path.join(root, '.env'));
const preferences = typeof util.parseEnv === 'function' && fs.existsSync(preferencesFile)
  ? util.parseEnv(fs.readFileSync(preferencesFile,'utf8').replace(/^\uFEFF/,'')) : {};
const flag = (name, envKey) => !args.has(`--no-${name}`) &&
  !/^(false|0|off|no)$/i.test(process.env[envKey] ?? preferences[envKey] ?? 'true');
const AUTO_INSTALL = flag('install', 'AIDOT_AUTO_INSTALL');
const DEPENDENCY_MODE = args.has('--offline') || !AUTO_INSTALL ? 'offline' : (process.env.AIDOT_DEPENDENCY_MODE || 'online');
const AUTO_BUILD = flag('build', 'AIDOT_AUTO_BUILD');
const FORCE_BUILD = args.has('--force-build');
const PREPARE_ONLY = args.has('--prepare-only');
const MAIN_ONLY = args.has('--main');
const cacheDir = path.join(root, '.cache');

const log = (m) => process.stdout.write(`[start] ${m}\n`);
const warn = (m) => process.stderr.write(`[start] ⚠ ${m}\n`);

function run(cmd, cmdArgs, cwd) {
  log(`$ ${cmd} ${cmdArgs.join(' ')}   (cwd=${path.relative(root, cwd) || '.'})`);
  const execution = cmd === 'npm' ? npmCommand(cmdArgs) : { command: cmd, args: cmdArgs, shell: false };
  const r = spawnSync(execution.command, execution.args, { cwd, stdio: 'inherit', shell: false, env: process.env });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} ${cmdArgs.join(' ')} 실패 (exit=${r.status})`);
}
function hashFiles(files) {
  const h = crypto.createHash('sha256');
  for (const f of files) {
    if (!fs.existsSync(f)) continue;
    h.update(path.relative(root, f)); h.update('\0');
    h.update(fs.readFileSync(f)); h.update('\0');
  }
  return h.digest('hex');
}
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist' || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out.sort();
}
const readHash = (name) => { try { return fs.readFileSync(path.join(cacheDir, name), 'utf8').trim(); } catch { return null; } };
const writeHash = (name, v) => { fs.mkdirSync(cacheDir, { recursive: true }); fs.writeFileSync(path.join(cacheDir, name), v); };

/* 0) Node 버전 */
{
  const exec = serverRuntime(root);
  if (exec !== process.execPath) {
    const env = {...process.env, PATH: path.dirname(exec) + path.delimiter + process.env.PATH};
    delete env.npm_execpath;
    const r = spawnSync(exec,process.argv.slice(1),{stdio:'inherit',env});
    if (r.error) throw r.error;
    process.exit(r.status ?? 1);
  }
  assertSecureNode();
  log(`Node.js ${process.versions.node} OK`);
}

/* 1) stdlib-only bootstrap: application imports follow dependency validation. */
{
  await ensureDependencies(root, { mode: DEPENDENCY_MODE, includeDev: hasInstalledDevDependencies(root), log });
  writeHash('deps-root.hash', hashFiles([path.join(root, 'package.json'), path.join(root, 'package-lock.json')]));
}

/* 2) .env 준비 — 최초 생성 때만 환경값을 반영하고 기존 파일은 수정하지 않는다. */
{
  const envPath = process.env.AIDOT_ENV_FILE ? path.resolve(process.env.AIDOT_ENV_FILE) : path.join(root, '.env');
  const example = path.join(root, '.env.example');
  const dbOption=name=>{
    const args=process.argv.slice(2),i=args.findIndex(a=>a===name||a.startsWith(name+'='));
    if(i<0)return undefined;
    const v=args[i]===name?args[i+1]:args[i].slice(name.length+1);
    if(!v||v.startsWith('--'))throw Error('Missing value for '+name);
    return v;
  };
  const configFile=dbOption('--db-config'),database=dbOption('--database');
  if(fs.existsSync(envPath)&&(configFile!==undefined||database!==undefined))throw Error('[DB_SETUP] 기존 .env 설정을 보존했습니다. 새 설정은 별도 데이터 경로로 server:run을 사용하세요.');
  if (!fs.existsSync(envPath)) {
    if (process.env.AIDOT_ENV_FILE) throw new Error('AIDOT_ENV_FILE does not exist; existing service configuration must be restored explicitly.');
    if (!fs.existsSync(example)) throw new Error('Missing .env.example; cannot initialize the local configuration.');
    const { default: dotenv } = await import('dotenv');
    const secret = crypto.randomBytes(48).toString('base64url');
    let text = fs.readFileSync(example, 'utf8');
    const initial = { DB_TYPE: process.env.DB_TYPE || 'sqlite', AUTH_ACCESS_SECRET: secret };
    for (const [key, value] of Object.entries(process.env)) {
      if (/^(?:DB_[A-Z0-9_]+|PORT|HOST|CONTROL_PORT|CONTROL_HOST)$/.test(key)) initial[key] = value;
    }
    // Explicit legacy DB_TYPE values for Oracle and other adapters remain intact.
    if(configFile!==undefined||database!==undefined||process.env.DB_SETUP_MODE||!process.env.DB_TYPE){
      const {getDatabasePlan,prepareDatabase}=await import('./server/db-choice.mjs');
      const plan=await getDatabasePlan({database,configFile});
      const dataDir=path.resolve(process.env.AIDOT_DATA_DIR||path.join(root,'data'));
      Object.assign(initial,await prepareDatabase(plan,{dataDir,offline:DEPENDENCY_MODE==='offline',
        ports:[initial.PORT||7901,initial.CONTROL_PORT||7902],log}));
    }
    if (initial.DB_TYPE === 'sqlite') {
      initial.DB_APP_SCHEMA ??= '';
      initial.DB_SAMPLE_SCHEMA_SEPARATE ??= 'false';
      initial.DB_FILE ??= 'data/app.db';
    }
    // Only initialise TLS for a new Full source installation. Existing profiles,
    // explicitly selected environment files and Public keep their own transport.
    if (JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).aidotEdition === 'full') {
      const { default: certs } = await import('../src/core/certificates.cjs');
      const { default: tls } = await import('../src/core/transport.cjs');
      const host = initial.HOST || dotenv.parse(text).HOST || '127.0.0.1';
      const local = ['localhost', '127.0.0.1', '::1'];
      const target = local.includes(host) ? { hosts: local, serverName: 'localhost' }
        : (await import('../src/core/managedTls.cjs')).default.hardwareHosts(host);
      const { settings } = await certs.generateCertificate({ ...target, days: 365, baseDir: root });
      for (const [key, envKey] of Object.entries(tls.ENV_KEYS)) initial[envKey] = settings[key];
      log('Initial HTTPS certificate prepared. Client trust certificate: ' + settings.caFile);
    }
    const quote = value => {
      value = String(value);
      if (/[\x00-\x1f\x7f]/.test(value)) throw new Error('Initial environment values cannot contain control characters.');
      for (const delimiter of ["'", '`', '"']) {
        if (value.includes(delimiter)) continue;
        const candidate = delimiter + value + delimiter;
        if (dotenv.parse('VALUE=' + candidate).VALUE === value) return candidate;
      }
      throw new Error('An initial value cannot be represented safely in dotenv syntax.');
    };
    for (const [key, value] of Object.entries(initial)) {
      const line = key + '=' + quote(value);
      const pattern = new RegExp('^' + key + '=.*$', 'm');
      text = pattern.test(text) ? text.replace(pattern, () => line) : text.trimEnd() + '\n' + line + '\n';
    }
    fs.writeFileSync(envPath, text, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    log(`Created ${envPath}; database=${initial.DB_TYPE}. Continuing startup.`);
  } else {
    // Preserve every valid setting. A missing/placeholder signing key is the
    // sole repair: both HTTP processes must use the same persisted random key.
    const repaired = ensureEnvSecret(envPath);
    if (repaired) log('Replaced a missing or placeholder AUTH_ACCESS_SECRET with a shared random key.');
    else log(`Preserved existing configuration: ${envPath}`);
  }
  process.env.AIDOT_ENV_FILE = envPath;
  process.env.AIDOT_ENV_EXCLUSIVE = 'true';
  if (JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).aidotEdition === 'public') {
    const {default:dotenv}=await import('dotenv');
    const settings={...process.env,...dotenv.parse(fs.readFileSync(envPath))};
    const mode=settings.AIDOT_LICENSE_MODE?.trim().toLowerCase();
    const data=path.resolve(settings.AIDOT_DATA_DIR || path.join(root,'data'));
    if (mode==='enterprise' || (!mode && (settings.AIDOT_LICENSE_FILE || fs.existsSync(path.join(data,'license','aidot-express.license.json'))))) {
      log('Public 소스로 시작합니다. Enterprise 전환은 동일 버전의 Public 서버 배포본에서 추가 설치 후 다시 시작하세요.');
    }
  }
}

/* 실제 서버와 같은 설정 로더로 검증. 별도 프로세스로 부모 환경을 오염시키지 않는다. */
{
  const result = spawnSync(process.execPath, ['scripts/startup-config.mjs'], {
    cwd: root, env: process.env, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024,
  });
  if (result.error || result.status !== 0) {
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.error) warn(`Configuration check could not complete: ${result.error.message}`);
    process.exit(1);
  }
  const status = result.stdout.split('\n').find(line => line.startsWith('[start] Configuration valid:'));
  if (status) process.stdout.write(status + '\n');
}

/* 3) 관리자 콘솔 빌드 */
{
  const ac = path.join(root, 'admin-client');
  if (fs.existsSync(path.join(ac, 'package.json'))) {
    const srcFiles = [...walk(path.join(ac, 'src')), ...walk(path.join(ac, 'public')),
      path.join(ac, 'index.html'), path.join(ac, 'vite.config.js'), path.join(ac, 'vite.public.js'), path.join(ac, 'edition-plugin.js'), path.join(ac, 'package.json'), path.join(root, 'package.json')];
    const want = hashFiles(srcFiles);
    const have = readHash('admin-client.hash');
    const hasDist = fs.existsSync(path.join(ac, 'dist', 'index.html'));
    const needBuild = FORCE_BUILD || !hasDist || want !== have;
    if (DEPENDENCY_MODE === 'offline') {
      if (!hasDist) throw new Error('Offline startup requires a prebuilt admin-client/dist. Build the console before deployment.');
      log('Offline startup uses the supplied prebuilt administrator console; no build or npm invocation.');
    }
    else if (!needBuild) log('관리자 콘솔(admin-client/dist) 최신 상태');
    else if (!AUTO_BUILD) warn('콘솔 소스 변경 감지 — --no-build 로 빌드를 건너뜁니다.');
    else {
      log(hasDist ? '콘솔 소스 변경 감지 → vite build' : 'admin-client/dist 없음 → vite build');
      const dependencyFiles = [path.join(ac, 'package.json'), path.join(ac, 'package-lock.json')];
      await ensureDependencies(ac, { mode: DEPENDENCY_MODE, includeDev: true, log });
      writeHash('deps-admin-client.hash', hashFiles(dependencyFiles));
      run('npm', ['run', 'build'], ac);
      writeHash('admin-client.hash', want);
    }
  }
}

/* 4) 마이그레이션 안내 */
log('DB 마이그레이션: 서버 기동 시 schema_migrations 기준으로 미적용 파일만 자동 적용됩니다.');

// v1.7.4: e2e 테스트 잔여물 경고.
//   v1.7.2 가 소스에서 지웠지만 patch zip 은 파일을 **덮어쓸 뿐 지우지 못한다.**
//   그래서 v1.7.1 이하에서 올라온 폴더에는 E2eRt*Controller 가 그대로 남아 라우트로 등록된다.
//   사용자 파일을 임의로 지우지 않고 알리기만 한다.
try {
  const leftovers = [];
  for (const [dir, re] of [
    [path.join(root, 'src', 'controller'), /^E2eRt.*Controller\.js$/],
    [path.join(root, 'src', 'service'), /^E2eRt.*Service\.js$/],
    [path.join(root, 'src', 'database', 'sql'), /^e2e_rt_.*\.sql$/],
  ]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (re.test(f)) leftovers.push(path.relative(root, path.join(dir, f)));
  }
  if (leftovers.length) {
    warn(`e2e 테스트 잔여물 ${leftovers.length}개가 남아 있습니다 — 실제 API 로 등록됩니다.`);
    for (const f of leftovers.slice(0, 8)) warn(`   ${f}`);
    warn('   지우려면: 위 파일 삭제 + DELETE FROM admin_controllers WHERE name LIKE \'E2eRt%\';');
  }
} catch { /* 점검 실패는 기동을 막지 않는다 */ }

if (PREPARE_ONLY) { log('--prepare-only: 준비 완료. 서버는 기동하지 않습니다.'); process.exit(0); }

/* 5) 서버 기동 */
{
  const entry = MAIN_ONLY ? 'src/app.js' : 'src/supervisor.js';
  const nodeArgs = ['--import', './src/loader/register.mjs', entry];
  log(`서버 기동: node ${nodeArgs.join(' ')}`);
  const child = spawn(process.execPath, nodeArgs, { cwd: root, stdio: 'inherit', env: {
    ...process.env, AIDOT_SOURCE_LAUNCH:'1',
    AIDOT_START_AUTO_INSTALL: DEPENDENCY_MODE==='offline' ? '0':'1',
    AIDOT_START_AUTO_BUILD: DEPENDENCY_MODE!=='offline' && AUTO_BUILD ? '1':'0',
  } });
  const forward = (sig) => { try { child.kill(sig); } catch { /* noop */ } };
  process.on('SIGINT', () => forward('SIGINT'));
  process.on('SIGTERM', () => forward('SIGTERM'));
  child.on('exit', (code, sig) => process.exit(code ?? (sig ? 1 : 0)));
}
