// Keep live samples distinct from historical DB counts. Samples and time windows
// are reported explicitly, including empty or truncated observations.
import db from '../../../src/database/db.js';
import appDb from '../../../src/database/appDb.js';
import { loopLagStats } from '../../../src/core/loopLag.js';
import { assertAdminOperation } from '../../../src/security/operations.js';
import { choice, codeName, numeric, period, service, spanText, summary, unavailable, wants5xx, calendar, exactStatus, sinceStart } from './studioObserveShared.mjs';
import { wantsEnglish } from './studioMonitorStatus.mjs';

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

export async function health(ctx) {
  assertAdminOperation('SystemInfoController','health');
  const {services}=ctx;
  const system = services?.systemDb ?? db, business = services?.businessDb ?? appDb;
  const [a, b] = await Promise.all([probe(system), probe(business)]);
  const adapter = choice(system.currentAdapter(), ['mariadb','mysql','oracle','sqlite','postgres','postgresql']);
  const en=wantsEnglish(ctx);
  const uptimeSec=Math.floor(process.uptime());
  const status=({connected,elapsedMs})=>connected?
    (en?'connected':'연결 정상')+' ('+elapsedMs+' ms)':(en?'connection failed':'연결 실패');
  const message=en?
    `The server is running. Uptime is ${spanText(uptimeSec,true)}. System database ${status(a)}. Application database ${status(b)}.`:
    `서버가 실행 중입니다. 가동 시간은 ${uptimeSec}초입니다. 시스템 DB ${status(a)}, 업무 DB ${status(b)}입니다.`;
  return summary(message, [
    {node:process.version, uptimeSec, loopP99Ms:numeric(loopLagStats()?.p99Ms),
      adapter, systemDb:a.connected, systemMs:a.elapsedMs, businessDb:b.connected, businessMs:b.elapsedMs},
  ]);
}

export async function performanceByApi(ctx) {
  assertAdminOperation('MetricsController','routes');
  const {text} = ctx;
  const en=wantsEnglish(ctx);
  const windowSec = period(text, 60, Number.MAX_SAFE_INTEGER);
  if(windowSec>86400||/오늘|어제|금일|\b(?:today|yesterday)\b/i.test(text))return summary(en?
    'API rankings cover a rolling window of up to 24 hours. Specify a duration such as the last hour.':
    'API 순위는 현재부터 최대 24시간 전까지 조회합니다. 최근 1시간처럼 기간을 지정합니다.',[]);
  const strict=wants5xx(text);
  if(exactStatus(text)||/p(?:50|90|95|99)|최저|fastest|오류율|error rate/i.test(text))return summary(en?
    'API rankings support average or peak response time, request counts, and 4xx or 5xx counts. Individual status codes and percentiles are unavailable per API.':
    'API별 순위에서는 평균·최대 응답 시간, 요청 수와 4xx·5xx 건수를 확인합니다. 개별 상태 코드와 백분위수는 API별로 집계하지 않습니다.',[]);
  const sortBy = strict?'status5xxCount':/4xx/i.test(text) ? 'failCount' : /오류|에러|실패|error|fail/i.test(text) ? 'errCount' :
    /최대|peak|maximum/i.test(text)?'maxMs':/느리|느린|지연|응답\s*시간|slow|latency/i.test(text) ? 'avgMs' : 'count';
  const {rows, coverage} = await service(ctx, 'MetricsService').getRouteStats({
    windowSec, limit:500, sortBy, includeSeries:false,
  });
  const order = strict?(en?'5xx responses':'5xx 응답'):(en?{errCount:'server errors',failCount:'4xx responses',avgMs:'average response time',maxMs:'peak response time',count:'requests'}:
    {errCount:'서버 오류',failCount:'4xx 응답',avgMs:'평균 응답 시간',maxMs:'최대 응답 시간',count:'요청'})[sortBy];
  const note = (coverage?.retainedSeconds < windowSec ?
    (en?' Only data collected since startup is available.':' 서버 기동 후 수집한 구간만 포함합니다.') : '')+(coverage?.resolutionSec===60?(en?' One-minute buckets include the current partial minute.':' 현재 진행 중인 분을 포함해 분 단위로 집계합니다.'):'');
  // The ring also tracks infra paths and unmatched URLs. Rank named handlers only.
  const data=rows.filter(r=>r.meta?.controller&&r.meta?.handler&&r.count>0&&
      (!['errCount','failCount','status5xxCount'].includes(sortBy)||r[sortBy]>0||strict&&/4xx/i.test(text)&&r.failCount>0)).slice(0,20).map(r=>({
      controller:codeName(r.meta?.controller), method:codeName(r.meta?.handler),
      requests:numeric(r.count), rejected4xx:numeric(r.failCount),
      ...(strict?{errors5xx:numeric(r.status5xxCount)}:{errors:numeric(r.errCount)}),
      avgMs:numeric(r.avgMs), maxMs:numeric(r.maxMs),
    }));
  const range=spanText(windowSec,en), top=data[0];
  if(!top)return summary((en?`No matching API calls in the last ${range}.`:`최근 ${range} 동안 조건에 맞는 API 호출 기록이 없습니다.`)+note,[]);
  const name=top.controller==='—'||top.method==='—'?(en?'Unidentified route':'이름 미확인 경로'):top.controller+'.'+top.method;
  const value=top[{status5xxCount:'errors5xx',errCount:'errors',failCount:'rejected4xx',avgMs:'avgMs',maxMs:'maxMs',count:'requests'}[sortBy]];
  const unit=/Ms$/.test(sortBy)?' ms':en?'':'건';
  return summary((en?
    `Last ${range}, ranked by ${order}. First is ${name} (${value}${unit}). Only tracked non-admin API handlers are included.`:
    `최근 ${range} 동안 ${order} 기준 1위는 ${name} (${value}${unit})입니다. 관리 API를 제외하고 기록된 핸들러만 집계합니다.`)+note,data);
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
  return summary(wantsEnglish(ctx)?(history?'Recent alert history includes resolved alerts.':`There are ${result.length} active alerts.`):history ? '최근 경보 이력입니다. 해제된 경보도 포함합니다.' : `현재 활성 경보가 ${result.length}건입니다.`,
    result.map(r => ({...rule(r), peak:numeric(r.peak_value), status:choice(r.status,['active','resolved'])})));
}

