'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { readEnv, writePrivateFile } = require('../src/core/httpsConfig.cjs');
const { assertSender, lockLocalWindow, validateSetup, envLine } = require('./security.cjs');

function readSetup(envPath, { recovery = true } = {}) {
  const env = readEnv(envPath);
  const dbBase = recovery && env.DB_FILE ? path.resolve(__dirname, '..') : path.dirname(envPath);
  const docker = env.DB_SETUP_MODE === 'docker' && env.DB_TYPE === 'mariadb';
  return {
    type: docker ? 'docker' : env.DB_TYPE || 'mariadb', host: env.DB_HOST || '127.0.0.1',
    port: env.DB_PORT || '3306', user: docker ? '' : env.DB_USER || 'aidot', password: docker ? '' : env.DB_PASSWORD || '',
    database: env.DB_DATABASE || 'aidot_express', dbfile: path.resolve(dbBase, env.DB_FILE || 'app.db'),
    serverPort: env.PORT || '7901', service: env.DB_SERVICE || '', caFile: env.DB_TLS_CA_FILE || '',
    ssl: /^(1|true)$/i.test(env.DB_SSL || '') || !!env.DB_TLS_CA_FILE,
  };
}

const isServer = cfg => cfg.type === 'mysql' || cfg.type === 'mariadb';
const remote = host => !['localhost','127.0.0.1','::1'].includes(String(host).toLowerCase());
function plan(cfg) {
  if (cfg.type === 'docker') {
    if (!cfg.confirmDocker) throw new Error('Docker에서 MariaDB를 설치하려면 확인란을 선택하세요.');
    return { mode: 'docker', port: cfg.port || '13306', ...(cfg.imageFile ? { imageFile: cfg.imageFile } : {}) };
  }
  return {
    mode: 'existing', host: cfg.host, port: cfg.port || 3306, user: cfg.user, password: cfg.password,
    database: cfg.database, caFile: cfg.caFile || '', ssl: remote(cfg.host) || !!cfg.caFile || !!cfg.ssl,
    allowMigration: cfg.allowMigration === true,
  };
}

function saveSetup(envPath, cfg, { recovery = false, prepared } = {}) {
  cfg = validateSetup(cfg);
  if ((cfg.type === 'docker' || !recovery && isServer(cfg)) && !prepared) {
    throw new Error('데이터베이스 준비가 끝나지 않았습니다.');
  }
  let text = fs.readFileSync(envPath, 'utf8');
  const values = { DB_TYPE: cfg.type, DB_DATABASE: cfg.database || 'aidot_express' };
  if (prepared) {
    Object.assign(values, prepared);
    if (cfg.type === 'mysql') values.DB_TYPE = 'mysql';
  } else if (cfg.type === 'sqlite') {
    Object.assign(values, { DB_FILE: path.resolve(path.dirname(envPath), cfg.dbfile || 'app.db'),
      DB_SETUP_MODE: 'sqlite', DB_PASSWORD: '', DB_HOST: '', DB_USER: '', DB_SSL: 'false', DB_TLS_CA_FILE: '' });
  } else {
    Object.assign(values, {
      DB_HOST: cfg.host || '127.0.0.1', DB_PORT: cfg.port || (cfg.type === 'oracle' ? '1521' : '3306'),
      DB_USER: cfg.user || 'root', DB_PASSWORD: cfg.password ?? '',
      DB_SETUP_MODE: 'existing',
      ...(cfg.type === 'oracle'
        ? { DB_SERVICE: cfg.service || cfg.database, DB_SSL:'false', DB_TLS_CA_FILE:'' }
        : { DB_SSL: String(!!cfg.ssl || !!cfg.caFile), DB_TLS_CA_FILE: cfg.caFile || '' }),
    });
  }
  // DB 복구는 이미 사용 중인 HTTP/HTTPS, 호스트, 포트를 바꾸지 않는다.
  if (!recovery) Object.assign(values, {
    PORT: cfg.serverPort || '7901', CONTROL_PORT: String(Number(cfg.serverPort || '7901') + 1),
    HOST: '127.0.0.1', CONTROL_HOST: '127.0.0.1', AIDOT_DB_SETUP_PENDING: 'false',
  });
  for (const [key, value] of Object.entries(values)) {
    const line = envLine(key, value);
    const re = new RegExp(`^#?[ \\t]*${key}[ \\t]*=.*$`, 'gm');
    text = re.test(text) ? text.replace(re, () => line) : `${text.trimEnd()}\n${line}\n`;
  }
  const tmp = `${envPath}.db-setup-${randomUUID()}`;
  try {
    writePrivateFile(tmp, text);
    fs.renameSync(tmp, envPath);
  } finally { fs.rmSync(tmp, { force: true }); }
}

