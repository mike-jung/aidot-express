import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { installedDependenciesMatch, hasInstalledDevDependencies, npmCommand, ensureDependencies, packageLockMatches } from '../scripts/startup-dependencies.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aidot deps & space '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const write = (name, data) => { const file = path.join(root, name); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(data)); };
  const pkg = { dependencies: { runtime: '^1.0.0' }, devDependencies: { builder: '^2.0.0' } };
  const meta = (version, rest = {}) => ({ version, resolved: `https://registry.example/${version}.tgz`, integrity: `sha512-${version}`, ...rest });
  const lock = { lockfileVersion: 3, packages: { '': pkg, 'node_modules/runtime': meta('1.0.0'),
    'node_modules/transitive': meta('3.0.0'), 'node_modules/builder': meta('2.0.0', { dev: true }),
    'node_modules/platform-addon': meta('1.0.0', { optional: true }) } };
  write('package.json', pkg); write('package-lock.json', lock);
  const installed = { lockfileVersion: 3, packages: {} };
  for (const [location, info] of Object.entries(lock.packages)) {
    if (!location || info.optional || info.dev) continue;
    write(`${location}/package.json`, { version: info.version }); installed.packages[location] = info;
  }
  write('node_modules/.package-lock.json', installed);
  return { root, write, pkg, lock, installed };
}

test('runtime-only npm tree works without startup caches; optional platform packages can be absent', t => {
  const f = fixture(t);
  assert.equal(installedDependenciesMatch(f.root), true);
  assert.equal(installedDependenciesMatch(f.root, { includeDev: true }), false);
  assert.equal(hasInstalledDevDependencies(f.root), false);
  assert.equal(fs.existsSync(path.join(f.root, '.cache')), false);
});
test('complete npm ci tree is accepted without removing installed development tools', t => {
  const f = fixture(t);
  const meta = f.lock.packages['node_modules/builder'];
  f.write('node_modules/builder/package.json', { version: meta.version });
  f.installed.packages['node_modules/builder'] = meta;
  f.write('node_modules/.package-lock.json', f.installed);
  assert.equal(installedDependenciesMatch(f.root), true);
  assert.equal(installedDependenciesMatch(f.root, { includeDev: true }), true);
  assert.equal(hasInstalledDevDependencies(f.root), true);
  assert.equal(fs.existsSync(path.join(f.root, 'node_modules/builder/package.json')), true);
});
test('a shared runtime and development dependency does not imply a development installation', t => {
  const f = fixture(t);
  f.pkg.devDependencies.runtime = '^1.0.0';
  f.write('package.json', f.pkg); f.write('package-lock.json', f.lock);
  assert.equal(installedDependenciesMatch(f.root), true);
  assert.equal(hasInstalledDevDependencies(f.root), false);
});
for (const damage of ['missing-transitive', 'wrong-version', 'wrong-integrity', 'wrong-source', 'changed-manifest', 'missing-npm-lock']) {
  test(`dependency validation detects ${damage} despite a populated node_modules`, t => {
    const f = fixture(t);
    if (damage === 'missing-transitive') fs.rmSync(path.join(f.root, 'node_modules/transitive'), { recursive: true });
    if (damage === 'wrong-version') f.write('node_modules/transitive/package.json', { version: '0.0.1' });
    if (damage === 'wrong-integrity' || damage === 'wrong-source') {
      f.installed.packages['node_modules/transitive'][damage === 'wrong-integrity' ? 'integrity' : 'resolved'] = 'changed';
      f.write('node_modules/.package-lock.json', f.installed);
    }
    if (damage === 'changed-manifest') f.write('package.json', { ...f.pkg, dependencies: { runtime: '^2.0.0' } });
    if (damage === 'missing-npm-lock') fs.rmSync(path.join(f.root, 'node_modules/.package-lock.json'));
    assert.equal(installedDependenciesMatch(f.root), false);
  });
}
test('npm CLI receives literal arguments through paths with spaces and shell metacharacters', t => {
  const f = fixture(t);
  const cli = path.join(f.root, 'npm-cli.cjs');
  fs.writeFileSync(cli, 'process.stdout.write(JSON.stringify(process.argv.slice(2)))');
  const args = ['run', 'build', '--', 'space value', '& echo unexpected', '$(echo bad)', '%PATH%'];
  const command = npmCommand(args, { env: { npm_execpath: cli } });
  const result = spawnSync(command.command, command.args, { shell: command.shell, encoding: 'utf8', cwd: f.root });
  assert.equal(command.shell, false); assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), args);
  assert.doesNotMatch(result.stderr, /DEP0190/);
});
test('npm CLI can be found next to Node when the wrapper is launched directly', t => {
  const f = fixture(t);
  const cli = path.join(f.root, 'node_modules/npm/bin/npm-cli.js');
  fs.mkdirSync(path.dirname(cli), { recursive: true }); fs.writeFileSync(cli, '');
  assert.equal(npmCommand(['--version'], { env: {}, execPath: path.join(f.root, 'node.exe') }).args[0], cli);
});

