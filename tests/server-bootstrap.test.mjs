import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import https from 'node:https';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readServiceConfig } from '../scripts/server/config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const entry = path.join(root, 'scripts/server/run.mjs');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function fixture(t, { cleanup = true } = {}) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'aidot bootstrap & space '));
  if (cleanup) t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const dataDir = path.join(directory, '한글 데이터');
  const npmMarker = path.join(directory, 'npm-was-invoked');
  const networkMarker = path.join(directory, 'external-network-was-attempted');
  const npmCli = path.join(directory, 'npm-cli.cjs');
  fs.writeFileSync(npmCli, `require('node:fs').writeFileSync(${JSON.stringify(npmMarker)}, 'invoked'); process.exit(91);`);
  const guard = path.join(directory, 'network-guard.mjs');
  fs.writeFileSync(guard, `
import fs from 'node:fs';
import net from 'node:net';
import dns from 'node:dns';
import { syncBuiltinESMExports } from 'node:module';
const marker = ${JSON.stringify(networkMarker)};
const local = host => !host || /^(localhost|127(?:\\.\\d+){3}|::1|::ffff:127(?:\\.\\d+){3})$/i.test(String(host).replace(/^\\[|\\]$/g, ''));
function check(host) {
  if (local(host)) return;
  fs.appendFileSync(marker, String(host) + '\\n');
  throw new Error('External network forbidden during offline bootstrap');
}
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (first && typeof first === 'object') check(first.host || first.hostname);
  else if (typeof args[1] === 'string') check(args[1]);
  return connect.apply(this, args);
};
const lookup = dns.lookup;
dns.lookup = function (host, ...args) { check(host); return lookup.call(this, host, ...args); };
const originalFetch = globalThis.fetch;
globalThis.fetch = function (input, ...args) {
  check(new URL(typeof input === 'string' || input instanceof URL ? input : input.url).hostname);
  return originalFetch.call(this, input, ...args);
};
syncBuiltinESMExports();
`);
  const env = {
    ...process.env, AIDOT_DATA_DIR: dataDir, AIDOT_ENV_FILE: path.join(dataDir, '.env'),
    AIDOT_ENV_EXCLUSIVE: 'true', AIDOT_SERVICE_MODE: '1', DB_TYPE: 'sqlite', NODE_ENV: 'production',
    NODE_OPTIONS: `--import=${pathToFileURL(guard).href}`, npm_execpath: npmCli,
  };
  const noExternalWork = () => {
    assert.equal(fs.existsSync(npmMarker), false, 'offline bootstrap must not invoke npm');
    assert.equal(fs.existsSync(networkMarker), false, 'offline bootstrap must not attempt external network access');
  };
  return { directory, dataDir, env, noExternalWork };
}

function run(f, args = [], executable = entry) {
  return spawnSync(process.execPath, [executable, '--data-dir', f.dataDir, ...args], {
    cwd: f.directory, env: f.env, encoding: 'utf8', timeout: 30000, windowsHide: true,
  });
}

function incompleteBundle(f, mode = 'offline') {
  const bundle = path.join(f.directory, 'release');
  const app = path.join(bundle, 'app');
  fs.mkdirSync(app, { recursive: true });
  // Copy actual bootstrap code rather than a stand-in; omit all dependencies and
  // application modules so an early accidental import is also caught.
  fs.cpSync(path.join(root, 'scripts'), path.join(app, 'scripts'), { recursive: true });
  fs.mkdirSync(path.join(app,'src/core'), { recursive:true });
  fs.copyFileSync(path.join(root,'src/core/nodeSecurity.cjs'),path.join(app,'src/core/nodeSecurity.cjs'));
  const pkg = { name: 'bootstrap-regression', version: '1.0.0', type: 'module', dependencies: { 'missing-runtime': '1.0.0' } };
  fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify(pkg));
  fs.writeFileSync(path.join(app, 'package-lock.json'), JSON.stringify({ lockfileVersion: 3, packages: {
    '': pkg, 'node_modules/missing-runtime': { version: '1.0.0', resolved: 'https://registry.example/missing-runtime.tgz', integrity: 'sha512-fixture' },
  } }));
  fs.writeFileSync(path.join(bundle, 'SERVER_MANIFEST.json'), JSON.stringify({ schema: 1, edition: 'public', dependenciesMode: mode, files: [] }));
  return path.join(app, 'scripts/server/run.mjs');
}

