import { createServer, bootStatus, readiness } from './server.js';
import config, { activeTransport } from './config/index.js';
import transport from './core/transport.cjs';
import { configureHttpServer } from './core/httpLimits.js';
import { SOCKET_PATH } from './core/socketConfig.mjs';
import { enterpriseEnabled } from './core/license/license.js';
import { setEnterpriseListeners } from './core/featureSwitches.mjs';
import logger from './util/logger.js';
import db from './database/db.js';
import { versionLine } from './util/version.js';
import { buildBootSummary } from './core/bootSummary.js';
import { workspaceRoot } from './core/appPaths.js';
import sseHub from './core/sse.js';
import { clearTickets } from './core/sseTicket.js';
import metricsStream from '../lib/admin/service/MetricsStream.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrateLegacyMetaFiles } from '../lib/admin/service/metaStorage.js';
/* ★ v1.11.0 — v1.10.45 의 종료 코드가 traceWriter.drain() 을 부르지만 import 가 빠져 있었다.
   try/catch 안이라 조용히 실패해 "정상 종료 때 추적 기록을 비운다" 가 실제로는 동작하지 않았다.
   (이번 판에서 종료 절차를 손보다 발견) */
import traceWriter from './core/traceWriter.js';
import { installCodeRejectionHandler } from './core/codeLoadBoundary.js';
import { getAgent as getHaAgent } from './core/ha/index.js';

import { assertSecureNode } from './core/nodeSecurity.cjs';
assertSecureNode();
// Install before createServer() imports application code, not after server.listen().
let stopForFatalRejection = (error) => {
  logger.error(error);
  process.exit(1);
};
installCodeRejectionHandler(error => stopForFatalRejection(error));

const __filename = fileURLToPath(import.meta.url);
const projectRoot = path.resolve(path.dirname(__filename), '..');

