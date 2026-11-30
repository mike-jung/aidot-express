import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}
const normalized = value => JSON.stringify(Object.entries(value || {}).sort(([a], [b]) => a.localeCompare(b)));

/** npm ci requires the manifest and lock to describe the same project. */
export function packageLockMatches(root) {
  const pkg = readJson(path.join(root, 'package.json'));
  const lock = readJson(path.join(root, 'package-lock.json'));
  const declared = lock?.packages?.[''];
  if (!pkg || !declared) return false;
  for (const key of ['name', 'version']) {
    if (pkg[key] !== declared[key] || (lock[key] !== undefined && lock[key] !== pkg[key])) return false;
  }
  return ['dependencies', 'optionalDependencies', 'devDependencies', 'peerDependencies'].every(section =>
    normalized(pkg[section]) === normalized(declared[section]));
}
function packagePath(root, location) {
  if (!/^node_modules\//.test(location) || /[\\:\x00-\x1f]/.test(location)
      || location.split('/').some(part => !part || part === '.' || part === '..')) return null;
  return path.join(root, location, 'package.json');
}

/** Check the installed npm tree, including required transitive versions, without reinstalling it. */
export function installedDependenciesMatch(root, { includeDev = false } = {}) {
  const pkg = readJson(path.join(root, 'package.json'));
  const lock = readJson(path.join(root, 'package-lock.json'));
  const installed = readJson(path.join(root, 'node_modules/.package-lock.json'));
  const declared = lock?.packages?.[''];
  if (!pkg || !declared || !installed?.packages || !packageLockMatches(root)) return false;
  for (const section of ['dependencies', 'optionalDependencies', ...(includeDev ? ['devDependencies'] : [])]) {
    if (normalized(pkg[section]) !== normalized(declared[section])) return false;
  }
  const direct = { ...pkg.dependencies, ...(includeDev ? pkg.devDependencies : {}) };
  for (const name of Object.keys(direct)) {
    if (Object.hasOwn(pkg.optionalDependencies || {}, name)) continue;
    if (!lock.packages[`node_modules/${name}`]) return false;
  }
  for (const [location, meta] of Object.entries(lock.packages)) {
    if (!location || meta.optional || (!includeDev && (meta.dev || meta.devOptional))) continue;
    const file = packagePath(root, location);
    if (!file || meta.link || !meta.version) return false;
    const actual = readJson(file);
    const recorded = installed.packages[location];
    if (actual?.version !== meta.version || recorded?.version !== meta.version
        || (meta.integrity && recorded.integrity !== meta.integrity)
        || (meta.resolved && recorded.resolved !== meta.resolved)) return false;
  }
  return true;
}

export function hasInstalledDevDependencies(root) {
  const pkg = readJson(path.join(root, 'package.json'));
  const lock = readJson(path.join(root, 'package-lock.json'));
  return Object.keys(pkg?.devDependencies || {}).some(name => {
    // A declared dev dependency (for example @types/node) can also be required
    // transitively at runtime. Its presence must not pull Electron into a server-only install.
    const meta = lock?.packages?.[`node_modules/${name}`];
    if (meta && !meta.dev && !meta.devOptional) return false;
    const file = packagePath(root, `node_modules/${name}`);
    return file && fs.existsSync(file);
  });
}

/** Invoke npm's JavaScript CLI through Node; never concatenate arguments through a shell. */
export function npmCommand(args, { env = process.env, execPath = process.execPath } = {}) {
  const candidates = [env.npm_execpath];
  const directories = new Set([path.dirname(execPath)]);
  try { directories.add(path.dirname(fs.realpathSync(execPath))); } catch {}
  const searchPath = Object.entries(env).find(([key]) => key.toLowerCase() === 'path')?.[1] || '';
  for (const directory of searchPath.split(path.delimiter).filter(Boolean)) directories.add(directory);
  for (const directory of directories) {
    candidates.push(path.join(directory, 'node_modules/npm/bin/npm-cli.js'));
    try { candidates.push(fs.realpathSync(path.join(directory, 'npm'))); } catch {}
  }
  for (const candidate of candidates) {
    if (!candidate || !path.isAbsolute(candidate) || !/^npm-cli\.(?:js|cjs)$/i.test(path.basename(candidate))) continue;
    try {
      if (fs.statSync(candidate).isFile()) return { command: execPath, args: [candidate, ...args], shell: false };
    } catch {}
  }
  throw new Error('Cannot locate npm-cli.js. Run npm start, or install Node.js with npm available on PATH.');
}

const requiredEntry = (meta, includeDev) => meta && !meta.optional && (includeDev || !(meta.dev || meta.devOptional));