function npmFixture(f) {
  const cli = path.join(f.root, 'npm-cli.cjs');
  fs.writeFileSync(cli, `
    const fs = require('node:fs'), path = require('node:path');
    const args = process.argv.slice(2);
    fs.appendFileSync('npm-calls.jsonl', JSON.stringify(args) + '\\n');
    if (args[0] === 'rebuild') process.exit(0);
    if (!args.includes('--ignore-scripts')) throw new Error('Unreviewed lifecycle execution');
    const pkg = JSON.parse(fs.readFileSync('package.json'));
    const lock = JSON.parse(fs.readFileSync('package-lock.json'));
    if (args[0] === 'install') {
      lock.packages[''] = pkg;
      for (const [name, version] of Object.entries(pkg.dependencies)) {
        lock.packages['node_modules/' + name] ||= {version: version.replace(/^[^0-9]+/, '')};
      }
      fs.writeFileSync('package-lock.json', JSON.stringify(lock));
    }
    const installed = {lockfileVersion:3,packages:{}};
    for (const [location, meta] of Object.entries(lock.packages)) {
      if (!location || meta.optional || meta.dev) continue;
      const file = path.join(location, 'package.json');
      fs.mkdirSync(path.dirname(file), {recursive:true});
      fs.writeFileSync(file, JSON.stringify({version:meta.version}));
      installed.packages[location] = meta;
    }
    fs.writeFileSync('node_modules/.package-lock.json', JSON.stringify(installed));
  `);
  return { ...process.env, npm_execpath: cli };
}
const npmCalls = f => fs.existsSync(path.join(f.root, 'npm-calls.jsonl'))
  ? fs.readFileSync(path.join(f.root, 'npm-calls.jsonl'), 'utf8').trim().split('\n').map(JSON.parse) : [];

