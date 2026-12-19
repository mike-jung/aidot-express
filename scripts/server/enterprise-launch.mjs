// Standalone Public is the trust anchor. Neither a license nor a data
// directory can nominate executable code. The paired kit is read-only.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {createLicenseStore, resolveLicenseFile, licenseMode} from '../../src/core/license/license.js';

const app = fileURLToPath(new URL('../../', import.meta.url));
const root = path.resolve(app, '..');
const addon = path.join(root, 'enterprise');
const manifest = 'SERVER_MANIFEST.json';
const runtime = process.platform === 'win32' ? 'runtime/node.exe' : 'runtime/node';
const owner = fs.statSync(app).uid;
const anchor = 'app/src/core/license/issuer-public.txt';
const launcher = 'app/scripts/server/run.mjs';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = /^[a-f0-9]{64}$/;
const reject = reason => { throw Object.assign(Error(reason), {reason}); };
const untrusted = (stat) => stat.isSymbolicLink() || (process.platform !== 'win32' &&
  ((stat.mode & 0o022) !== 0 || (stat.uid !== 0 && stat.uid !== owner)));
function within(parent, child) {
  const rel = path.relative(parent, child);
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep));
}
function regular(file, maxSize) {
  const s = fs.lstatSync(file);
  if (!s.isFile() || s.nlink !== 1 || untrusted(s) || s.size > maxSize) reject('UNSAFE_PATH');
  return fs.readFileSync(file);
}
function verifyLocation(dataDir) {
  if (!dataDir || !path.isAbsolute(dataDir) || within(dataDir, addon) || within(addon, dataDir))
    reject('UNSAFE_PATH');
  for (const location of [dataDir, addon]) {
    for (let target = location; ; target = path.dirname(target)) {
      const s = fs.lstatSync(target, {throwIfNoEntry:false});
      if (s && (!s.isDirectory() || s.isSymbolicLink())) reject('UNSAFE_PATH');
      if (target === path.dirname(target)) break;
    }
  }
  if (untrusted(fs.lstatSync(root)) || untrusted(fs.lstatSync(addon)) ||
      path.relative(addon,fs.realpathSync.native(addon))) reject('UNSAFE_PATH');
}

// Require the exact file set. In particular an extra package.json, loader
// or module not listed in the pinned manifest must never participate in boot.
async function verifyFiles(release) {
  if (!Array.isArray(release.files) || release.files.length > 50000) reject('INTEGRITY');
  const expected = new Map();
  for (const {path:name,sha256} of release.files) {
    if (typeof name !== 'string' || /[\\:\x00-\x1f]|(?:^|\/)(?:\.{1,2})?(?:\/|$)/.test(name) ||
        expected.has(name) || !digest.test(sha256)) reject('INTEGRITY');
    expected.set(name, sha256);
  }
  if (![launcher, anchor, runtime, 'app/package.json', 'app/admin-client/dist/aidot-edition.json',
        'app/src/core/license/license.js', 'app/scripts/server/enterprise-launch.mjs'].every(n=>expected.has(n)) ||
      expected.get(anchor) !== sha(regular(path.join(root,anchor),4096))) reject('INTEGRITY');
  const files = [];
  async function collect(prefix = '') {
    const entries = await fs.promises.readdir(path.join(addon,prefix), {withFileTypes:true});
    for (const item of entries) {
      const name = prefix + item.name;
      if (name === manifest) continue;
      if (item.isDirectory()) {
        if (prefix.split('/').length > 60 || untrusted(await fs.promises.lstat(path.join(addon,name)))) reject('UNSAFE_PATH');
        await collect(name + '/');
      } else if (item.isFile() && expected.has(name)) files.push(name);
      else reject(item.isSymbolicLink() ? 'UNSAFE_PATH' : 'INTEGRITY');
    }
  }
  await collect();
  if (files.length !== expected.size) reject('INTEGRITY');
  // Read large vendor archives in bounded chunks. Avoid blocking the HTTP
  // event loop if the administrator opens the license dialog for the first time.
  let failed;
  async function check() {
    const buffer=Buffer.allocUnsafe(512*1024);
    while (!failed && files.length) {
      const name=files.pop(), file=path.join(addon,name);
      let handle;
      try {
        const before=await fs.promises.lstat(file);
        if (!before.isFile() || before.nlink!==1 || untrusted(before)) reject('UNSAFE_PATH');
        handle=await fs.promises.open(file,fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
        const opened=await handle.stat();
        if (opened.dev!==before.dev || opened.ino!==before.ino) reject('UNSAFE_PATH');
        const hash=createHash('sha256');
        for (;;) {
          const {bytesRead}=await handle.read(buffer);
          if (!bytesRead) break;
          hash.update(buffer.subarray(0,bytesRead));
        }
        if (hash.digest('hex')!==expected.get(name)) reject('INTEGRITY');
      } catch(error) { failed=error; }
      finally { await handle?.close(); }
    }
  }
  await Promise.all(Array.from({length:6},check));
  if (failed) throw failed;
  const pkg=JSON.parse(regular(path.join(addon,'app/package.json'),1024*1024));
  const ui=JSON.parse(regular(path.join(addon,'app/admin-client/dist/aidot-edition.json'),4096));
  const parentPkg=JSON.parse(regular(path.join(app,'package.json'),1024*1024));
  if (!isDeepStrictEqual(pkg.aidotLicense,parentPkg.aidotLicense)) reject('INTEGRITY');
  if (pkg.aidotEdition!=='full' || ui.edition!=='full' || pkg.version!==release.version ||
      ui.version!==release.version) reject('VERSION_MISMATCH');
}

async function inspect(dataDir) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(app,'package.json'),'utf8'));
    if (pkg.aidotEdition !== 'public') return {available:false,reason:'FULL_INSTALL'};
    if (path.basename(app) !== 'app' || !fs.existsSync(path.join(root,manifest))) reject('SOURCE_ONLY');
    if (!fs.existsSync(addon)) reject('NOT_INSTALLED');
    verifyLocation(dataDir);
    const parent=JSON.parse(regular(path.join(root,manifest),16*1024*1024));
    if (!digest.test(parent.enterpriseManifestSha256)) reject('UNPAIRED');
    const raw=regular(path.join(addon,manifest),16*1024*1024);
    if (sha(raw)!==parent.enterpriseManifestSha256) reject('INTEGRITY');
    const full=JSON.parse(raw);
    if (parent.edition!=='public' || full.edition!=='full' || !parent.revision ||
        full.revision!==parent.revision || [parent,full].some(m=>
          m.schema!==1 || m.version!==pkg.version || m.platform!==process.platform || m.arch!==process.arch ||
          m.node!==process.version || m.dependenciesMode!=='offline')) reject('VERSION_MISMATCH');
    await verifyFiles(full);
    return {available:true};
  } catch (error) {
    return {available:false,reason:error.reason || 'INTEGRITY'};
  }
}

