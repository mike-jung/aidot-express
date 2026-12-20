import fs from 'node:fs';
import { licenseTrust } from '../../src/core/license/license.js';
import { assertSecureNode } from '../../src/core/nodeSecurity.cjs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import AdmZip from 'adm-zip';
import { assertDistributionNotices, publicEntries, readPolicy, verifyPublicAssets, scanEntries, walkFiles, forbiddenFullPath } from '../publish/policy.mjs';
import { installedDependenciesMatch, npmCommand } from '../startup-dependencies.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const runtime = name => ['package.json', 'package-lock.json', 'LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.txt', '.env.example'].includes(name)
  || /^(src|lib|public|mci-server)\//.test(name)
  || ['client/socket-rest.mjs', 'client/bxp/axios-adapter.mjs', 'client/bxp/scope.mjs', 'scripts/bxp-adapter.mjs', 'scripts/bxp-inspect.mjs', 'scripts/https-cert.mjs'].includes(name)
  || name === 'scripts/startup-dependencies.mjs'
  || /^scripts\/server\/(?:config|run|health|db-choice|db-docker|enterprise-launch)\.mjs$/.test(name);
// Full-only database setup and replication checks. The local MariaDB
// verification fixture is Windows-specific and is never run on startup.
const fullServerTool = (name, platform) => name === 'scripts/security-schema.mjs'
  || ['scripts/server/ha-replication-tls.mjs','scripts/server/ha-ops.mjs','scripts/server/aidot-gateway.mjs',
    'scripts/server/monitor-agent.mjs','scripts/server/monitor-enroll.mjs',
    'scripts/server/monitor-dependencies.mjs','scripts/server/aidot-l4.mjs'].includes(name)
  || (platform === 'win32' && name === 'scripts/verify-replication-pqc.mjs');
