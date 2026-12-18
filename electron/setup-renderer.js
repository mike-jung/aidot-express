'use strict';
const $ = id => document.getElementById(id);
const msg = (text, kind = '') => { $('msg').textContent = text; $('msg').className = kind; };
let busy = false, recovery = false, managed = false, previousType = '';
const type = () => $('type').value;
const isSql = () => ['mariadb','mysql'].includes(type());
const local = () => ['localhost','127.0.0.1','::1'].includes($('host').value.trim().toLowerCase());

function setBusy(value) {
  busy = value;
  document.querySelectorAll('button, input, select').forEach(el => { el.disabled = value; });
  if (value) return;
  $('save').disabled = type() === 'docker' ? !$('confirmDocker').checked
    : isSql() && !recovery && !$('allowMigration').checked;
  $('dockerPort').disabled = managed;
}
function syncTls() {
  const hasCa = !!$('caFile').value.trim();
  $('tlsOption').hidden = hasCa || !recovery && !local();
  $('tlsHint').textContent = 'TLS로 암호화하고 서버 인증서를 검증합니다.';
  $('tlsHint').hidden = !$('tlsOption').hidden;
  $('tlsLabel').textContent = recovery ? 'TLS로 연결' : '로컬 DB도 TLS로 연결';
}
function syncType() {
  $('remoteFields').hidden = !isSql() && type() !== 'oracle';
  $('sqliteFields').hidden = type() !== 'sqlite';
  $('dockerFields').hidden = type() !== 'docker';
  $('oracleFields').hidden = type() !== 'oracle';
  $('tlsFields').hidden = !isSql();
  $('migrationOption').hidden = recovery;
  $('test').hidden = type() === 'docker';
  $('databaseLabel').textContent = type() === 'oracle' ? '스키마' : '전용 데이터베이스 이름';
  if (previousType && type() === 'oracle' && $('port').value === '3306') $('port').value = '1521';
  if (previousType === 'oracle' && isSql() && $('port').value === '1521') $('port').value = '3306';
  previousType = type();
  $('save').textContent = type() === 'docker' ? managed ? 'DB 확인 후 다시 시작' : '설치하고 시작'
    : recovery ? '저장하고 다시 시작' : '저장하고 시작';
  $('allowMigration').checked = $('confirmDocker').checked = false;
  syncTls();
  msg('');
  setBusy(false);
}
function collect() {
  const cfg = { type: type() };
  if (!recovery) cfg.serverPort = $('srvport').value.trim();
  if (type() === 'docker') {
    return { ...cfg, port: $('dockerPort').value.trim(), imageFile: $('imageFile').value.trim(), confirmDocker: $('confirmDocker').checked };
  }
  if (type() === 'sqlite') return { ...cfg, dbfile: $('dbfile').value.trim() };
  for (const key of ['host','port','user','database']) cfg[key] = $(key).value.trim();
  cfg.password = $('password').value;
  if (type() === 'oracle') cfg.service = $('service').value.trim();
  else {
    cfg.caFile = $('caFile').value.trim();
    cfg.ssl = $('ssl').checked || !!cfg.caFile || !recovery && !local();
    cfg.allowMigration = $('allowMigration').checked;
  }
  return cfg;
}
async function run(save) {
  if (busy || save && $('save').disabled) return;
  const input = collect();
  setBusy(true);
  msg(type() === 'docker' ? 'Docker와 DB 연결을 확인하고 있습니다. 처음 시작할 때는 몇 분이 걸릴 수 있습니다.'
    : save ? '연결을 확인하고 설정을 저장합니다…' : '연결 확인 중…');
  try {
    const result = await (save ? window.setup.save(input) : window.setup.testDb(input));
    if (!result.ok) msg(result.message || '연결하지 못했습니다.', 'bad');
    else msg(save ? '저장했습니다. 서버를 시작합니다…' : '연결됐습니다. ' + (result.version || ''), 'ok');
  } catch { msg('설정 창을 다시 열어 주세요.', 'bad'); }
  finally { setBusy(false); }
}
$('type').addEventListener('change', syncType);
$('srvport').addEventListener('input', () => { $('portEcho').textContent = $('srvport').value; });
document.querySelectorAll('input').forEach(input => input.addEventListener('input', () => {
  if (busy) return;
  if (input.id !== 'allowMigration') $('allowMigration').checked = false;
  if (input.id !== 'confirmDocker') $('confirmDocker').checked = false;
  msg('');
  syncTls();
  setBusy(false);
}));
$('test').addEventListener('click', () => run(false));
$('save').addEventListener('click', () => run(true));
$('later').addEventListener('click', () => { if (!busy) window.setup.skip(); });
setBusy(true);
window.setup.read().then(result => {
  const config = result.config;
  recovery = result.recovery;
  managed = recovery && config.type === 'docker';
  for (const [key, value] of Object.entries(config)) {
    const el = $(key === 'serverPort' ? 'srvport' : key);
    if (!el) continue;
    if (el.type === 'checkbox') el.checked = value === true;
    else el.value = value;
  }
  if (managed) {
    $('dockerPort').value = config.port;
    $('port').value = '3306';
    $('type').querySelector('option[value="docker"]').textContent = 'Docker 전용 MariaDB 복구';
    $('dockerConsent').textContent = '기존 전용 DB와 볼륨을 확인하고 필요한 경우 다시 시작합니다.';
  }
  $('portEcho').textContent = config.serverPort;
  if (recovery) {
    $('heading').textContent = 'DB 연결 설정';
    $('subtitle').textContent = 'Aidot Express · 연결 복구';
    $('server-settings').hidden = true;
  }
  syncType();
}).catch(() => { msg('설정을 불러오지 못했습니다. 파일 권한을 확인하세요.', 'bad'); $('later').disabled = false; busy = false; });