export async function thresholds(ctx) {
  const svc = service(ctx,'MetricsService');
  const result = await svc.listThresholds();
  if (svc._tablesMissing) unavailable();
  return summary(wantsEnglish(ctx)?'Monitoring thresholds and durations in seconds.':'모니터링 임계값과 초 단위 지속 시간입니다.',
    result.map(r => ({...rule(r), enabled:numeric(r.enabled) === 1 || r.enabled === true})));
}

export async function access(ctx) {
  const strict=wants5xx(ctx.text);
  const en=wantsEnglish(ctx);
  const code=exactStatus(ctx.text);
  const today = /오늘|금일|today/i.test(ctx.text);
  const yesterday = /어제|yesterday/i.test(ctx.text);
  const seconds = period(ctx.text, /클라이언트|요청|트래픽|clients?|requests?|traffic/i.test(ctx.text)?60:86400, Number.MAX_SAFE_INTEGER);
  if(!today&&!yesterday&&seconds>7*86400)return summary(en?
    'Select a period of up to 7 days to query stored access records.':
    '저장된 접속 기록은 최대 7일 이내의 기간을 지정해 조회합니다.',[]);
  const now=Date.now(), midnight=new Date(now).setHours(0,0,0,0);
  const toMs=yesterday?midnight:now;
  const fromMs=today?midnight:yesterday?new Date(midnight).setDate(new Date(midnight).getDate()-1):toMs-seconds*1000;
  const svc = service(ctx,'AccessLogService');
  const window = {fromMs, toMs};
  const range = today ? (en?'Today (server time)':'서버 시간 기준 오늘') :
    yesterday ? (en?'Yesterday (server time)':'서버 시간 기준 어제') : (en?'Last ':'최근 ')+spanText(seconds,en);
  if (/시간대별|시간별|일별|타임라인|timeline|hourly|daily/i.test(ctx.text)) {
    assertAdminOperation('AccessStatsController','timeline');
    if(code)return summary(en?'Individual status codes are not available in the timeline. Ask for a total instead.':'시간대별로는 개별 상태 코드를 집계하지 않습니다. 해당 기간의 합계를 조회합니다.',[]);
    const byHour=/시간대?별|hourly/i.test(ctx.text);
    if(byHour&&toMs-fromMs>86400_000)return summary(en?'Use up to 24 hours for hourly results, or request daily results.':'시간별 조회는 최대 24시간입니다. 더 긴 구간은 일별로 조회합니다.',[]);
    const bucket = /일별|daily/i.test(ctx.text) || !byHour&&toMs - fromMs > 86400_000 ? 'day' : 'hour';
    const {rows, tablesMissing} = await svc.getTimeline({...window, bucket});
    if (tablesMissing) unavailable();
    return summary(en?`${range}, stored access records by ${bucket}.`:
      `${range} 접속 기록입니다. ${bucket === 'day' ? '일' : '시간'} 단위로 집계합니다.`,
      rows.map(r => ({time:/^\d{4}-\d\d-\d\d(?: \d\d:00)?$/.test(r.bucket) ? r.bucket : '—',
        requests:numeric(r.count), rejected4xx:numeric(r.rejected_4xx),
        errors5xx:numeric(strict?r.status_5xx:r.err_count), users:numeric(r.distinct_users)})));
  }
  assertAdminOperation('AccessStatsController','overview');
  const {rows} = await (ctx.services?.systemDb ?? db).execute(svc.accessSql.get('studioAccessTotals'), {
    from_ts:new Date(fromMs),to_ts:new Date(toMs),status_code:code??-1,
  });
  const result=rows[0];
  const row={
    requests:numeric(result.requests), rejected4xx:numeric(result.rejected_4xx), errors5xx:numeric(strict?result.status_5xx:result.errors_5xx),
    users:numeric(result.named_users), paths:numeric(result.distinct_paths),
  };
  if(Object.values(row).some(value=>value==null))unavailable();
  if(code) {
    row.status=code;
    row.matches=numeric(result.matching_status);
    if(row.matches===null)unavailable();
  }
  const perSecond=row.requests/Math.max(1,(toMs-fromMs)/1000);
  const rate=perSecond>0&&perSecond<0.01?'<0.01':numeric(perSecond);
  const message=en?
    `${range}. The access log shows ${row.requests} request${row.requests===1?'':'s'} (${rate} per second on average). HTTP 4xx responses total ${row.rejected4xx}, and HTTP ${strict?'5xx responses':'errors of 500 or higher'} total ${row.errors5xx}. Routine console queries are excluded. Audited events such as sign-ins are included. Recent requests may take a moment to appear.`:
    `${range} 접속 기록에 요청 ${row.requests}건(초당 평균 ${rate}건), 4xx 응답 ${row.rejected4xx}건, HTTP ${strict?'5xx 응답':'500 이상 오류'} ${row.errors5xx}건이 있습니다. 일반 콘솔 조회는 제외하고 로그인 등 감사 대상은 포함합니다. 방금 보낸 요청은 저장까지 잠시 걸릴 수 있습니다.`;
  const visitors=/접속자|방문|사용자|몇\s*명|\b(?:users?|visitors?)\b/i.test(ctx.text);
  const users=visitors?(en?' Distinct user names in the log: '+row.users+'. Anonymous requests cannot identify people.':
    ' 기록에 남은 서로 다른 사용자 이름은 '+row.users+'개입니다. 익명 요청이 있어 실제 방문 인원은 확인할 수 없습니다.'):'';
  const perMin=/분당|per minute|\brpm\b/i.test(ctx.text)?(en?' Average requests per minute: ':' 분당 평균 요청 ')+numeric(perSecond*60)+(en?'.':'건입니다.'):'';
  const exact=code?(en?' HTTP '+code+' responses: '+row.matches+'.':' HTTP '+code+' 응답 집계는 '+row.matches+'건입니다.'):'';
  return summary(message+exact+perMin+users,[row]);
}

