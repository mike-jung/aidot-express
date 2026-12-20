import path from 'node:path';
import config from '../../../src/config/index.js';
import db from '../../../src/database/db.js';
import traces from '../../../src/core/traceStore.js';
import writer from '../../../src/core/traceWriter.js';
import sql from '../../../src/core/sqlLoader.js';
import {listAvailableControllers,registeredInputDefinition} from '../../../src/core/controllerLoader.js';
import {analyzeInputs} from './inputContract.js';
import {routePath} from './routeParameters.js';
import {choice,codeName,numeric,service,summary,duration,period,unavailable} from './studioObserveShared.mjs';
import {read,timestamp} from './studioOperationalCommon.mjs';
import {fail} from './studioCrudSchema.mjs';

const jobPattern=/^(?:(?:백그라운드\s*|예약\s*)?작업\s+([A-Za-z0-9_.-]{1,100})(?:의)?\s+(?:실행\s*)?(?:이력|기록)(?:을|를)?\s*(?:보여|조회해|알려|확인해)\s*(?:줘|주세요)?|(?:show|list) (?:the )?(?:run )?history (?:of|for) job ([A-Za-z0-9_.-]{1,100})|(?:show|list) job ([A-Za-z0-9_.-]{1,100}) (?:run )?history)$/i;
async function jobHistory(ctx,m) {
  const id=m[1]||m[2]||m[3];
  if(!/^[\w-](?:[\w.-]*[\w-])?$/.test(id)||id.includes('..'))fail('목록에 있는 작업 이름을 지정합니다.');
  const result=await service(ctx,'BackgroundJobService').history(id,20);
  const rows=result.items.filter(r=>r.jobId===id).slice(0,20).map(r=>({
    startedUtc:timestamp(r.startedAt),finishedUtc:timestamp(r.finishedAt),durationMs:numeric(r.durationMs),
    state:choice(r.status,['RUNNING','SUCCESS','FAILED','CANCELLED','INTERRUPTED','EMPTY']),
    trigger:choice(r.trigger,['scheduled','manual','startup']),kind:choice(r.kind,['scheduled','worker','process'])
  }));
  return summary((result.source==='db'?'DB':'메모리')+'에서 이 작업의 최근 실행 이력을 최대 20건 조회했습니다.'+
    (!rows.length?' 기록이 없으면 작업 목록에서 이름을 확인합니다.':''),rows);
}