async function testDbConnection(cfg, envPath) {
  if (cfg.type === 'docker') return { ok: false, message: '설치 버튼을 누르면 DB를 만들고 연결을 확인합니다.' };
  let connection;
  try {
    if (cfg.type === 'sqlite') {
      const file = path.resolve(path.dirname(envPath), cfg.dbfile || 'app.db');
      if (fs.existsSync(file)) {
        const Database = require('better-sqlite3');
        const db = new Database(file, { readonly: true });
        try { db.prepare('PRAGMA schema_version').get(); } finally { db.close(); }
        fs.accessSync(file, fs.constants.W_OK);
      } else {
        let parent = path.dirname(file);
        while (!fs.existsSync(parent)) parent = path.dirname(parent);
        fs.accessSync(parent, fs.constants.W_OK);
      }
      return { ok: true, version: 'SQLite' };
    }
    if (cfg.type === 'oracle') {
      const driver = require('oracledb');
      connection = await driver.getConnection({ user: cfg.user, password: cfg.password,
        connectString: `${cfg.host}:${cfg.port || 1521}/${cfg.service || cfg.database}?connect_timeout=4` });
      await connection.execute('SELECT 1 FROM DUAL');
      return { ok: true, version: 'Oracle' };
    }
    const { databaseTls, verifiedDatabaseTls } = await import('../src/security/profile.js');
    const ssl = (cfg.ssl || cfg.caFile)
      ? verifiedDatabaseTls({db:{host:cfg.host, ssl:cfg.caFile ? databaseTls(cfg.caFile) : true}}) : undefined;
    const current = readEnv(envPath);
    connection = await require('mariadb').createConnection({
      host: cfg.host || '127.0.0.1', port: Number(cfg.port) || 3306,
      user: cfg.user || 'root', password: cfg.password ?? '', connectTimeout: 4000,
      ssl, multipleStatements: false, permitLocalInfile: false,
      ...(current.DB_AUTO_CREATE_DATABASE === 'false' ? { database: cfg.database } : {}),
    });
    const rows = await connection.query('SELECT VERSION() AS v');
    return { ok: true, version: String(rows?.[0]?.v || '').match(/^\d+\.\d+\.\d+(?:-MariaDB)?/i)?.[0] || 'MariaDB/MySQL' };
  } catch (error) {
    const hint = {
      ECONNREFUSED: 'DB 주소와 포트를 확인하세요.', ETIMEDOUT: 'DB 주소와 방화벽을 확인하세요.',
      ER_ACCESS_DENIED_ERROR: '사용자 이름과 비밀번호를 확인하세요.', ENOTFOUND: 'DB 주소를 찾지 못했습니다.',
    }[error.code];
    return { ok: false, message: hint ? `${hint} (${error.code})` : '연결에 실패했습니다. DB 정보, 인증서와 접근 권한을 확인하세요.' };
  } finally {
    try { if (connection?.end) await connection.end(); else await connection?.close(); } catch { /* 이미 종료 */ }
  }
}

