import fs from 'node:fs';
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

export async function main(args = process.argv.slice(2)) {
  const { values } = parseArgs({ args, options: {
    'data-dir': { type: 'string' }, 'prepare-only': { type: 'boolean' }, 'no-install': { type: 'boolean' },
    dependencies: { type: 'string' }, hosts: { type: 'string' }, port: { type: 'string' },
    'control-port': { type: 'string' }, bind: { type: 'string' }, ip: { type: 'string' }, database: { type: 'string' }
  } });
  assertSecureNode();
  const { mode, packaged } = bootstrapMode(values.dependencies, values['no-install']);
  // No application modules may be loaded before this point: an online bundle
  // deliberately contains no app/node_modules. The helper uses Node built-ins only.
  await ensureDependencies(appRoot, { mode, includeDev: false, log: message => console.log('[bootstrap] ' + message) });
  const { ensureServiceConfig, absoluteDirectory } = await import('./config.mjs');
  const defaultDataDir = packaged ? path.join(bundleRoot, 'data') : path.join(bundleRoot, path.basename(appRoot) + '-server-data');
  const dataDir = absoluteDirectory(values['data-dir'] || process.env.AIDOT_DATA_DIR || defaultDataDir);
  const cfg = await ensureServiceConfig({ dataDir, hosts: values.hosts, ip: values.ip, port: values.port,
    controlPort: values['control-port'], bind: values.bind, database: values.database || process.env.DB_TYPE || 'sqlite' });
  process.chdir(appRoot);
  process.env.AIDOT_ENV_FILE = cfg.envFile;
  process.env.AIDOT_DATA_DIR = cfg.dataDir;
  process.env.AIDOT_ENV_EXCLUSIVE = 'true';
  process.env.AIDOT_SERVICE_MODE = '1';
  process.env.NODE_ENV = 'production';
  const validation = spawnSync(process.execPath, ['--input-type=module', '-e',
    "await import('./src/config/index.js');"], { cwd: appRoot, env: process.env, encoding: 'utf8', timeout: 30000, windowsHide: true });
  if (validation.error || validation.status !== 0) {
    if (validation.stderr) console.error(validation.stderr.trim());
    throw new Error('Service configuration preflight failed; existing settings and certificates were preserved');
  }
  console.log(`[bootstrap] ${cfg.created ? 'Created' : 'Preserved'} service configuration: ${cfg.envFile}`);
  console.log(`[bootstrap] ${mode} dependencies verified; HTTPS console: ${cfg.url}`);
  if (cfg.created) console.log(`[bootstrap] Trust the public CA ${cfg.env.HTTPS_CA_FILE}; read initial-admin-credentials.json locally after the first start.`);
  if (values['prepare-only'] && JSON.parse(fs.readFileSync(path.join(appRoot,'package.json'),'utf8')).aidotEdition !== 'public') {
    const {prepareBoard} = await import('../../lib/admin/board/prepare.mjs');
    prepareBoard(cfg.dataDir,{AIDOT_BOARD_ENABLED:process.env.AIDOT_BOARD_ENABLED,...cfg.env});
  }
  if (values['prepare-only']) { console.log('[bootstrap] Preparation complete; migrations run on server start.'); return; }
  // Run in the service process, preserving supervisor shutdown/IPC handlers.
  // The normal server boot runs pending migrations and controls /health/ready.
  await import('../../src/loader/register.mjs');
  await import(pathToFileURL(path.join(appRoot, 'src/supervisor.js')).href);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error('Server bootstrap: ' + error.message); process.exitCode = 1; });
}
