import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import dotenv from 'dotenv';
import certificates from '../../src/core/certificates.cjs';
import managed from '../../src/core/managedTls.cjs';
import envFiles from '../../src/core/httpsConfig.cjs';
import transport from '../../src/core/transport.cjs';
import secretPolicy from '../../src/core/secretPolicy.cjs';

export const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export function absoluteDirectory(value) {
  if (!value || !path.isAbsolute(value) || /[\x00-\x1f%'"]/.test(value)) throw new Error('Use an absolute data directory without control characters or %');
  const resolved = path.resolve(value);
  if (resolved === path.parse(resolved).root) throw new Error('The filesystem root cannot be used as the data directory');
  for (let p = resolved; ; p = path.dirname(p)) {
    if (fs.existsSync(p) && fs.lstatSync(p).isSymbolicLink()) throw new Error('Linked data directories are not supported');
    if (p === path.dirname(p)) break;
  }
  return resolved;
}
export function readServiceConfig(dataDirectory) {
  const dataDir = absoluteDirectory(dataDirectory);
  const envFile = path.join(dataDir, '.env');
  if (!fs.existsSync(envFile) || fs.lstatSync(envFile).isSymbolicLink() || !fs.statSync(envFile).isFile()) throw new Error('Configure the service first: ' + envFile);
  const env = envFiles.readEnv(envFile);
  const port = Number(env.PORT || 7901), controlPort = Number(env.CONTROL_PORT || 7902);
  if (![port, controlPort].every(p => Number.isInteger(p) && p > 0 && p < 65536) || port === controlPort) throw new Error('Main and control ports must be distinct integers from 1 to 65535');
  if (env.NODE_ENV !== 'production') throw new Error('Service mode requires NODE_ENV=production');
  if (!/^(true|1)$/i.test(env.HTTPS_ENABLED || '')) throw new Error('Service mode requires HTTPS_ENABLED=true');
  if ((env.AIDOT_DATA_DIR && path.resolve(env.AIDOT_DATA_DIR) !== dataDir) || (env.AIDOT_ENV_FILE && path.resolve(env.AIDOT_ENV_FILE) !== envFile)) throw new Error('The service data directory disagrees with .env');
  if (secretPolicy.isPlaceholderSecret(env.AUTH_ACCESS_SECRET)) throw new Error('Configure a random AUTH_ACCESS_SECRET with at least 32 characters');
  const hostname = transport.hostname(env.HTTPS_SERVER_NAME || 'localhost');
  return { dataDir, envFile, env, port, controlPort, hostname, url: transport.urlFor('https', hostname, port) };
}
export function baseServiceEnv({ dataDir, normalizedHosts, port, controlPort, bind, database }) {
  return {
    NODE_ENV: 'production', PORT: String(port), HOST: bind, CONTROL_PORT: String(controlPort), CONTROL_HOST: '127.0.0.1',
    CONTROL_ENABLED: 'true', AIDOT_DATA_DIR: dataDir, APP_WORKSPACE: path.join(dataDir, 'workspace'), LOG_DIR: path.join(dataDir, 'log'),
    DB_TYPE: database, DB_FILE: path.join(dataDir, 'app.db'),
    DB_HOST: database === 'mariadb' ? (process.env.DB_HOST || '127.0.0.1') : '127.0.0.1',
    DB_PORT: database === 'mariadb' ? (process.env.DB_PORT || '3306') : '3306',
    DB_USER: database === 'mariadb' ? (process.env.DB_USER || 'aidot') : 'aidot',
    DB_PASSWORD: database === 'mariadb' ? (process.env.DB_PASSWORD || '') : '',
    DB_DATABASE: database === 'mariadb' ? (process.env.DB_DATABASE || 'aidot_express') : 'aidot_express',
    DB_FALLBACK_TO_SQLITE: 'false', DB_SAMPLES: 'none', DB_APP_SCHEMA: '', DB_SAMPLE_SCHEMA_SEPARATE: 'false', DB_SAMPLE_SCHEMA: '',
    AUTH_ACCESS_SECRET: randomBytes(48).toString('hex'), AUTH_COOKIE_SECURE: 'true', AUTH_COOKIE_SAMESITE: 'lax',
    AUTH_SIGNUP_OPEN: 'false', ADMIN_SIGNUP_OPEN: 'false',
    ADMIN_INITIAL_USERNAME: process.env.ADMIN_INITIAL_USERNAME || 'admin', ADMIN_INITIAL_PASSWORD: process.env.ADMIN_INITIAL_PASSWORD || '',
    ADMIN_GENERATE_INITIAL_PASSWORD: 'true',
    CONSOLE_ACCESS: process.env.CONSOLE_ACCESS || 'all', CORS_ORIGIN: '', TRUST_PROXY: 'false', ALLOWED_HOSTS: [...new Set([...normalizedHosts.map(h => isIP(h) === 6 ? '[' + h + ']' : h), 'localhost', '127.0.0.1', '[::1]'])].join(','),
    HA_ENABLED: 'false', HA_MODE: 'standalone', MCI_ENABLED: 'false', SECURE_ENABLED: 'auto', SECURE_MODE: 'kms'
  };
}
export async function configure({ dataDir, hosts, ip, port = 7901, controlPort = 7902, bind = '127.0.0.1', database = 'sqlite', dbSetup }) {
  dataDir = absoluteDirectory(dataDir);
  const relative = path.relative(appRoot, dataDir);
  if (!relative || (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative))) throw new Error('Keep service data outside the application directory');
  if (!['sqlite', 'mariadb'].includes(database)) throw new Error('Use --database sqlite or mariadb');
  if (![Number(port), Number(controlPort)].every(p => Number.isInteger(p) && p > 0 && p < 65536) || Number(port) === Number(controlPort)) throw new Error('Use distinct valid ports');
  transport.hostname(bind);
  if (ip && hosts) throw new Error('Choose either --ip or --hosts.');
  const auto = !ip && !hosts ? managed.hardwareHosts(bind) : null;
  const normalizedHosts = auto?.hosts || (ip ? certificates.ipHosts(ip) : certificates.normalizeHosts(hosts));
  const entries=fs.existsSync(dataDir)?fs.readdirSync(dataDir):[];
  if(entries.some(name=>name!=='db-docker'||!dbSetup)) throw new Error('Initialization requires an empty data directory; existing settings and data are preserved');
  let dbEnv;
  if(dbSetup){
    const {getDatabasePlan,prepareDatabase,DatabaseSetupError}=await import('./db-choice.mjs');
    const plan=await getDatabasePlan(dbSetup);
    if(entries.length && plan.mode!=='docker')throw new DatabaseSetupError('이 경로에는 Docker 설치 기록이 있습니다. Docker로 다시 시도하거나 새 데이터 경로를 지정하세요.');
    dbEnv=await prepareDatabase(plan,{dataDir,offline:dbSetup.offline,ports:[port,controlPort]});
    database=dbEnv.DB_TYPE;
  }
  const env = {...baseServiceEnv({ dataDir, normalizedHosts, port, controlPort, bind, database }),...dbEnv};
  const envFile = path.join(dataDir, '.env');
  // Validate and round-trip all values before touching the data directory.
  // Alternative quote delimiters preserve apostrophes and Windows backslashes.
  const quote = v => {
    v = String(v);
    if (/[\x00-\x1f\x7f]/.test(v)) throw new Error('Configuration values cannot contain control characters or newlines');
    for (const delimiter of ["'", '`', '"']) {
      if (v.includes(delimiter)) continue;
      const candidate = delimiter + v + delimiter;
      if (dotenv.parse('VALUE=' + candidate).VALUE === v) return candidate;
    }
    throw new Error('A configuration value cannot be represented safely in dotenv syntax');
  };
  const content = Object.entries(env).map(([k,v]) => k + '=' + quote(v)).join('\n') + '\n';
  fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  envFiles.protectPath(dataDir, true);
  for (const rel of ['log', 'workspace/controller', 'workspace/service', 'workspace/sql', 'workspace/scenarios']) fs.mkdirSync(path.join(dataDir, rel), { recursive: true, mode: 0o700 });
  const generated = await certificates.generateCertificate({ baseDir: dataDir, hosts: normalizedHosts, serverName: auto?.serverName || (ip ? normalizedHosts[0] : undefined), managedCa:'create' });
  const descriptor = fs.openSync(envFile, 'wx', 0o600);
  try { envFiles.protectPath(envFile); fs.writeFileSync(descriptor, content); }
  finally { fs.closeSync(descriptor); }
  envFiles.saveTlsSettings(envFile, generated.settings);
  managed.record(dataDir, generated, auto ? 'hardware' : 'fixed');
  const cfg = readServiceConfig(dataDir);
  const clientProfile = managed.exportConfigured(cfg);
  return { dataDir, envFile, url: cfg.url, clientProfile, caFile: generated.settings.caFile, fingerprint256: generated.certificate.fingerprint256, caFingerprint256: generated.ca.fingerprint256, database };
}
/** First start is automatic; an existing installation is validated without rewriting it. */
export async function ensureServiceConfig(options) {
  const dataDir = absoluteDirectory(options.dataDir);
  const envFile = path.join(dataDir, '.env');
  if (!fs.existsSync(envFile)) {
    await configure({ ...options, dataDir });
    return { ...readServiceConfig(dataDir), created: true };
  }
  if (options.dbSetup?.configFile!==undefined) {
    throw new Error('[DB_SETUP] 기존 서버 설정을 그대로 유지했습니다. 새 설치에는 비어 있는 데이터 경로를 지정하세요.');
  }
  let cfg=readServiceConfig(dataDir);
  if (await managed.refreshManaged(cfg)) cfg=readServiceConfig(dataDir);
  // HA has a shared client origin and exports its own profile during role installation.
  if (!cfg.env.AIDOT_HA_SITE) managed.exportConfigured(cfg);
  return { ...cfg, created: false };
}
export async function main(args = process.argv.slice(2)) {
  const { values } = parseArgs({ args, options: {
    'data-dir': { type: 'string' }, hosts: { type: 'string' }, port: { type: 'string' }, 'control-port': { type: 'string' },
    bind: { type: 'string' }, ip: { type: 'string' }, database: { type: 'string' }, 'db-config': {type:'string'}, check: { type: 'boolean' }
  } });
  if (values.check) {
    const cfg = readServiceConfig(values['data-dir']);
    const tls = transport.prepareTls(transport.tlsFromEnv(cfg.env), cfg.dataDir);
    console.log(JSON.stringify({ envFile: cfg.envFile, url: cfg.url, certificate: tls.certificate }, null, 2));
  } else {
    console.log(JSON.stringify(await configure({ dataDir: values['data-dir'], hosts: values.hosts, ip: values.ip, port: values.port, controlPort: values['control-port'], bind: values.bind, dbSetup: {database:values.database,configFile:values['db-config'],offline:fs.existsSync(path.join(appRoot,'../SERVER_MANIFEST.json'))} }), null, 2));
    console.log('Trust only ca.crt on client devices. Verify your network settings. Start the server, then read initial-admin-credentials.json locally and change the initial password.');
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error('Service configuration: ' + e.message); process.exitCode = 1; });