function showSetupWindow({ electron, envPath, parent, recovery = false, testConnection = testDbConnection, databaseTools }) {
  const { BrowserWindow, ipcMain } = electron;
  return new Promise((resolve) => {
    const file = path.join(__dirname, 'setup.html');
    const win = new BrowserWindow({
      width: 690, height: 765, minWidth: 450, minHeight: 530, resizable: true, minimizable: false,
      ...(parent ? { parent, modal: true } : {}),
      title: recovery ? 'Aidot Express — DB 연결 설정' : 'Aidot Express — 처음 설정',
      webPreferences: { preload: path.join(__dirname, 'setup-preload.cjs'),
        contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    lockLocalWindow(win);
    win.setMenuBarVisibility(false);
    let finished = false;
    let busy = false;
    let saved = false;
    const finish = (result) => {
      if (finished) return;
      finished = true;
      for (const name of ['read', 'test-db', 'save', 'skip']) ipcMain.removeHandler(`setup:${name}`);
      if (!win.isDestroyed()) win.close();
      resolve(result);
    };
    const trusted = (event) => assertSender(event, win, file, { file: true });
    ipcMain.handle('setup:read', (event) => {
      trusted(event);
      // 비밀번호는 격리된 로컬 설정창에만 전달한다. 콘솔 렌더러에는 노출하지 않는다.
      return { config: readSetup(envPath, { recovery }), recovery };
    });
    const operation = async (event, input, save) => {
      trusted(event);
      if (busy || saved || finished) return { ok: false, message: '처리 중입니다.' };
      busy = true;
      try {
        const cfg = validateSetup(input);
        let prepared;
        if (cfg.type === 'docker' || !recovery && isServer(cfg)) {
          if (cfg.type === 'docker' && !save) return { ok: false, message: '설치 후에 연결을 확인합니다.' };
          const methods = databaseTools || await import('../scripts/server/db-choice.mjs');
          const current = recovery ? readEnv(envPath) : {};
          const port = Number(recovery ? current.PORT || 7901 : cfg.serverPort || 7901);
          if (!save) {
            const profile = methods.normalizeDatabasePlan(plan(cfg), {probeOnly: true});
            return { ok: true, version: await methods.probeDatabase(profile,undefined,undefined,{preview:true}) };
          }
          if (isServer(cfg) && !cfg.allowMigration) return { ok:false, message:'전용 DB의 테이블 생성과 변경을 승인하세요.' };
          prepared = await methods.prepareDatabase(plan(cfg), {
            dataDir: path.dirname(envPath), offline: true,
            ports: [port, Number(current.CONTROL_PORT || port + 1)], log: () => {},
          });
        } else {
          const result = await testConnection(cfg, envPath);
          if (!result.ok || !save) return result;
        }
        if (finished || win.isDestroyed()) return { ok: false, message:'설정 창을 닫았습니다.' };
        saveSetup(envPath, cfg, { recovery, prepared });
        saved = true;
        busy = false;
        // IPC 응답을 먼저 전달한 다음 창을 닫는다.
        setImmediate(() => finish('saved'));
        return { ok: true };
      } catch (error) {
        const message = error.name === 'DatabaseSetupError'
          ? error.message.replace(/^\[DB_SETUP\] /, '')
          : /^(서버 포트|포트는|선택 항목|Docker에서)/.test(error.message) ? error.message
          : 'DB 설정을 적용하지 못했습니다. 입력값과 파일 권한을 확인하세요.';
        return { ok: false, message };
      }
      finally { busy = false; }
    };
    ipcMain.handle('setup:test-db', (event, cfg) => operation(event, cfg, false));
    ipcMain.handle('setup:save', (event, cfg) => operation(event, cfg, true));
    ipcMain.handle('setup:skip', (event) => {
      trusted(event);
      if (busy) return { ok: false };
      finish('skipped');
      return { ok: true };
    });
    win.on('close', (event) => { if (busy) event.preventDefault(); });
    win.on('closed', () => finish('skipped'));
    win.loadFile(file);
  });
}

module.exports = { readSetup, saveSetup, testDbConnection, showSetupWindow };