const request=/^(?:요청\s*(?:번호|ID)\s*[:#]?\s*([a-z0-9_-]{4,64})(?:의)?\s*(?:처리\s*단계|추적\s*(?:상세|결과)|트레이스)(?:을|를)?\s*(?:보여|알려|조회해|확인해)\s*(?:줘|주세요)?|(?:show|inspect) (?:the )?(?:trace|steps) for request (?:id )?([a-z0-9_-]{4,64}))$/i;
async function requestSteps(ctx,m) {
  const id=m[1]||m[2];
  let row=(ctx.services?.traceStore??traces).findInMemory(id);
  let source='메모리';
  if(!row){
    const database=ctx.services?.systemDb??db,queries=sql.getFile('admin_trace');
    const {rows}=await database.execute(queries.get('findTrace'),{request_id:id});
    if(!rows.length||rows[0].request_id!==id)return summary('해당 요청 번호의 기록이 없습니다.',[]);
    source='DB';
    ctx.signal?.throwIfAborted();
    const {rows:steps}=await database.execute(queries.get('findSteps'),{request_id:id});
    row={...rows[0],steps};
  }
  // Names and detail fields may contain SQL text, arguments or user identifiers.
  const method=choice(row.method,['GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD','TASK']);
  return summary(source+'에서 확인한 '+method+' 요청입니다. 상태 '+(numeric(row.status)??'—')+
    ', 전체 처리 시간 '+(numeric(row.durationMs??row.duration_ms)??'—')+'ms입니다.'+
    (row.truncated?' 수집 시 일부 단계가 생략됐습니다.':''),
    row.steps.slice(0,40).map((r,index)=>({
      step:index+1,kind:choice(r.kind,['controller','service','sql','auth','http','note','error']),
      offsetMs:numeric(r.at??r.at_ms),elapsedMs:numeric(r.ms),
      outcome:r.ok===true||r.ok===1?'OK':r.ok===false||r.ok===0?'FAIL':'—',
      rowCount:numeric(r.rows??r.rows_count)
    })));
}

const logOptions={topic:'logs',available:()=>!Array.isArray(config.logView?.roles)||!config.logView.roles.length||config.logView.roles.includes('admin')};
const logs=/^(?:요청\s*(?:번호|ID)\s*[:#]?\s*([a-z0-9_-]{4,64})(?:의)?\s*(?:관련\s*)?로그(?:를)?\s*(?:요약해|보여|알려|조회해|확인해)\s*(?:줘|주세요)?|(?:show|inspect|summarize) (?:the )?logs for request (?:id )?([a-z0-9_-]{4,64}))$/i;
async function requestLogs(ctx,m) {
  const requestId=m[1]||m[2];
  const result=await service(ctx,'LogsService').query({
    requestId,files:5,limit:40,maxBytes:Math.min(config.logView?.queryMaxBytes||Infinity,4*1024*1024)
  });
  const rows=result.rows.filter(r=>r.requestId===requestId).map(r=>({
    timeUtc:timestamp(r.at),kind:choice(r.kind,['general','error','http','sql','system','admin','app','db','access','server','internal']),
    level:choice(r.level,['ERROR','WARN','INFO','DEBUG','VERBOSE','TRACE','FATAL']),durationMs:numeric(r.ms)
  }));
  return summary('지정한 요청 번호에 해당하는 최근 로그의 시각, 종류, 등급과 소요 시간입니다. 최근 파일 5개 중 최대 40건을 표시합니다.'+
    (result.partial||result.total>result.rows.length?' 검색 범위가 일부로 제한되었습니다.':''),rows);
}

const status=/^(?:요청\s*추적\s*(?:저장|수집)\s*상태(?:를)?\s*(?:보여|확인해|알려)\s*(?:줘|주세요)?|(?:show|check) trace (?:collection|writer) status)$/i;
function traceStatus({services}) {
  const t=(services?.traceWriter??writer).status();
  const store=services?.traceStore??traces;
  const capacity=store.ringCapacity();
  return summary('메모리 추적 기록과 DB 저장 대기 상황입니다. 누적 유실 건수와 저장 기준을 함께 확인합니다.',[{
    enabled:config.trace?.enabled!==false,capacity:numeric(capacity),retained:numeric(store.recentFromMemory(capacity).length),
    queued:numeric(t.queue),dropped:numeric(t.droppedTotal),slowMs:numeric(config.trace?.slowMs??500),
    retentionDays:numeric(config.trace?.retentionDays??0),maxRecords:numeric(config.trace?.maxRecords??0)
  }]);
}

const parameters=/^(?:(?:show|list|inspect) (?:the )?(?:request )?(?:inputs|parameters|fields) for )?(GET|POST|PUT|DELETE|PATCH)\s+(\/api\/(?:[a-z_][\w.-]*\/)*:?[a-z_][\w.-]*(?:\/:?[a-z_][\w.-]*)*\/?)(?:\s*(?:의\s*)?(?:요청\s*)?(?:파라미터|매개변수|입력(?:값|항목|필드))(?:를|을)?\s*(?:보여|알려|확인해|조회해)\s*(?:줘|주세요)?)?$/i;
function isParameterQuery(text) {
  return parameters.test(text)&&(/^(?:show|list|inspect) /i.test(text)||/파라미터|매개변수|입력/.test(text));
}
async function routeInputs(ctx,m) {
  if(!isParameterQuery(m[0]))fail('업무 API 요청 방식과 경로를 지정합니다.');
  const method=m[1].toUpperCase(),fullPath=routePath(m[2]);
  const unavailableRoute=()=>fail('등록된 업무 API 목록에서 요청 방식과 주소 형식을 확인합니다.',404);
  if(/^\/api\/admin(?:\/|$)/i.test(fullPath)||fullPath.includes('..'))unavailableRoute();
  const all=await (ctx.services?.listAvailableControllers??listAvailableControllers)();
  const matches=[];
  for(const controller of all){
    if(!controller.file||/(?:^|[\\/])lib[\\/]admin[\\/]/i.test(controller.file)||/^\/api\/admin(?:\/|$)/i.test(controller.basePath))continue;
    for(const route of controller.routes) {
      const joined=routePath((controller.basePath+'/'+(route.path||'')).replace(/\/+/g,'/'));
      if(!route.sse&&route.method.toUpperCase()===method&&joined===fullPath)matches.push({controller,route});
    }
  }
  if(matches.length!==1)unavailableRoute();
  const {controller,route}=matches[0];
  const {file}=controller;
  let flow;
  try{flow=await service(ctx,'ControllerMetaService').analyzeFlow(path.parse(file).name,file);}
  catch(e){if(e.status!==404&&e.code!=='ENOENT')throw e;}
  ctx.signal?.throwIfAborted();
  const result=await analyzeInputs({flow,route,fullPath,sqlMetaService:service(ctx,'SqlMetaService'),
    ...registeredInputDefinition(file,route)});
  const pathNames=new Set([...fullPath.matchAll(/\/:([a-z_]\w*)/ig)].map(q=>q[1]));
  const rows=[...pathNames].map(field=>({field:codeName(field),location:'path',type:'—',required:'필수'}));
  for(const f of result.parameters) {
    if(pathNames.has(f.name))continue;
    rows.push({field:codeName(f.name),location:choice(f.in,['path','body','query','header','cookie','formData']),
      type:choice(f.type,['string','integer','number','boolean','array','object','file']),
      required:f.unknown?'미확인':f.required?'필수':'선택'});
  }
  return summary('등록된 요청 정의를 분석했습니다. 경로 변수는 필수이며 별도 예시 값은 표시하지 않습니다. 실제 요청은 전송하지 않았습니다.',rows);
}

const controller=/^(?:최근\s*\d+\s*(?:분|시간|일)\s*)?(?:업무\s*)?컨트롤러별\s*(?:접속|요청|호출)\s*(?:통계|건수)(?:를|을)?\s*(?:조회해|보여|알려|확인해)\s*(?:줘|주세요)?$|^(?:show|list) (?:traffic|requests) by controller(?: (?:for|in) the last \d+ (?:minutes?|hours?|days?))?$/i;
const login=/^(?:최근\s*\d+\s*(?:분|시간|일)\s*)?(?:로그인|세션)\s*(?:통계|성공과 실패|활동 통계)(?:를|을)?\s*(?:조회해|보여|알려|확인해)\s*(?:줘|주세요)?$|^(?:show|list) (?:login|session) statistics(?: (?:for|in) the last \d+ (?:minutes?|hours?|days?))?$/i;
async function access(ctx,byController) {
  const secs=period(ctx.text,3600,604800),toMs=Date.now();
  const opts={fromMs:toMs-secs*1000,toMs,limit:byController?40:1000,offset:0};
  const svc=service(ctx,'AccessLogService');
  const result=await (byController?svc.getSummaryByController({...opts,excludeAdmin:true}):svc.getLoginStats(opts));
  if(result.tablesMissing||result.error)unavailable();
  if(byController)return summary('최근 '+duration(secs)+' 업무 컨트롤러별 요청 집계입니다. 최대 40건을 표시합니다.',
    result.rows.map(r=>({controller:codeName(r.controller),requests:numeric(r.count),users:numeric(r.distinct_users),
      failures4xx:numeric(r.fail_count),errors5xx:numeric(r.err_count),avgMs:numeric(r.avg_ms),maxMs:numeric(r.max_ms)})));
  const sum=(rows,key)=>rows.reduce((total,r)=>total+(numeric(r[key])??0),0);
  return summary('최근 '+duration(secs)+'의 로그인과 세션 시작 건수입니다. 계정 이름은 표시하지 않습니다.'+
    (result.loginByUser.length>=opts.limit||result.sessionByUser.length>=opts.limit?' 항목별 상위 1,000개 계정만 포함합니다.':''),[{
      success:sum(result.loginByUser,'login_count'),failed:sum(result.loginByUser,'failed_count'),
      logout:sum(result.loginByUser,'logout_count'),sessions:sum(result.sessionByUser,'session_count')
    }]);
}

const fields=read('parameters','업무 API 입력 항목','POST /api/product 요청 파라미터를 보여 줘','Show parameters for POST /api/product',
  parameters,['RouteCatalogController','parameters'],routeInputs);
export const diagnostics=[
  read('jobHistory','작업별 실행 기록','작업 cleanup의 실행 이력을 보여 줘','Show history for job cleanup',
    jobPattern,['BackgroundJobController','history'],jobHistory),
  read('requestTrace','요청 번호별 처리 단계','요청 번호 12ab34cd의 처리 단계를 보여 줘','Show steps for request 12ab34cd',
    request,['TraceController','detail'],requestSteps),
  read('requestLogs','요청 번호별 로그','요청 번호 12ab34cd의 로그를 요약해 줘','Show logs for request 12ab34cd',
    logs,['LogsController','query'],requestLogs,logOptions),
  read('traceStatus','추적 기록 저장 상태','요청 추적 저장 상태를 확인해 줘','Show trace writer status',
    status,['TraceController','status'],traceStatus),
  Object.freeze({...fields,match:text=>isParameterQuery(text.trim().replace(/[.!?。？]+$/,''))}),
  read('controllerTraffic','컨트롤러별 요청 통계','최근 1시간 컨트롤러별 접속 통계를 보여 줘','Show traffic by controller in the last 1 hour',
    controller,['AccessStatsController','byController'],ctx=>access(ctx,true)),
  read('loginActivity','로그인과 세션 집계','최근 1시간 로그인 통계를 알려 줘','Show login statistics in the last 1 hour',
    login,['AccessStatsController','loginStats'],ctx=>access(ctx,false))
];
