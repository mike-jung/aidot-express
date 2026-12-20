// Keep live samples distinct from historical DB counts. Samples and time windows
// are reported explicitly, including empty or truncated observations.
import db from '../../../src/database/db.js';
import appDb from '../../../src/database/appDb.js';
import metrics from '../../../src/core/metrics.js';
import { loopLagStats } from '../../../src/core/loopLag.js';
import { choice, codeName, duration, numeric, period, service, summary, unavailable } from './studioObserveShared.mjs';

async function probe(pool) {
  const start = performance.now();
  try {
    const sql = pool.currentAdapter() === 'oracle' ? 'SELECT 1 AS ok FROM DUAL' : 'SELECT 1 AS ok';
    const {rows} = await pool.execute(sql, {});
    const value = rows?.[0]?.ok ?? rows?.[0]?.OK;
    return {connected: Number(value) === 1, elapsedMs: numeric(performance.now() - start)};
  } catch {
    return {connected:false, elapsedMs: numeric(performance.now() - start)};
  }
}

export async function health({services}) {
  const system = services?.systemDb ?? db, business = services?.businessDb ?? appDb;
  const [a, b] = await Promise.all([probe(system), probe(business)]);
  const adapter = choice(system.currentAdapter(), ['mariadb','mysql','oracle','sqlite','postgres','postgresql']);
  return summary(a.connected && b.connected ?
    '서버에서 시스템 DB와 업무 DB 연결을 각각 확인했습니다.' :
    'DB 연결에 실패한 항목이 있습니다. 접속 설정과 DB 상태를 확인합니다.', [
    {node:process.version, uptimeSec:Math.floor(process.uptime()), loopP99Ms:numeric(loopLagStats()?.p99Ms),
      adapter, systemDb:a.connected, systemMs:a.elapsedMs, businessDb:b.connected, businessMs:b.elapsedMs},
  ]);
}

export function currentMetrics({text, services}) {
  const source = services?.metrics ?? metrics;
  const {os, http, db: sql, windowSec} = source.getSnapshot(period(text, 60, 600));
  const osReady = os.memTotalMb > 0;
  return summary(`최근 ${duration(windowSec)} HTTP·DB 처리량입니다. ${osReady ? 'CPU와 메모리는 최신 측정값입니다.' : '해당 구간에 OS 표본이 없습니다.'}`, [
    {cpuPct:osReady ? numeric(os.cpuPct) : null, memoryPct:osReady ? numeric(os.memPct) : null,
      http:numeric(http.count), http4xx:numeric(http.failCount), httpErrors:numeric(http.errCount),
      httpP95Ms:numeric(http.p95Ms), queries:numeric(sql.count), dbErrors:numeric(sql.errCount), dbP95Ms:numeric(sql.p95Ms)},
  ]);
}

export async function performanceByApi(ctx) {
  const {text} = ctx;
  const windowSec = period(text, 60, 86400);
  const sortBy = /오류|에러|실패|error|fail/i.test(text) ? 'errCount' :
    /느리|느린|지연|응답\s*시간|slow|latency/i.test(text) ? 'avgMs' : 'count';
  const {rows, coverage} = await service(ctx, 'MetricsService').getRouteStats({
    windowSec, limit:20, sortBy, includeSeries:false,
  });
  const order = {errCount:'서버 오류 수', avgMs:'평균 응답 시간', count:'요청 수'}[sortBy];
  const note = coverage?.retainedSeconds < windowSec ? ' 서버 기동 후 수집한 구간만 포함합니다.' : '';
  return summary(`최근 ${duration(windowSec)} 동안 호출한 API를 ${order} 순으로 최대 20건 표시합니다.${note}`,
    rows.filter(r => r.count > 0).slice(0, 20).map(r => ({
      controller:codeName(r.meta?.controller), method:codeName(r.meta?.handler),
      requests:numeric(r.count), rejected4xx:numeric(r.failCount), errors:numeric(r.errCount),
      avgMs:numeric(r.avgMs), maxMs:numeric(r.maxMs),
    })));
}