test('an offline bundle rejects missing dependencies before importing application modules or contacting npm', t => {
  const f = fixture(t);
  const result = run(f, ['--prepare-only'], incompleteBundle(f));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr + result.stdout, /offline[\s\S]*dependenc|dependenc[\s\S]*offline/i);
  assert.doesNotMatch(result.stderr, /ERR_MODULE_NOT_FOUND|does not provide an export/);
  assert.equal(fs.existsSync(f.dataDir), false, 'failed dependency validation must not create configuration');
  f.noExternalWork();
});

test('the packaged dependency mode cannot be changed to permit a download', t => {
  const f = fixture(t);
  const result = run(f, ['--prepare-only', '--dependencies', 'online'], incompleteBundle(f));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /mode cannot be overridden/i);
  assert.equal(fs.existsSync(f.dataDir), false);
  f.noExternalWork();
});

test('--no-install forbids dependency installation even for an online bundle', t => {
  const f = fixture(t);
  const result = run(f, ['--prepare-only', '--no-install'], incompleteBundle(f, 'online'));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr + result.stdout, /offline|no-install/i);
  assert.equal(fs.existsSync(f.dataDir), false);
  f.noExternalWork();
});

test('invalid release modes fail rather than selecting an online fallback', t => {
  const f = fixture(t);
  const result = run(f, ['--prepare-only'], incompleteBundle(f, 'invalid'));
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid release dependency mode/i);
  f.noExternalWork();
});

test('bootstrap preserves a nonempty directory without settings and reports the problem', t => {
  const f = fixture(t);
  fs.mkdirSync(f.dataDir);
  const sentinel = path.join(f.dataDir, 'operator-data');
  fs.writeFileSync(sentinel, 'keep this');
  const result = run(f, ['--dependencies', 'offline', '--prepare-only']);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /existing|nonempty|non-empty|preserv/i);
  assert.equal(fs.readFileSync(sentinel, 'utf8'), 'keep this');
  assert.equal(fs.existsSync(path.join(f.dataDir, '.env')), false);
  f.noExternalWork();
});

test('bootstrap does not replace certificates when an existing TLS configuration is broken', t => {
  const f = fixture(t);
  const args = ['--dependencies', 'offline', '--prepare-only'];
  const prepared = run(f, args);
  assert.equal(prepared.status, 0, prepared.stderr + prepared.stdout);
  const cfg = readServiceConfig(f.dataDir);
  const envBefore = fs.readFileSync(cfg.envFile);
  const keyBefore = fs.readFileSync(cfg.env.HTTPS_KEY_FILE);
  fs.rmSync(cfg.env.HTTPS_CERT_FILE);
  const result = run(f, args);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /certificate|HTTPS_CERT_FILE|TLS/i);
  assert.deepEqual(fs.readFileSync(cfg.envFile), envBefore);
  assert.deepEqual(fs.readFileSync(cfg.env.HTTPS_KEY_FILE), keyBefore);
  assert.equal(fs.existsSync(cfg.env.HTTPS_CERT_FILE), false);
  f.noExternalWork();
});

async function availablePorts() {
  const servers = [net.createServer(), net.createServer()];
  try {
    // Exercise a valid main port whose former +2000 inspector default exceeded
    // Node's maximum port. The main listener must still start successfully.
    let highPort;
    for (let candidate = 65535; candidate >= 63536; candidate--) {
      const listening = await new Promise(resolve => {
        const failed = () => resolve(false);
        servers[0].once('error', failed);
        servers[0].listen(candidate, '127.0.0.1', () => { servers[0].off('error', failed); resolve(true); });
      });
      if (listening) { highPort = candidate; break; }
    }
    assert.ok(highPort, 'a high test port is available');
    await new Promise((resolve, reject) => {
      servers[1].once('error', reject); servers[1].listen(0, '127.0.0.1', resolve);
    });
    return servers.map(server => server.address().port);
  } finally {
    await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
  }
}