async function main() {
  const socketOptions = enterpriseEnabled() && config.server.socket;
  // 레거시 `.xxx.meta.json` → `meta/xxx.meta.json` 자동 이동
  try {
    const r = migrateLegacyMetaFiles([
      path.join(projectRoot, 'src', 'controller'),
      path.join(projectRoot, 'src', 'service'),
    ]);
    if (r.moved > 0 || r.skipped > 0) {
      logger.info(`[meta] migrated legacy meta files: moved=${r.moved}, skipped=${r.skipped}`);
    }
    if (r.errors.length) {
      logger.warn(`[meta] during migration: ${r.errors.length} error: ${r.errors.slice(0,3).join(' ; ')}`);
    }
  } catch (e) {
    logger.warn(`[meta] migration failed (ignored): ${e.message}`);
  }

  if (enterpriseEnabled() && activeTransport.enabled && process.env.AIDOT_BOARD_ADDON_DIR) {
    const { prepareBoard } = await import('../lib/admin/board/prepare.mjs');
    const prepared = prepareBoard(process.env.AIDOT_DATA_DIR || process.env.ELECTRON_USER_DATA,
      { ...process.env, HOST: config.server.host, PORT: config.server.port }, logger);
    process.env.AIDOT_BOARD_NATIVE_READY = prepared ? '1' : '0';
  }
  const app = await createServer();
  const port = config.server.port;

  const server = transport.createListener(app, activeTransport);
  const socketTransport = socketOptions && enterpriseEnabled()
    ? await (await import('./core/socketTransport.mjs')).attachSocketTransport(server, app, socketOptions)
    : null;
  if (socketTransport) app.enable('bxpListening');
  const desktop = enterpriseEnabled() && activeTransport.enabled && process.env.AIDOT_BOARD_ADDON_DIR
    ? (await import('../lib/admin/service/remoteDesktopGateway.mjs')).attachDesktopGateway(server,{
      otherSocket:!!socketTransport,
      audit:(event,userId)=>logger.info('[remote-desktop] '+event+' admin='+Number(userId)),
    }) : null;
  if (desktop) app.set('aidotDesktopGateway',desktop);
  // The development-only loopback addon has an HTTP status API and no desktop
  // WebSocket listener. The config loader already rejects it on other hosts.
  const localAddon=config.env==='development' && !activeTransport.enabled && process.env.AIDOT_BOARD_ADDON_DIR;
  setEnterpriseListeners({remoteSupport:desktop || localAddon, bxp:socketTransport});
  let stopWatching;
  if (desktop || socketTransport) {
    const {watchEnterprise} = await import('./core/license/editionGuard.js');
    stopWatching = watchEnterprise(() => {
      app.disable('bxpListening');
      desktop?.close();
      void socketTransport?.close();
      app.set('aidotDesktopGateway', null);
      setEnterpriseListeners({remoteSupport:false, bxp:false});
      logger.info('[edition] Enterprise listeners stopped. Restart after reactivation.');
    });
  }
  server.listen(port, config.server.host, () => {
    logger.info(`server started ${transport.urlFor(activeTransport.protocol, activeTransport.hostname, port)}  ${versionLine()}  (env=${config.env}, db=${db.currentAdapter()})`);
    if (socketTransport) logger.info(`[socket] binary REST transport enabled at ${SOCKET_PATH}`);
    printBootSummary(port);
    // Electron 으로 실행된 경우, 부모 프로세스에 ready 시그널 전송.
    //   server-bridge.cjs 가 이 메시지를 대기하고 스플래시를 닫는다.
    if (process.send) {
      try { process.send({ type: 'ready', port, protocol: activeTransport.protocol }); } catch (_) { /* non-IPC environment */ }
    }
  });

  configureHttpServer(server, config.server);

  process.on('uncaughtException', (err) => {
    logger.error(err);
    shutdown('UNCAUGHT_EXCEPTION', 1);
  });

  let shuttingDown = false;
  const shutdown = (signal, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`${signal} received, stopping the server…`);

    /* v1.8.0: 먼저 '준비 안 됨' 으로 내려 트래픽을 끊는다.
       예전에는 이 단계가 없어서, 종료를 시작한 뒤에도 앞단(supervisor/프록시)이 계속
       새 요청을 보냈고 그 요청들이 종료 도중에 잘렸다. /health/ready 가 503 을 돌려주면
       앞단이 이 인스턴스를 뺀다. */
    readiness.markDraining();
    stopWatching?.();
    desktop?.close();
    void socketTransport?.close();

    // 열려 있는 SSE 스트림을 먼저 닫는다. (안 닫으면 server.close() 가 끝나지 않는다)
    try { sseHub.closeAll(signal); } catch (e) { logger.warn(`[sse] stop handled failed: ${e.message}`); }
    try { metricsStream.stopAll(); } catch { /* noop */ }
    try { clearTickets(); } catch { /* noop */ }
    // keep-alive 로 열려 있는 유휴 커넥션이 있으면 server.close() 콜백이 영영 호출되지 않는다.
    //   → 유휴 커넥션은 즉시 닫고, 3초 뒤에도 남아 있는 커넥션은 강제로 끊는다 (Node 18.2+).
    try { server.closeIdleConnections?.(); } catch { /* noop */ }
    setTimeout(() => { try { server.closeAllConnections?.(); } catch { /* noop */ } }, 3_000).unref();
    server.close(async () => {
      try {
        const accessSvc = app.get('accessLogService');
        if (accessSvc) {
          await accessSvc.stop();
          logger.info('[admin] AccessLogService queue flushed');
        }
      } catch (e) {
        logger.warn(`[admin] AccessLogService stop failed: ${e.message}`);
      }
      /* ★ v1.10.45 — 큐에 남은 추적 기록을 비우고 나간다.
         갑작스런 종료(kill -9)에서는 최대 1초어치가 사라지지만,
         정상 종료에서는 살린다. 추적은 진단용 기록이므로 그 정도는
         감수할 만하다 — DB 를 닫기 **전에** 비워야 한다. */
      try { await traceWriter.drain(); } catch { /* 종료를 막지 않는다 */ }
      // ★ v1.11.0 — MCI 연결 정리 (유휴 소켓·탐침 타이머)
      try {
        const { default: container } = await import('./core/container.js');
        if (container.has('MciService')) await container.resolve('MciService').close?.();
      } catch { /* noop */ }
      try { await getHaAgent().stop(); }
      catch (error) { logger.error(`[ha] shutdown fencing failed: ${error.message}`); exitCode = 1; }
      await db.closeDb();
      logger.info('server stopped');
      process.exit(exitCode);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  stopForFatalRejection = (error) => {
    logger.error(error);
    shutdown('UNHANDLED_REJECTION', 1);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('message', (message) => {
    if (message?.type === 'aidot:shutdown') shutdown('PARENT_REQUEST');
  });
  process.on('disconnect', () => shutdown('PARENT_DISCONNECT'));

  // supervisor 가 강제 종료(SIGKILL) 되면 이 프로세스만 남아 포트를 계속 점유한다.
  //   POSIX 는 부모가 죽으면 ppid 가 1(init) 로 바뀌므로 이를 감시해 스스로 정리한다.
  //   Windows와 IPC를 가진 실행에서는 disconnect 이벤트로 부모 종료를 감지한다.
  if (process.env.AIDOT_SUPERVISED === '1' && process.platform !== 'win32') {
    const parentPid = process.ppid;
    const watchdog = setInterval(() => {
      if (process.ppid !== parentPid) {
        logger.warn('[watchdog] the supervisor process is gone — stopping the main server too.');
        clearInterval(watchdog);
        shutdown('PARENT_GONE');
      }
    }, 5_000);
    watchdog.unref();
  }
}

main().catch((err) => {
   
  console.error('server failed to start:', err);
  process.exit(1);
});

/**
 * 기동 요약 — 로그의 **맨 마지막**에 상태를 한 화면으로 정리해서 찍는다.
 *
 *  왜 필요한가
 *    DB 접속 실패 안내가 부팅 초반에 찍혀도, 그 뒤로 라우트 등록 로그가 200줄 넘게 흘러가면
 *    사용자가 마지막에 보는 건 "서버 기동 완료" 한 줄이라 정상으로 착각한다.
 *    사람이 실제로 읽는 위치(=마지막)에 결론을 둔다.
 */
function printBootSummary(port) {
  const st = db.getDbStatus();
  const { lines } = buildBootSummary({
    port,
    serverUrl: transport.urlFor(activeTransport.protocol, activeTransport.hostname, port),
    versionLine: versionLine(),
    env: config.env,
    dbStatus: st,
    dbTarget: st.adapter === 'sqlite'
      ? (config.db?.file || 'data/app.db')
      : (config.db?.database || ''),
    migration: bootStatus.migration || {},
    admin: bootStatus.admin || {},
    log: config.log || {},
    db: config.db || {},
    // ★ v1.10.42 — 작업 폴더가 지정돼 있으면 기동 요약에 알려 준다
    workspace: (() => {
      const ws = workspaceRoot();
      if (!ws) return '';
      return path.relative(projectRoot, ws).replace(/\\/g, '/') || '.';
    })(),
  });
  // 로거를 거치지 않고 그대로 출력 — 타임스탬프/레벨 없이 한 덩어리로 읽히게
  process.stderr.write(lines.join('\n') + '\n');
}