/** Probe the actual native binaries with the Node executable that will run the server. */
export function verifyNativeDependencies(root, { includeDev = false, env = process.env } = {}) {
  const lock = readJson(path.join(root, 'package-lock.json'));
  const names = ['better-sqlite3', 'argon2', 'esbuild'].filter(name => requiredEntry(lock?.packages?.[`node_modules/${name}`], includeDev));
  if (!names.length) return;
  const script = `
    const { createRequire } = require('node:module');
    const path = require('node:path');
    const assert = require('node:assert/strict');
    const load = createRequire(path.join(process.cwd(), 'package.json'));
    (async () => {
      for (const name of JSON.parse(process.argv[1])) {
        try {
          if (name === 'better-sqlite3') {
            const Database = load(name), db = new Database(':memory:');
            try { assert.equal(db.prepare('SELECT 19 + 23 AS answer').get().answer, 42); }
            finally { db.close(); }
          } else if (name === 'argon2') {
            const argon2 = load(name);
            const hash = await argon2.hash('aidot-native-probe', { timeCost: 1, memoryCost: 8192, parallelism: 1 });
            assert.equal(await argon2.verify(hash, 'aidot-native-probe'), true);
            assert.equal(await argon2.verify(hash, 'different-value'), false);
          } else {
            const result = await load(name).transform('const answer: number = 42;', { loader: 'ts' });
            assert.match(result.code, /answer/);
          }
        } catch (error) { throw new Error(name + ': ' + error.message); }
      }
    })().catch(error => { console.error(error.message); process.exitCode = 1; });
  `;
  const result = spawnSync(process.execPath, ['-e', script, JSON.stringify(names)], {
    cwd: root, env, encoding: 'utf8', timeout: 30000, maxBuffer: 1024 * 1024, windowsHide: true,
  });
  if (result.error || result.status !== 0) {
    throw new Error('Native dependency validation failed: ' + (result.error?.message || result.stderr.trim() || `exit ${result.status}`));
  }
}

// npm 11 project policy uses package.json#allowScripts. Never enable every
// lifecycle script, or automatically approve a package/version after an update.
function reviewedRebuilds(root, includeDev) {
  const pkg = readJson(path.join(root, 'package.json'));
  const lock = readJson(path.join(root, 'package-lock.json'));
  const specs = [], unreviewed = [];
  for (const [location, meta] of Object.entries(lock?.packages || {})) {
    if (!location || !requiredEntry(meta, includeDev) || !meta.hasInstallScript) continue;
    const name = location.split('/node_modules/').at(-1).replace(/^node_modules\//, '');
    const spec = `${name}@${meta.version}`;
    if (pkg.allowScripts?.[spec] === true) specs.push(spec);
    else if (pkg.allowScripts?.[spec] !== false && pkg.allowScripts?.[name] !== false) unreviewed.push(spec);
  }
  if (unreviewed.length) throw new Error('Review install scripts before enabling these exact versions in package.json allowScripts: ' + [...new Set(unreviewed)].join(', '));
  return [...new Set(specs)];
}

/** Shared, dependency-free bootstrap for source starts and portable server bundles. */
export async function ensureDependencies(root, { mode = 'online', includeDev = false, env = process.env, log = () => {} } = {}) {
  if (!['offline', 'online'].includes(mode)) throw new Error('Dependency mode must be offline or online');
  root = path.resolve(root);
  const matches = installedDependenciesMatch(root, { includeDev });
  let nativeError;
  if (matches) {
    try { verifyNativeDependencies(root, { includeDev, env }); }
    catch (error) { nativeError = error; }
    if (!nativeError) { log('Installed dependencies and native binaries verified; npm was not invoked.'); return { mode, installed: false, repaired: false }; }
  }
  if (mode === 'offline') {
    throw new Error('Dependency validation failed in offline mode; no installation or network repair was attempted. ' +
      (nativeError?.message || 'The installed dependency tree does not match package.json/package-lock.json. Use a complete bundle for this OS, architecture and Node version.'));
  }
  const npmEnv = { ...env };
  // Avoid an inherited command-line policy overriding the reviewed project pins.
  for (const key of Object.keys(npmEnv)) if (/^npm_config_(?:allow[-_]scripts|dangerously[-_]allow[-_]all[-_]scripts)$/i.test(key)) delete npmEnv[key];
  const npm = args => {
    const command = npmCommand(args, { env: npmEnv });
    const result = spawnSync(command.command, command.args, { cwd: root, env: npmEnv, stdio: 'inherit', shell: false, windowsHide: true });
    if (result.error || result.status !== 0) throw new Error(`npm ${args[0]} failed: ${result.error?.message || `exit ${result.status}`}`);
  };
  if (!matches) {
    const command = packageLockMatches(root) ? 'ci' : 'install';
    log(`Preparing dependencies with npm ${command}; lifecycle scripts are initially disabled.`);
    npm([command, includeDev ? '--include=dev' : '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund']);
    if (!installedDependenciesMatch(root, { includeDev })) throw new Error('Dependency tree still does not match the manifest and lock after installation.');
  } else log('Repairing native dependencies for this Node runtime.');
  const approved = reviewedRebuilds(root, includeDev);
  if (approved.length) {
    log('Running reviewed install scripts: ' + approved.join(', '));
    npm(['rebuild', ...approved, '--ignore-scripts=false', '--dangerously-allow-all-scripts=false', '--strict-allow-scripts', '--no-audit', '--no-fund']);
  }
  verifyNativeDependencies(root, { includeDev, env });
  log('Dependency preparation and native binary validation completed.');
  return { mode, installed: !matches, repaired: !!nativeError };
}