const metricKeys = [
  'cpu_pct','mem_pct','load1','proc_rss_mb','proc_heap_mb','rps','qps','avg_ms',
  'max_ms','p95_ms','err_pct','count','req_count','q_count','err_count','fail_count','fail_pct',
];
function rule(row) {
  return {
    kind:choice(row.kind,['os','http','db']), metric:choice(row.metric,metricKeys),
    comparator:choice(row.comparator,['>','<','>=','<=']), threshold:numeric(row.threshold),
    durationSec:numeric(row.duration_sec),
  };
}

export async function alerts(ctx) {
  const svc = service(ctx,'MetricsService');
  const history = /이력|해결|해제|history|resolved/i.test(ctx.text);
  const result = history ? await svc.listRecentAlerts(40) : await svc.listActiveAlerts();
  if (svc._tablesMissing) unavailable();
  return summary(history ? '최근 경보 이력입니다. 해제된 경보도 포함합니다.' : `현재 활성 경보가 ${result.length}건입니다.`,
    result.map(r => ({...rule(r), peak:numeric(r.peak_value), status:choice(r.status,['active','resolved'])})));
}

export async function thresholds(ctx) {
  const svc = service(ctx,'MetricsService');
  const result = await svc.listThresholds();
  if (svc._tablesMissing) unavailable();
  return summary('모니터링 임계값과 초 단위 지속 시간입니다.',
    result.map(r => ({...rule(r), enabled:numeric(r.enabled) === 1 || r.enabled === true})));
}

export async function access(ctx) {
  const toMs = Date.now();
  const today = /오늘|today/i.test(ctx.text);
  const seconds = period(ctx.text, 86400, 7 * 86400);
  const fromMs = today ? new Date(toMs).setHours(0, 0, 0, 0) : toMs - seconds * 1000;
  const svc = service(ctx,'AccessLogService');
  const window = {fromMs, toMs};
  const range = today ? '서버 시간 기준 오늘' : '최근 ' + duration(seconds);
  if (/시간대별|시간별|일별|타임라인|timeline|hourly|daily/i.test(ctx.text)) {
    const bucket = /일별|daily/i.test(ctx.text) || toMs - fromMs > 86400_000 ? 'day' : 'hour';
    const {rows, tablesMissing} = await svc.getTimeline({...window, bucket});
    if (tablesMissing) unavailable();
    return summary(`${range} 접속 기록입니다. ${bucket === 'day' ? '일' : '시간'} 단위로 집계합니다.`,
      rows.map(r => ({time:/^\d{4}-\d\d-\d\d(?: \d\d:00)?$/.test(r.bucket) ? r.bucket : '—',
        requests:numeric(r.count), errors5xx:numeric(r.err_count), users:numeric(r.distinct_users)})));
  }
  const result = await svc.getOverview(window);
  if (result.tablesMissing) unavailable();
  return summary(`${range}의 저장된 접속 통계입니다. 오류는 HTTP 500 이상을 집계합니다.`, [{
    requests:numeric(result.totalRequests), errors5xx:numeric(result.errorRequests),
    users:numeric(result.distinctUsers), paths:numeric(result.distinctPaths),
  }]);
}

export async function sessions(ctx) {
  // getActiveSessions() also closes expired sessions. This read-only action uses
  // just its existing count query with the same TTL, never session rows or writes.
  const svc = service(ctx, 'AccessLogService');
  const ttl = svc._sessionTtlSec();
  const now = Date.now();
  const params = {username:null, ttl_sec:ttl, from_ts:new Date(now - ttl * 1000), to_ts:new Date(now)};
  const {rows} = await (ctx.services?.systemDb ?? db).execute(svc.accessSql.get('activeSessionsCount'), params);
  const active = numeric(rows?.[0]?.c);
  if (active == null) unavailable();
  return summary('현재 만료되지 않은 미종료 세션 수입니다. 한 사용자가 여러 세션을 가질 수 있습니다.', [{active}]);
}