test('offline and online matching installs invoke npm zero times', async t => {
  const f = fixture(t), env = npmFixture(f);
  await ensureDependencies(f.root, { mode: 'offline', env });
  await ensureDependencies(f.root, { mode: 'online', env });
  assert.deepEqual(npmCalls(f), []);
});
test('offline missing transitive fails without invoking npm or touching configuration and data', async t => {
  const f = fixture(t), env = npmFixture(f);
  fs.rmSync(path.join(f.root, 'node_modules/transitive'), { recursive: true });
  const protectedFiles = ['.env', 'data/app.db'];
  for (const file of protectedFiles) { fs.mkdirSync(path.dirname(path.join(f.root, file)), { recursive: true }); fs.writeFileSync(path.join(f.root, file), 'existing installation'); }
  await assert.rejects(ensureDependencies(f.root, { mode: 'offline', env }), /offline mode/);
  assert.deepEqual(npmCalls(f), []);
  for (const file of protectedFiles) assert.equal(fs.readFileSync(path.join(f.root, file), 'utf8'), 'existing installation');
});
test('online missing transitive uses npm ci when the project lock is current', async t => {
  const f = fixture(t), env = npmFixture(f);
  fs.rmSync(path.join(f.root, 'node_modules/transitive'), { recursive: true });
  await ensureDependencies(f.root, { mode: 'online', env });
  assert.equal(npmCalls(f)[0][0], 'ci');
  assert.ok(npmCalls(f)[0].includes('--ignore-scripts'));
  assert.equal(installedDependenciesMatch(f.root), true);
});
test('online new dependency updates the lock with npm install and then verifies it', async t => {
  const f = fixture(t), env = npmFixture(f);
  f.pkg.dependencies.added = '1.0.0';
  f.write('package.json', f.pkg);
  assert.equal(packageLockMatches(f.root), false);
  await ensureDependencies(f.root, { mode: 'online', env });
  assert.equal(npmCalls(f)[0][0], 'install');
  assert.equal(installedDependenciesMatch(f.root), true);
  assert.equal(fs.existsSync(path.join(f.root, 'node_modules/added/package.json')), true);
});
test('installation rebuilds only exact reviewed script versions', async t => {
  const f = fixture(t), env = npmFixture(f);
  f.pkg.allowScripts = { 'runtime@1.0.0': true };
  f.lock.packages['node_modules/runtime'].hasInstallScript = true;
  f.write('package.json', f.pkg); f.write('package-lock.json', f.lock);
  fs.rmSync(path.join(f.root, 'node_modules/transitive'), { recursive: true });
  await ensureDependencies(f.root, { mode: 'online', env });
  const calls = npmCalls(f);
  assert.equal(calls.length, 2);
  assert.equal(calls[1][0], 'rebuild');
  assert.equal(calls[1][1], 'runtime@1.0.0');
  assert.ok(calls[1].includes('--dangerously-allow-all-scripts=false'));
  assert.ok(calls[1].includes('--strict-allow-scripts'));
});
test('a newly introduced install script cannot silently execute during automatic repair', async t => {
  const f = fixture(t), env = npmFixture(f);
  f.lock.packages['node_modules/transitive'].hasInstallScript = true;
  f.write('package-lock.json', f.lock);
  fs.rmSync(path.join(f.root, 'node_modules/transitive'), { recursive: true });
  await assert.rejects(ensureDependencies(f.root, { mode: 'online', env }), /Review install scripts.*transitive@3.0.0/);
  assert.deepEqual(npmCalls(f).map(args => args[0]), ['ci']);
});
test('project name and version metadata must agree between package and lock', t => {
  const f = fixture(t);
  f.pkg.name = 'fixture'; f.pkg.version = '1.0.0';
  f.lock.name = 'fixture'; f.lock.version = '1.0.0';
  f.write('package.json', f.pkg); f.write('package-lock.json', f.lock);
  assert.equal(packageLockMatches(f.root), true);
  f.lock.version = '2.0.0'; f.write('package-lock.json', f.lock);
  assert.equal(packageLockMatches(f.root), false);
  assert.equal(installedDependenciesMatch(f.root), false);
});
test('offline validation exercises SQLite rather than trusting a matching package version', async t => {
  const f = fixture(t), env = npmFixture(f);
  f.pkg.dependencies['better-sqlite3'] = '1.0.0';
  const meta = { version: '1.0.0' };
  f.lock.packages['node_modules/better-sqlite3'] = meta;
  f.installed.packages['node_modules/better-sqlite3'] = meta;
  f.write('package.json', f.pkg); f.write('package-lock.json', f.lock);
  f.write('node_modules/.package-lock.json', f.installed);
  f.write('node_modules/better-sqlite3/package.json', { version: '1.0.0', main: 'index.cjs' });
  fs.writeFileSync(path.join(f.root, 'node_modules/better-sqlite3/index.cjs'), `module.exports = class { prepare() { return { get() { return {answer:0}; } }; } close() {} };`);
  assert.equal(installedDependenciesMatch(f.root), true);
  await assert.rejects(ensureDependencies(f.root, { mode: 'offline', env }), /Native dependency validation failed: better-sqlite3/);
  assert.deepEqual(npmCalls(f), []);
});