function isServerAsset(name,platform) {
  if (!name.startsWith("lib/admin/board/")) return true;
  const rel=name.slice("lib/admin/board/".length);
  return /^(?:native\/)?[\w-]+\.mjs$/.test(rel) || rel === (platform==="win32" ? "native/windows/AidotBoardHost.exe" : "native/linux/host.py");
}
export function selectFiles(sourceRoot, edition, platform=process.platform) {
  const pkg = JSON.parse(fs.readFileSync(path.join(sourceRoot, 'package.json'), 'utf8'));
  if (!['public','full'].includes(edition) || (edition === 'full' && pkg.aidotEdition === 'public')) throw new Error('The requested edition is unavailable');
  let files;
  if (edition === 'public') {
    const all = publicEntries(sourceRoot, readPolicy(sourceRoot)); scanEntries(sourceRoot, all);
    const assets = verifyPublicAssets(sourceRoot, pkg.version, pkg.aidotEdition === 'public' && !fs.existsSync(path.join(sourceRoot, 'admin-client/dist-public')) ? 'dist' : 'dist-public'); scanEntries(sourceRoot, assets);
    files = [...all.filter(e => runtime(e.destination)), ...assets];
  } else {
    files = walkFiles(sourceRoot).filter(n => (runtime(n) || fullServerTool(n, platform)) && !forbiddenFullPath(n) && isServerAsset(n, platform)
      && !/^mci-server\/samples\//.test(n) && !/\.(?:ts|tsx|map)$/.test(n)).map(n => ({ source:n, destination:n }));
    const assets = path.join(sourceRoot, 'admin-client/dist');
    const marker = JSON.parse(fs.readFileSync(path.join(assets, 'aidot-edition.json'), 'utf8'));
    if (marker.edition !== edition || marker.version !== pkg.version) throw new Error('Build the Full console for this version first');
    files.push(...walkFiles(assets).map(n => ({source:'admin-client/dist/' + n, destination:'admin-client/dist/' + n})));
  }
  // A Full package uses the release stamp for /health and its startup banner.
  // Public exports deliberately omit the private build artifact name.
  if (edition === 'full') {
    const name = 'build-info.json';
    const infoPath = path.join(sourceRoot, name);
    if (!fs.lstatSync(infoPath).isFile()) throw new Error('Expected a regular build-info.json');
    const info = JSON.parse(fs.readFileSync(infoPath, 'utf8'));
    if (info.version !== pkg.version || info.artifact !== `${pkg.name}-${pkg.version}-full.zip` || !info.channel || !Number.isFinite(Date.parse(info.builtAt))) {
      throw new Error('Run npm run version:sync to refresh build-info.json before packaging');
    }
    files.push({ source: name, destination: name });
  }
  for (const f of files) if (fs.lstatSync(path.join(sourceRoot, f.source)).isSymbolicLink()) throw new Error('Linked source file: ' + f.source);
  return files;
}
function exec(command, args, cwd, env = process.env) {
  const r = spawnSync(command, args, { cwd, env, stdio:'inherit', shell:false });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(path.basename(command) + ' failed: ' + r.status);
}
function npm(args, cwd) { const c = npmCommand(args); exec(c.command, c.args, cwd); }
function copyNpmRuntime(runtimeDir) {
  const cli = npmCommand([]).args[0];
  const source = path.dirname(path.dirname(cli));
  const pkg = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8'));
  if (pkg.name !== 'npm' || !/^\d+\.\d+\.\d+/.test(pkg.version)) throw new Error('Cannot identify the builder npm distribution');
  const target = path.join(runtimeDir, 'node_modules/npm');
  // npm's bundled dependencies and license travel with its CLI. Resolve command
  // links while copying so release verification never accepts filesystem links.
  fs.cpSync(source, target, { recursive: true, dereference: true });
  if (!fs.existsSync(path.join(target, 'bin/npm-cli.js'))) throw new Error('Bundled npm CLI is missing');
  return pkg.version;
}
async function download(url, expected) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw new Error('Download failed: HTTP ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (hash(bytes) !== expected) throw new Error('Vendor SHA256 mismatch; no executable was run');
  return bytes;
}
function manifest(directory) {
  const result = [];
  function visit(dir, prefix='') {
    for (const e of fs.readdirSync(dir,{withFileTypes:true})) {
      const rel = prefix + e.name, abs = path.join(dir,e.name);
      if (e.isSymbolicLink()) {
        // npm's command shims are unnecessary in an installed runtime.
        if (rel.includes('/.bin/')) { fs.unlinkSync(abs); continue; }
        throw new Error('Linked runtime input: ' + rel);
      }
      if(e.isDirectory()) visit(abs,rel+'/');
      else result.push({path:rel,sha256:hash(fs.readFileSync(abs))});
    }
  }
  visit(directory); return result.sort((a,b)=>a.path.localeCompare(b.path));
}
// Shared by the standalone and both offline server builders.
export function buildLicenseTrust(keyPath, policy) {
  if (keyPath === undefined) {
    if (policy !== undefined) throw Error('--license-policy requires --license-public-key');
    return null;
  }
  const st=fs.lstatSync(keyPath);
  if (!st.isFile() || st.size>4096) throw Error('Expected a regular ML-DSA-65 SPKI file');
  return licenseTrust(fs.readFileSync(keyPath,'utf8'),policy);
}
export async function main(args=process.argv.slice(2)) {
  const { values } = parseArgs({args,options:{
    'license-public-key':{type:'string'}, 'license-policy':{type:'string'},
    full:{type:'boolean'},platform:{type:'string',default:process.platform},plan:{type:'boolean'},
    'skip-console-build':{type:'boolean'},'winsw-file':{type:'string'},installer:{type:'boolean'},'output':{type:'string'},
    dependencies:{type:'string',default:'offline'}
  }});
  const edition=values.full?'full':'public', platform=values.platform, dependenciesMode=values.dependencies;
  if (!['win32','linux'].includes(platform)) throw new Error('Supported targets: win32 and linux');
  if (!['offline','online'].includes(dependenciesMode)) throw new Error('Use --dependencies offline or online');
  if (process.arch !== 'x64' && !values.plan) throw new Error('This release supports x64 builders only');
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
  if (values.full && pkg.aidotEdition === 'public') throw new Error('Full sources are not present');
  const trust=buildLicenseTrust(values['license-public-key'],values['license-policy']);
  const checkedFiles = () => {
    const files = selectFiles(root, edition, platform);
    assertDistributionNotices(root, files);
    return files;
  };
  if (values.plan) { console.log(JSON.stringify({edition,platform,licensePolicy:trust?.policy??'compatible',licenseKeyId:trust?.keyId,version:pkg.version,dependenciesMode,bundledNode:true,bundledNpm:true,files:checkedFiles().map(e=>e.destination),electron:false},null,2)); return; }
  assertSecureNode();
  if (platform !== process.platform) throw new Error('Build on the target OS so native modules match Node.js; use Windows for win32 and Linux/WSL for linux');
  if (values.installer && platform !== 'win32') throw new Error('--installer requires a Windows builder with standalone NSIS installed');
  if (!values['skip-console-build']) {
    const admin=path.join(root,'admin-client');
    if (!installedDependenciesMatch(admin,{includeDev:true})) npm(['ci','--include=dev','--no-audit','--no-fund'],admin);
    npm(['exec','--','vite','build','--config',edition==='full'?'vite.config.js':'vite.public.js'],admin);
  }
  const files=checkedFiles();
  const parent=values.output?path.resolve(values.output):path.join(root,'dist-server');
  const inside=path.relative(root,parent);
  if (parent===root || parent===path.parse(parent).root || (parent!==path.join(root,'dist-server') && inside!=='..' && !inside.startsWith('..'+path.sep) && !path.isAbsolute(inside))) throw new Error('Use dist-server or an output directory outside the source tree');
  fs.mkdirSync(parent,{recursive:true});
  const stage=fs.mkdtempSync(path.join(parent,'.build-'));
  const name='aidot-express-server-'+pkg.version+'-'+edition+'-'+platform+'-x64-'+dependenciesMode;
  const bundle=path.join(stage,name), app=path.join(bundle,'app');
  fs.mkdirSync(app,{recursive:true});
  try {
    for(const f of files) { const out=path.join(app,f.destination); fs.mkdirSync(path.dirname(out),{recursive:true}); fs.copyFileSync(path.join(root,f.source),out); }
    const runtimePkg=structuredClone(pkg);
    delete runtimePkg.main; delete runtimePkg.build; delete runtimePkg.devDependencies;
    runtimePkg.aidotEdition=edition;
    if(trust) runtimePkg.aidotLicense=trust;
    runtimePkg.scripts={ start:'node scripts/server/run.mjs', 'server:configure':'node scripts/server/config.mjs', 'server:health':'node scripts/server/health.mjs' };
    fs.writeFileSync(path.join(app,'package.json'),JSON.stringify(runtimePkg,null,2)+'\n');
    const lock=JSON.parse(fs.readFileSync(path.join(app,'package-lock.json'),'utf8')); delete lock.packages[''].devDependencies;
    fs.writeFileSync(path.join(app,'package-lock.json'),JSON.stringify(lock,null,2)+'\n');
    // Resolve the production lock for either mode. Only offline releases carry
    // an installed application tree; online bootstrap installs the locked tree.
    npm(['install','--package-lock-only','--ignore-scripts','--omit=dev','--no-audit','--no-fund'],app);
    if (dependenciesMode === 'offline') {
      // Never prune/rebuild source dependencies or reuse Electron ABI binaries.
      npm(['ci','--omit=dev','--no-audit','--no-fund'],app);
      for (const n of ['electron','electron-builder','app-builder-lib']) if(fs.existsSync(path.join(app,'node_modules',n))) throw new Error('Desktop dependency in server bundle: '+n);
      if (!installedDependenciesMatch(app)) throw new Error('Packaged runtime dependencies do not match the production lock');
      exec(process.execPath,['--input-type=module','-e',"import Database from 'better-sqlite3'; import argon2 from 'argon2'; const d=new Database(':memory:'); if(d.prepare('select 1 as n').get().n!==1) throw Error('SQLite'); d.close(); const h=await argon2.hash('native-package-test'); if(!await argon2.verify(h,'native-package-test')) throw Error('Argon2');"],app);
    } else if (fs.existsSync(path.join(app, 'node_modules'))) throw new Error('Online release must not contain application dependencies');
    const runtimeDir=path.join(bundle,'runtime'); fs.mkdirSync(runtimeDir);
    const nodeName=platform==='win32'?'node.exe':'node';
    fs.copyFileSync(process.execPath,path.join(runtimeDir,nodeName)); fs.chmodSync(path.join(runtimeDir,nodeName),0o755);
    const npmVersion=copyNpmRuntime(runtimeDir);
    exec(path.join(runtimeDir,nodeName),[path.join(runtimeDir,'node_modules/npm/bin/npm-cli.js'),'--version'],bundle);
    const license=await fetch('https://raw.githubusercontent.com/nodejs/node/'+process.version+'/LICENSE',{signal:AbortSignal.timeout(30000)});
    if(!license.ok) throw new Error('Cannot obtain the matching Node.js license');
    fs.writeFileSync(path.join(runtimeDir,'NODE-LICENSE.txt'),await license.text());
    const deploy=path.join(bundle,'service'); fs.mkdirSync(deploy);
    for(const n of platform==='win32'?['install.ps1','uninstall.ps1','common.ps1']:['install.sh','uninstall.sh','verify.py']) fs.copyFileSync(path.join(root,'scripts/server',n),path.join(deploy,n));
    const launcher=platform==='win32'?'start.ps1':'start.sh';
    fs.copyFileSync(path.join(root,'scripts/server',launcher),path.join(bundle,launcher));
    if (platform==='win32') for(const launcher of ['start.cmd','setup-db.ps1','start-db-setup.cmd']) fs.copyFileSync(path.join(root,'scripts/server',launcher),path.join(bundle,launcher));
    if (platform==='linux') fs.chmodSync(path.join(bundle,launcher),0o755);
    if(platform==='win32') {
      const locked=JSON.parse(fs.readFileSync(path.join(root,'scripts/server/assets-lock.json'),'utf8')).winsw;
      const bytes=values['winsw-file']?fs.readFileSync(path.resolve(values['winsw-file'])):await download(locked.url,locked.sha256);
      if(hash(bytes)!==locked.sha256) throw new Error('WinSW SHA256 mismatch');
      fs.writeFileSync(path.join(deploy,'aidot-service.exe'),bytes);
      const lic=await fetch('https://raw.githubusercontent.com/winsw/winsw/v2.12.0/LICENSE.txt',{signal:AbortSignal.timeout(30000)});
      if(!lic.ok) throw new Error('Cannot obtain the WinSW license');
      fs.writeFileSync(path.join(deploy,'WINSW-LICENSE.txt'),await lic.text());
    }
    const guide=edition==='public'?publicEntries(root).find(e=>e.destination==='docs/SERVER_INSTALL.md')?.source:'docs/SERVER_INSTALL.md';
    if(!guide) throw new Error('Missing reviewed server installation guide');
    fs.copyFileSync(path.join(root,guide),path.join(bundle,'README.md'));
    const release={schema:1,version:pkg.version,edition,platform,arch:'x64',node:process.version,npm:npmVersion,dependenciesMode,files:manifest(bundle)};
    fs.writeFileSync(path.join(bundle,'SERVER_MANIFEST.json'),JSON.stringify(release,null,2)+'\n');
    const finalDir=path.join(parent,name);
    if(fs.existsSync(finalDir)) throw new Error('This version already exists; choose a new --output directory. Prior builds are preserved.');
    fs.renameSync(bundle,finalDir);
    if(platform==='win32') {
      const zip=new AdmZip(); zip.addLocalFolder(finalDir,name); zip.writeZip(path.join(parent,name+'.zip'));
      if(values.installer) {
        const nsi=path.join(root,'scripts/server/installer.nsi');
        exec(process.env.MAKENSIS_EXE || 'makensis.exe',['/DRELEASE_DIR='+finalDir,'/DOUTPUT_FILE='+path.join(parent,name+'-Setup.exe'),'/DVERSION='+pkg.version,'/DEDITION='+edition,nsi],root);
      }
    } else exec('tar',['-czf',path.join(parent,name+'.tar.gz'),'-C',parent,name],parent);
    console.log(JSON.stringify({directory:finalDir,version:pkg.version,edition,node:process.version,npm:npmVersion,dependenciesMode,electron:false},null,2));
  } finally { fs.rmSync(stage,{recursive:true,force:true}); }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(e=>{console.error('Server package: '+e.message);process.exitCode=1;});