export async function sessions(ctx) {
  assertAdminOperation('AccessStatsController','activeSessions');
  if(calendar.test(ctx.text)||period(ctx.text,0,1)||sinceStart.test(ctx.text)||/과거|이전|history|historical/i.test(ctx.text))
    return summary(wantsEnglish(ctx)?'Only current open sessions can be counted. Historical concurrent sessions are unavailable.':
      '과거의 동시 접속 세션 수는 확인할 수 없습니다. 현재 열린 세션만 조회할 수 있습니다.',[]);
  // getActiveSessions() also closes expired sessions. This read-only action uses
  // the same TTL and aggregate counts, never session rows or writes.
  const svc = service(ctx, 'AccessLogService');
  const ttl = svc._sessionTtlSec();
  const now = Date.now();
  const params = {ttl_sec:ttl, from_ts:new Date(now - ttl * 1000), to_ts:new Date(now)};
  const {rows:[counts]} = await (ctx.services?.systemDb ?? db).execute(svc.accessSql.get('studioActiveSessions'), params);
  const active=numeric(counts.active_sessions), userAccounts=numeric(counts.user_accounts),
    adminAccounts=numeric(counts.admin_accounts), unclassified=numeric(counts.unclassified_sessions);
  if([active,userAccounts,adminAccounts,unclassified].some(value=>value==null))unavailable();
  const identifiedAccounts=userAccounts+adminAccounts;
  const en=wantsEnglish(ctx);
  const note=unclassified===0?'':en?
    ` The account type is unknown for ${unclassified} sessions. They are excluded from the account count.`:
    ` 계정 유형을 확인할 수 없는 세션 ${unclassified}개는 계정 수에서 제외했습니다.`;
  const message=en?
    `Identified active accounts · ${identifiedAccounts} (${userAccounts} regular, ${adminAccounts} admin). Open, unexpired sessions · ${active}. Multiple sessions for one account count once. The number of people currently using a screen is unknown.`:
    `현재 확인된 접속 계정은 ${identifiedAccounts}개(일반 ${userAccounts}개, 관리자 ${adminAccounts}개)입니다. 만료 전인 열린 세션은 ${active}개입니다. 같은 계정은 한 번만 셉니다. 실제로 화면을 보고 있는 인원은 확인할 수 없습니다.`;
  return summary(message+note,[{identifiedAccounts,userAccounts,adminAccounts,active,unclassified}]);
}