let checking;
export async function installedEnterprise({dataDir}={}) {
  if (checking && checking.dataDir===dataDir) return checking.promise;
  const pending={dataDir,promise:inspect(dataDir)};
  checking=pending;
  try { return await pending.promise; } finally { if(checking===pending) checking=undefined; }
}

function protectedProfile(dataDir,settings) {
  const on=v=>/^(true|1)$/i.test(v?.trim() || '');
  if ((settings.HA_MODE ? ['active-standby','active-active'].includes(settings.HA_MODE.trim().toLowerCase()) : on(settings.HA_ENABLED)) ||
      on(settings.SECURE_ENABLED) || on(settings.SECURE_REQUIRED) || settings.SECURE_REQUIRED_TABLES?.trim() ||
      settings.SECURE_POLICY_SHA256?.trim()) return true;
  // A missing or unreadable policy is different from an unprotected profile.
  // Treat symlinks and unreadable files as requiring the original safety checks.
  try {
    return ['columns.json','.keyguard.json'].some(name=>
      !!fs.lstatSync(path.join(dataDir,'secure',name),{throwIfNoEntry:false}));
  } catch { return true; }
}

async function licensedCandidate(dataDir,settings) {
  const raw=settings.AIDOT_LICENSE_MODE?.trim().toLowerCase();
  const mode=raw==='off'?'':raw;
  if (mode==='public') return {available:false,reason:'PUBLIC'};
  if (mode && mode!=='enterprise') return {available:false,reason:'INVALID_MODE'};
  try {
    const file=resolveLicenseFile(dataDir,settings);
    const store=createLicenseStore({directory:path.dirname(file),file,required:true,env:settings});
    const state=store.status(true).state;
    if (state!=='active') return {available:false,reason:!mode && state==='missing' && licenseMode(settings)==='auto'?'PUBLIC':'LICENSE_'+state.toUpperCase()};
    const result=await inspect(dataDir);
    if (result.available && store.status(true).state!=='active') return {available:false,reason:'LICENSE_INVALID'};
    return result;
  } catch { return {available:false,reason:'LICENSE_INVALID'}; }
}

export async function selectEnterprise({dataDir,env={}}) {
  const settings={...process.env,...env};
  const result=await licensedCandidate(dataDir,settings);
  if (result.available || !protectedProfile(dataDir,settings)) return result;
  // Public stubs cannot protect an existing writer lease or encrypted columns.
  // The verified Full engine preserves those checks even with Public privileges.
  const runtime=await inspect(dataDir);
  return runtime.available
    ? {available:true,protectionOnly:true,reason:result.reason}
    : {...runtime,blocked:true};
}

// Never accept an executable, command, argument list or module URL from an
// environment variable, a request or the registered license. Call the vetted
// entry in-process to preserve service stop signals and supervisor ownership.
export async function startPairedEnterprise({dataDir,env,prepareOnly=false}) {
  delete process.env.AIDOT_ENTERPRISE_SIDECAR;
  const result=await selectEnterprise({dataDir,env});
  if (result.blocked) {
    throw Error('[PROTECTED_PROFILE] HA 또는 DB 암호화 보호 설정이 있습니다. 기존 추가 설치본을 복구하세요. '+result.reason);
  }
  if (!result.available) {
    if (result.reason!=='PUBLIC') console.warn('[bootstrap] Starting in Public mode. Enterprise check: '+result.reason);
    return false;
  }
  process.env.AIDOT_ENTERPRISE_SIDECAR='1';
  console.log(result.protectionOnly
    ? '[bootstrap] 검증한 추가 설치본으로 이중화 및 DB 보호를 유지합니다. 권한은 Public입니다.'
    : '[bootstrap] Enterprise 라이선스와 추가 설치본 확인 완료. 기존 데이터 폴더를 사용합니다.');
  const {main}=await import(pathToFileURL(path.join(addon,launcher)).href);
  await main(['--data-dir',dataDir,...(prepareOnly?['--prepare-only']:[])]);
  return true;
}
