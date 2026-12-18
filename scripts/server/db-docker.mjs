/** Provision a local, single-instance MariaDB without changing an existing installation.
 * The Docker CLI receives file paths only. These files must remain available on restart.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

export const MARIADB_IMAGE = Object.freeze({
  tag: 'mariadb:11.8.10',
  digest:'sha256:18a884978dccdcf201eafc7a38d0ca86fec6d37000abf68da951337e1abb4529',
  id:'sha256:d7d3f42ec59a7c3650c2037ffa4989c16c7f75790b4fd6ed47f76e407bab801d',
  archive:'mariadb-11.8.10-linux-amd64.tar',
  sha256:'e8a0b4b441a141314fd461c3ababe77936cac1ad7b69e47acdceaae0dfb922f9'
});
const bundle = fileURLToPath(new URL('../../../', import.meta.url));
const label = 'io.aidot.express.database.owner';
const localHost = '127.0.0.1';
const hash = value => createHash('sha256').update(value).digest('hex');
function fail(message) { throw Object.assign(new Error(message), {safeMessage:message}); }

// Give Docker its own settings, but never forward application credentials.
function execDocker(args, timeout) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) =>
    /^(PATH|PATHEXT|SystemRoot|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|PROGRAMDATA|TEMP|TMP|TMPDIR|DOCKER_CONFIG|DOCKER_CONTEXT|XDG_RUNTIME_DIR|XDG_CONFIG_HOME|LANG|LC_ALL)$/i.test(name)));
  if (args[0]!=='context') delete env.DOCKER_CONTEXT;
  const result = spawnSync(process.platform === 'win32' ? 'docker.exe' : 'docker', args, {
    env, timeout, stdio:['ignore','pipe','pipe'], windowsHide:true, encoding:'utf8', maxBuffer:4*1024*1024
  });
  if (result.error?.code === 'ENOENT') fail('Docker CLI가 없습니다. Docker를 설치하거나 기존 DB 연결을 선택하세요.');
  if (result.error?.code === 'ETIMEDOUT') fail('Docker 명령이 시간 안에 완료되지 않았습니다. Docker 엔진 상태를 확인하고 같은 설정으로 다시 시도하세요.');
  if (result.status !== 0 || result.error) {
    const [action, sub] = args.slice(args[0] === '--host' ? 2 : 0);
    if (action==='context'||action==='version') fail('로컬 Docker 엔진을 시작하고 현재 계정의 Docker 접근 권한을 확인하세요.');
    if (action==='image' && sub==='load') fail('Docker 이미지 불러오기에 실패했습니다. 디스크 여유 공간과 Docker 상태를 확인하세요.');
    if (action==='image' && sub==='pull') fail('공식 MariaDB 이미지 다운로드에 실패했습니다. 네트워크를 확인하거나 검증된 이미지 파일을 준비하세요.');
    if (action==='container' && sub==='start') fail('MariaDB 컨테이너를 시작할 수 없습니다. 포트 사용 여부와 Docker의 파일 공유 권한을 확인하세요.');
    fail('Docker 작업을 완료하지 못했습니다. Docker 엔진과 설치 리소스 상태를 확인하세요.');
  }
  return result.stdout.trim();
}
function parse(text) {
  try { return JSON.parse(text); } catch { fail('Docker 응답 형식을 확인하세요.'); }
}
// A running Hyper-V host may mask the CPU feature flag. A blocked or
// unavailable CIM provider is inconclusive, so still require a real engine.
export function checkWindowsDocker(state) {
  if ([2,3].includes(state?.os)) fail('Windows Server는 기존 DB 연결을 선택하세요. Docker Desktop은 지원되지 않습니다.');
  if (state?.hypervisor===false && state?.firmware===false)
    fail('Windows에서는 BIOS 가상화를 켜야 Docker를 사용할 수 있습니다. 기존 DB 연결을 선택하세요.');
}
function checkWindowsHost(){
  const exe=path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
  const command=`$ErrorActionPreference='Stop'
    $os=(Get-CimInstance Win32_OperatingSystem -Property ProductType -OperationTimeoutSec 2).ProductType
    if($os -in @(2,3)){ @{os=$os}|ConvertTo-Json -Compress;exit }
    $hv=(Get-CimInstance Win32_ComputerSystem -Property HypervisorPresent -OperationTimeoutSec 2).HypervisorPresent
    $cpu=@((Get-CimInstance Win32_Processor -Property VirtualizationFirmwareEnabled -OperationTimeoutSec 2).VirtualizationFirmwareEnabled)
    if($cpu.Count -gt 0 -and $cpu -notcontains $null){ @{os=$os;hypervisor=$hv;firmware=($cpu -contains $true)}|ConvertTo-Json -Compress }`;
  const r=spawnSync(exe,['-NoProfile','-NonInteractive','-Command',command],{encoding:'utf8',windowsHide:true,timeout:9000});
  if (r.status===0 && r.stdout.trim()) {
    let state;
    try{state=JSON.parse(r.stdout);}catch{return;}
    checkWindowsDocker(state);
  }
}
function localDocker(invoke) {
  if(process.platform==='win32'&&invoke===execDocker)checkWindowsHost();
  const endpoint = (!process.env.DOCKER_CONTEXT && process.env.DOCKER_HOST) ||
    invoke(['context','inspect','--format','{{.Endpoints.docker.Host}}'], 10000);
  if (!(process.platform === 'win32'
    ? /^npipe:\/{4}\.\/pipe\/(?:docker_engine|dockerDesktopLinuxEngine)$/i
    : /^unix:\/\/\/[^\0\r\n]+$/).test(endpoint)) {
    fail('Docker DB는 이 PC의 Docker 엔진에서만 설치할 수 있습니다. 원격 DB는 기존 DB 연결을 선택하세요.');
  }
  const run = (args, timeout=30000) => invoke(['--host',endpoint,...args],timeout);
  const engine = parse(run(['version','--format','{{json .Server}}'], 15000));
  if (engine.Os!=='linux' || !['amd64','x86_64'].includes(engine.Arch))
    fail('Docker를 Linux 컨테이너 모드(amd64)로 설정하세요.');
  // Old releases can expose localhost-only published ports to other machines on the LAN.
  if (!(parseInt(engine.Version,10)>=28)) fail('로컬 포트 보호를 위해 Docker Engine 28 이상이 필요합니다.');
  return run;
}
const trustedImage = id => [MARIADB_IMAGE.id, MARIADB_IMAGE.digest].includes(id);
async function ensureImage(run, { offline, imageFile, log }) {
  const spec = MARIADB_IMAGE;
  // Classic Docker uses the image config ID. The containerd store can
  // identify an image by the digest of its single-platform manifest.
  const list=()=>run(['image','ls','--all','--no-trunc','--format','{{json .}}']).split(/\r?\n/).filter(Boolean).map(parse);
  const rows=list();
  const tagged=rows.find(r=>['mariadb','library/mariadb','docker.io/library/mariadb'].includes(r.Repository) && r.Tag==='11.8.10');
  let match=rows.find(r=>trustedImage(r.ID));
  if (!match) {
    const tar=path.resolve(imageFile || path.join(bundle,'docker',spec.archive));
    if (fs.existsSync(tar)) {
      if (tagged) fail('기존 mariadb:11.8.10 이미지가 배포 이미지와 다릅니다. 기존 이미지는 유지했습니다.');
      if (!fs.lstatSync(tar).isFile()) fail('Docker 이미지 파일을 확인하세요.');
      log('MariaDB 이미지 파일의 SHA-256을 검사합니다.');
      const h=createHash('sha256');
      for await (const chunk of fs.createReadStream(tar)) h.update(chunk);
      if(h.digest('hex')!==spec.sha256) fail('공식 배포용 Docker 이미지의 SHA-256이 일치하지 않습니다.');
      log('검증한 MariaDB 이미지를 로컬 Docker에 불러옵니다.');
      run(['image','load','--input',tar],600000);
    } else {
      if (imageFile || offline) fail('검증된 MariaDB 이미지가 없습니다. docker/'+spec.archive+' 파일을 준비하거나 해당 이미지를 docker load로 먼저 불러오세요.');
      log('공식 MariaDB 11.8.10 이미지를 확인하고 다운로드합니다.');
      run(['image','pull','--platform','linux/amd64','docker.io/library/mariadb@'+spec.digest],600000);
    }
    match=list().find(r=>trustedImage(r.ID));
  }
  if (!match) fail('검증된 MariaDB 이미지 ID를 찾지 못했습니다.');
  const [id,platform] = run(['image','inspect','--format','{{.Id}} {{.Os}}/{{.Architecture}}',match.ID]).split(' ');
  if(!trustedImage(id)||platform!=='linux/amd64') fail('MariaDB 이미지 ID 또는 플랫폼이 배포 기준과 다릅니다.');
  return id;
}
function protect(dir) {
  if (process.platform!=='win32') return fs.chmodSync(dir,0o700);
  const options={encoding:'utf8',windowsHide:true,timeout:8000};
  const who=spawnSync('whoami.exe',['/user','/fo','csv','/nh'],options);
  const sid=/S-1-\d+(?:-\d+)+/.exec(who.stdout || '')?.[0];
  if(!sid || who.status!==0) fail('DB 설정 보호에 필요한 Windows 계정 정보를 확인할 수 없습니다.');
  const grants=[...new Set([sid,'S-1-5-18','S-1-5-32-544'])].map(s=>'*'+s+':(OI)(CI)F');
  const acl=spawnSync('icacls.exe',[dir,'/inheritance:r','/grant:r',...grants],options);
  if(acl.status!==0) fail('DB 설정 폴더 접근 권한을 보호할 수 없습니다.');
}
function readPrivate(file) {
  let st;
  try { st=fs.lstatSync(file); } catch(err) { if(err.code==='ENOENT') return; throw err; }
  if(!st.isFile() || st.nlink!==1 || st.size>4096) fail('DB 설정 파일 형식과 권한을 확인하세요.');
  if(process.platform!=='win32' && st.mode&0o077) fail('DB 설정 파일은 소유자만 읽을 수 있어야 합니다.');
  return fs.readFileSync(file,'utf8');
}
function save(file,text) {
  fs.writeFileSync(file,text,{flag:'wx',mode:0o600,flush:true});
}
function checkInputs({dataDir,port,database,user,password}) {
  if(!path.isAbsolute(dataDir)||path.resolve(dataDir)===path.parse(dataDir).root||/[\u0000-\u001f,"]/.test(dataDir))
    fail('Docker 데이터 폴더는 쉼표와 큰따옴표가 없는 절대 경로로 지정하세요.');
  for(let dir=path.resolve(dataDir);;dir=path.dirname(dir)) {
    if(fs.existsSync(dir) && !fs.lstatSync(dir).isDirectory()) fail('Docker 데이터 폴더의 링크와 경로를 확인하세요.');
    if(dir===path.dirname(dir)) break;
  }
  if(!Number.isInteger(port)||port<1||port>65535) fail('Docker DB 포트를 확인하세요.');
  if(![database,user].every(v=>typeof v==='string' && /^[a-z][a-z0-9_]{0,63}$/i.test(v)) ||
    /^(mysql|information_schema|performance_schema|sys)$/i.test(database)||/^(root|mysql|mariadb\.sys)$/i.test(user))
    fail('Docker DB 전용 계정과 스키마 이름을 확인하세요.');
  if(typeof password!=='string'||!password || Buffer.byteLength(password)>1024 || /[\u0000-\u001f]/.test(password))
    fail('Docker DB 암호를 확인하세요.');
}

function inventory(run,kind,name) {
  const args=[kind,'ls',...(kind==='container'?['--all']:[]),'--filter','name='+name,'--format',kind==='container'?'{{.Names}}':'{{.Name}}'];
  return run(args).split(/\r?\n/).includes(name);
}
function assertOwner(run,kind,name,owner) {
  const labels=parse(run([kind,'inspect','--format',kind==='container'?'{{json .Config.Labels}}':'{{json .Labels}}',name]));
  if (!owner || labels?.[label]!==owner) fail('같은 이름의 Docker 리소스가 다른 설치에 속해 있습니다. 기존 자원은 변경하지 않았습니다.');
}
function inspectContainer(run, container, owner, volume, network, port) {
  assertOwner(run,'container',container,owner);
  const state=run(['container','inspect','--format',
    '{{.Id}}|{{.Image}}|{{.State.Status}}|{{.HostConfig.NetworkMode}}|{{json .HostConfig.PortBindings}}|{{range .Mounts}}{{if eq .Destination "/var/lib/mysql"}}{{.Name}}{{end}}{{end}}',container]);
  const [id,image,status,mode,ports,disk]=state.split('|');
  const bindings=parse(ports), p=bindings?.['3306/tcp'];
  if (!/^[a-f0-9]{64}$/.test(id) || !trustedImage(image) || mode!==network || disk!==volume ||
      Object.keys(bindings||{}).length!==1 || p?.length!==1 || p[0].HostIp!==localHost || p[0].HostPort!==String(port))
    fail('이전 컨테이너의 이미지, 포트, 볼륨 또는 네트워크가 다릅니다. 기존 데이터를 보존했습니다.');
  return {id,status};
}

export async function ensureDockerDatabase(options, invoke=execDocker) {
  const {dataDir, database, user, password, offline=true, imageFile, log=()=>{}}=options;
  const port=Number(options.port);
  checkInputs({...options,port});
  const root=path.resolve(dataDir), dir=path.join(root,'db-docker');
  const run=localDocker(invoke);
  const key=hash(process.platform==='win32'?root.toLowerCase():root).slice(0,20);
  const container='aidot-mariadb-'+key, volume=container+'-data', network=container+'-net';
  const appFile=path.join(dir,'app.secret'), rootFile=path.join(dir,'root.secret');
  const ownerFile=path.join(dir,'owner.json'), volumeFile=path.join(dir,'volume.ready');
  if(fs.existsSync(dir)&&!fs.lstatSync(dir).isDirectory()) fail('Docker 설정 폴더가 링크이거나 디렉터리가 아닙니다.');
  const meta=readPrivate(ownerFile), previous=meta===undefined?undefined:parse(meta);
  if (meta!==undefined && (!/^[a-f0-9]{32}$/.test(previous?.owner)||previous.database!==database||previous.port!==port||previous.user!==user))
    fail('이미 설치한 Docker DB의 포트, 스키마 또는 계정과 다릅니다. 기존 설정을 유지했습니다.');
  const secret=readPrivate(appFile), admin=readPrivate(rootFile), marker=readPrivate(volumeFile);
  if((secret!==undefined && secret!==password) || (admin!==undefined && !/^[a-f0-9]{64}$/.test(admin)))
    fail('Docker DB 인증 파일을 확인하세요. 기존 암호를 변경하지 않았습니다.');
  const installed=inventory(run,'container',container), disk=inventory(run,'volume',volume), bridge=inventory(run,'network',network);
  if ((installed || marker!==undefined) && !disk)
    fail('사용 중이던 Docker DB 볼륨을 찾지 못했습니다. 새 DB를 만들지 않았습니다. 원래 Docker 엔진과 볼륨을 확인하세요.');
  if ((disk || bridge || installed || marker!==undefined) && (!previous || !secret || !admin || (marker!==undefined&&marker!==previous.owner)))
    fail('Docker 설치 기록과 리소스가 일치하지 않습니다. 기존 데이터와 설정을 확인하세요.');
  if (disk) assertOwner(run,'volume',volume,previous.owner);
  if (bridge) assertOwner(run,'network',network,previous.owner);
  let instance=installed?inspectContainer(run,container,previous.owner,volume,network,port):null;
  if (!instance) {
    const image=await ensureImage(run,{offline,imageFile,log});
    fs.mkdirSync(dir,{mode:0o700,recursive:true});
    protect(dir);
    const owner=previous?.owner||randomBytes(16).toString('hex');
    if (!previous) save(ownerFile, JSON.stringify({owner,port,database,user}));
    // The pinned official entrypoint reads and unsets *_FILE as root before gosu mysql.
    if (!secret) save(appFile,password);
    if (!admin) save(rootFile,randomBytes(32).toString('hex'));
    // The official image grants the non-root account only MARIADB_DATABASE.
    // Its init SQL runs once, as the entrypoint's mysql OS account.
    const initFile=path.join(dir,'10-aidot-app.sql');
    const init="CREATE DATABASE IF NOT EXISTS `aidot-app` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n"+
      "GRANT ALL ON `aidot-app`.* TO '"+user+"'@'%';\n";
    if(!fs.existsSync(initFile)){
      fs.writeFileSync(initFile,init,{flag:'wx',mode:0o644});
      if(process.platform!=='win32')fs.chmodSync(initFile,0o644);
    }
    if(!fs.lstatSync(initFile).isFile()||fs.readFileSync(initFile,'utf8')!==init)fail('Docker 업무 DB 초기화 파일을 확인하세요.');
    const tag=label+'='+owner;
    if (!disk) {
      run(['volume','create','--driver','local','--label',tag,volume]);
      // Docker may silently return an existing volume after a concurrent create.
      assertOwner(run,'volume',volume,owner);
    }
    if (!marker) save(volumeFile,owner);
    if (!bridge) {
      run(['network','create','--driver','bridge','--label',tag,network]);
      assertOwner(run,'network',network,owner);
    }
    log('전용 볼륨과 내부 네트워크에 MariaDB를 구성합니다.');
    run(['container','create','--pull=never','--platform','linux/amd64','--name',container,
      '--label',tag,'--network',network,'--restart','unless-stopped','--publish',localHost+':'+port+':3306',
      '--log-driver','local','--log-opt','max-size=10m','--log-opt','max-file=3',
      '--mount','type=volume,source='+volume+',target=/var/lib/mysql',
      '--mount','type=bind,source='+appFile+',target=/run/secrets/db_app,readonly',
      '--mount','type=bind,source='+rootFile+',target=/run/secrets/db_root,readonly',
      '--mount','type=bind,source='+initFile+',target=/docker-entrypoint-initdb.d/10-aidot-app.sql,readonly',
      '--env','MARIADB_DATABASE='+database,'--env','MARIADB_USER='+user,
      '--env','MARIADB_ROOT_HOST=localhost','--env','MARIADB_ROOT_PASSWORD_FILE=/run/secrets/db_root',
      '--env','MARIADB_PASSWORD_FILE=/run/secrets/db_app',
      '--health-cmd','healthcheck.sh --connect --innodb_initialized','--health-interval','3s',
      '--health-start-period','60s','--health-timeout','5s','--health-retries','10',
      image,'--character-set-server=utf8mb4','--collation-server=utf8mb4_unicode_ci'],120000);
    instance=inspectContainer(run,container,owner,volume,network,port);
  }
  if (!bridge && installed) fail('기존 Docker 전용 네트워크를 확인하세요.');
  if (['created','exited'].includes(instance.status)) run(['container','start',instance.id],90000);
  else if (!['running','restarting'].includes(instance.status)) fail('기존 Docker 컨테이너 상태를 확인하세요.');
  log('MariaDB가 연결을 받을 준비가 될 때까지 기다립니다.');
  const stop=Date.now()+150000;
  do {
    const state=run(['container','inspect','--format','{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}',instance.id]);
    if (state==='running healthy') return {host:localHost,port,container,volume};
    if (/^(dead|exited|paused|removing)|\bunhealthy$/.test(state)) break;
    await sleep(1500);
  } while(Date.now()<stop);
  fail('MariaDB가 준비되지 않았습니다. '+container+' 컨테이너 상태와 디스크 용량을 확인한 뒤 같은 설정으로 다시 실행하세요. 기존 볼륨은 유지됩니다.');
}