function health(port, ca) {
  return new Promise((resolve, reject) => {
    const request = https.get({ host: '127.0.0.1', servername: 'localhost', port, path: '/health/ready', ca,
      rejectUnauthorized: true, agent: false }, response => {
      response.resume(); response.once('end', () => resolve(response.statusCode));
    });
    request.on('error', reject); request.setTimeout(1500, () => request.destroy(new Error('health timeout')));
  });
}

test('the one-command entry starts offline over verified HTTPS and applies core migrations', { timeout: 90000 }, async t => {
  const f = fixture(t, { cleanup: false });
  const [port, controlPort] = await availablePorts();
  let output = '';
  const child = spawn(process.execPath, [entry, '--data-dir', f.dataDir, '--dependencies', 'offline',
    '--port', String(port), '--control-port', String(controlPort)], {
    cwd: f.directory, env: f.env, detached: process.platform !== 'win32', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', data => { output += data; });
  child.stderr.on('data', data => { output += data; });
  let closed = false;
  const done = new Promise((resolve, reject) => {
    child.on('error', reject); child.on('close', code => { closed = true; resolve(code); });
  });
  t.after(async () => {
    try {
      if (!closed) {
        if (process.platform === 'win32') spawnSync('taskkill.exe', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
        else { try { process.kill(-child.pid, 'SIGTERM'); } catch {} }
        await Promise.race([done, pause(6000)]);
        if (!closed && process.platform !== 'win32') { try { process.kill(-child.pid, 'SIGKILL'); } catch {} }
      }
      await done;
    } finally { fs.rmSync(f.directory, { recursive: true, force: true }); }
  });
  let ready = false;
  for (let attempt = 0; attempt < 600; attempt++) {
    if (closed) throw new Error('bootstrap exited before readiness:\n' + output);
    const envFile = path.join(f.dataDir, '.env');
    if (fs.existsSync(envFile)) {
      try {
        const cfg = readServiceConfig(f.dataDir);
        ready = await health(port, fs.readFileSync(cfg.env.HTTPS_CA_FILE)) === 200;
        if (ready) break;
      } catch {}
    }
    await pause(100);
  }
  assert.ok(ready, output);
  const cfg = readServiceConfig(f.dataDir);
  assert.equal(cfg.port, port); assert.equal(cfg.controlPort, controlPort);
  assert.equal(output.includes(cfg.env.AUTH_ACCESS_SECRET), false, 'bootstrap must never print the authentication secret');
  f.noExternalWork();
  const Database = createRequire(path.join(root, 'package.json'))('better-sqlite3');
  const db = new Database(cfg.env.DB_FILE, { readonly: true });
  try {
    assert.ok(db.prepare('SELECT 1 FROM schema_migrations WHERE file_name = ?').get('010_api_user_org_grants.sql'));
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'eicu_org_grant'").get());
    assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'eicu_bed_event'").get(), undefined);
  } finally { db.close(); }
});

test('first local terminal proposes an available port pair only if the default is occupied',async t=>{
  const {firstRunPorts}=await import('../scripts/server/run.mjs');
  const dataDir=fs.mkdtempSync(path.join(os.tmpdir(),'aidot-port-'));
  t.after(()=>fs.rmSync(dataDir,{recursive:true,force:true}));
  const options={interactive:true,available:async port=>![7902,7903].includes(port),
    confirm:async (main,ctrl)=>main===7905&&ctrl===7906};
  assert.deepEqual(await firstRunPorts({},dataDir,options),{port:'7905','control-port':'7906'});
  await assert.rejects(firstRunPorts({},dataDir,{...options,confirm:async()=>false}),/취소/);
  assert.deepEqual(fs.readdirSync(dataDir),[]);
  await assert.rejects(firstRunPorts({},dataDir,{...options,available:async()=>false}),/--control-port/);
  assert.deepEqual(await firstRunPorts({},dataDir,{...options,available:async()=>true}),{});
  for(const values of [{port:'8080'},{'control-port':'9011'},{'prepare-only':true},{bind:'0.0.0.0'},{'db-config':'config.json'}])
    assert.deepEqual(await firstRunPorts(values,dataDir,options),{});
  assert.deepEqual(await firstRunPorts({},dataDir,{...options,interactive:false}),{});
  fs.writeFileSync(path.join(dataDir,'.env'),'PORT=7901');
  assert.deepEqual(await firstRunPorts({},dataDir,options),{});
});
