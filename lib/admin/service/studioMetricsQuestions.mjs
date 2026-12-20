// Query the same snapshots and controller inventory as the console. Only
// aggregate values are returned. Never serialize the full status or metrics.
import metrics from '../../../src/core/metrics.js';
import {list as blocked} from '../../../src/core/blocklist.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {numeric,period,duration,summary,service} from './studioObserveShared.mjs';
import {dashboardStatus,wantsEnglish} from './studioMonitorStatus.mjs';

const inquiry=/알려|요약|상태|모니터링|현황|통계|점검|조회|목록|진단|보여|확인|얼마|어느|어때|어떻|어떤|몇|사용량|사용률|사용율|개수|갯수|수량|현재|지금|궁금|[?？]|\b(how|what|which|current|count|summari[sz]e|inspect|check|show|status|summary|stats|health|view|report|usage|many)\b/i;
const controller=/(?:컨|콘)트롤러|controllers?\b/i;
const quantity=/몇|수량|총\s*수|개수|갯수|얼마|(?:트롤러|트롤러의|트롤러들|트롤러들의)\s*수(?:[는가를야도?？.!\s]|$)|\b(many|number|count|total)\b/i;
const conflict=/파라미터|요청\s*(?:필드|속성|항목)|매개변수|컬럼|속성|테이블|필드|라우트|스크린|화면\s*디자이너|알림|세션|임계|경보|기준|설정|로그|추적|트레이스|제한|사용법|권장|어떻게\s*하|어제|지난달|지난주|지난\s*주|에이전트|프로젝트|테스트|경로|파일|컨트롤러별|콘트롤러별|API별|\b(fields?|parameters?|settings?|thresholds?|sessions?|alerts?|logs?|trace|test|limit|yesterday|files?)\b/i;
const resource=/메모리|메모리량|램\s*(?:사용|용량|여유)|힙\s*(?:메모리|사용|크기)|CPU|메트릭|\b(heap|rss|ram|memory|load|metrics?)\b/i;
const traffic=/HTTP(?!S)|(?:DB|데이터베이스|쿼리).{0,9}(?:질의|쿼리|처리량|건수|호출|평균|오류|초당|몇|지연|시간|속도|요청)|초당\s*(?:요청|처리|쿼리)|\b(rps|qps|p95|queries|database latency)\b/i;
const board=/대[시쉬]\s*보드|모니터링|가동\s*시간|언제.{0,6}(?:시작|기동)|감시기|생존\s*감시|워치독|재(?:시작|기동)\s*(?:횟수|기록|이력)|(?:메인|제어|서버)\s*포트|서버\s*(?:정보|프로세스)|\b(dashboard|monitoring|uptime|watchdog|pid|server info(?:rmation)?|restart count)\b/i;

// Strip only an adjective describing an existing state, never a command.
export function liveTopic(input,deny) {
  if(typeof input!=='string'||input.length>320||!inquiry.test(input)&&!quantity.test(input))return;
  const normal=input.replace(/(?:활성화|비활성화?|차단|(?:en|dis)able[d]?)\s*(?:되어\s*있는|된|돼\s*있는|해제된)/gi,'')
    .replace(/(?:비활성(?:화)?|활성화|재시작|재기동)(?=\s*(?:컨트롤러|콘트롤러|상태|횟수|이력|기록))/g,'')
    .replace(/\brestart(?= count\b)/ig,'');
  if(deny(normal)||conflict.test(input)||/재설정|리셋|올리|내리|켜\s*줘|꺼\s*줘|꺼버|해제해|비우|늘려|줄여|중단|\b(?:increase|reduce|reset|turn|pause|remove|start)\b/i.test(normal))return;
  const count=controller.test(input)&&quantity.test(input)&&!/요청|호출|에러|오류|응답/.test(input);
  if(count)return resource.test(input)?'dashboard':'controllerCount';
  if(controller.test(input)||/API\s*(?:호출|응답|성능)|\b(api|route) (performance|latency|stats|errors)/i.test(input))return;
  if(resource.test(input)||traffic.test(input))return 'metrics';
  if(board.test(input))return 'dashboard';
}

export function controllerCount(ctx) {
  assertAdminOperation('ControllerMetaController','listPaged');
  assertAdminOperation('BlocklistController','list');
  const inventory=service(ctx,'ControllerMetaService').statusInventory();
  const off=new Set((ctx.services?.blocklist??blocked)().controllers.map(row=>row.name));
  const only=/내\s*것|직접\s*만든|작업\s*폴더|작업\s*공간|workspace|my controllers/i.test(ctx.text);
  const numbers=(label,set)=>{
    const on=set.filter(row=>!off.has(row.name));
    const loaded=on.filter(row=>row.registered).length;
    return {범위:label,전체:set.length,활성:on.length,차단:set.length-on.length,활성중등록:loaded,활성중미등록:on.length-loaded};
  };
  const mine=inventory.filter(row=>row.origin==='workspace');
  const rows=[numbers('작업 폴더',mine)];
  if(!only)rows.unshift(numbers('전체',inventory));
  const n=rows[0];
  if(wantsEnglish(ctx)){
    const scope=only?'The workspace contains':'Including samples, the server lists';
    const be=n=>n===1?'is':'are';
    const message=`${scope} ${n.전체} application controller${n.전체===1?'':'s'}. ${n.활성} ${be(n.활성)} enabled and ${n.차단} ${be(n.차단)} blocked. The server has registered ${n.활성중등록} of the enabled controllers, leaving ${n.활성중미등록} unregistered. Admin APIs are excluded.`;
    return summary(message,rows.map(row=>({Scope:row.범위==='전체'?'All':'Workspace',Total:row.전체,Enabled:row.활성,
      Blocked:row.차단,'Enabled and registered':row.활성중등록,'Enabled but unregistered':row.활성중미등록})));
  }
  return summary(`${only?'작업 폴더':'예제를 포함한 전체'} 업무 컨트롤러 ${n.전체}개 중 활성(사용) ${n.활성}개, 차단 ${n.차단}개입니다. 활성 중 서버에 등록된 것은 ${n.활성중등록}개, 미등록은 ${n.활성중미등록}개입니다. 관리용 API는 제외합니다.`,rows);
}

const show=(v,suffix='',en=false)=>v==null?(en?'Unknown':'미확인'):String(v)+suffix;
const spanText=(seconds,en)=>{
  if(!en)return duration(seconds);
  const minutes=seconds>0&&seconds%60===0;
  const amount=minutes?seconds/60:seconds;
  return amount+' '+(minutes?'minute':'second')+(amount===1?'':'s');
};
function summarize(ctx) {
  assertAdminOperation('MetricsController','current');
  const source=ctx.services?.metrics??metrics;
  const text=ctx.text;
  const en=wantsEnglish(ctx);
  const mb=v=>show(v,' MiB',en);
  const pct=v=>show(v,'%',en);
  const fmt=v=>show(v,'',en);
  const wanted=period(text,5,Number.MAX_SAFE_INTEGER);
  const cumulative=/누적|기동\s*이후|시작\s*이후|since (?:start|boot)|cumulative/i.test(text);
  const snap=source.getSnapshot(5);
  const os=snap.os;
  const time=numeric(snap.ts);
  const observed=time>0&&time<8640000000000000?new Date(time).toISOString():null;
  const osReady=numeric(os?.memTotalMb)>0;
  const value=k=>osReady?numeric(os[k]):null;
  const ram={cpuPct:value('cpuPct'),memoryPct:value('memPct'),usedMiB:value('memUsedMb'),totalMiB:value('memTotalMb'),
    freeMiB:value('memFreeMb'),rssMiB:value('procRssMb'),heapUsedMiB:value('procHeapMb')};
  const memory=en?(osReady?
    `The host is using ${mb(ram.usedMiB)} of ${mb(ram.totalMiB)} (${pct(ram.memoryPct)}), with ${mb(ram.freeMiB)} free. Server RSS is ${mb(ram.rssMiB)} and the JS heap uses ${mb(ram.heapUsedMiB)}. CPU usage is ${pct(ram.cpuPct)}.`:
    'No OS sample was recorded in the last 5 seconds. CPU and memory usage are unavailable.'):osReady?`PC 메모리 ${mb(ram.usedMiB)} / ${mb(ram.totalMiB)} (${pct(ram.memoryPct)}), 여유 ${mb(ram.freeMiB)}입니다. 서버 프로세스의 RSS는 ${mb(ram.rssMiB)}, 사용 중인 JS 힙은 ${mb(ram.heapUsedMiB)}입니다. CPU 사용률은 ${pct(ram.cpuPct)}입니다.`:
    '최근 5초에 OS 표본이 없어 메모리와 CPU 사용량을 확인하지 못했습니다.';
  if(cumulative){
    const t=snap.totals||{};
    const row={http:numeric(t.httpCount),http4xx:numeric(t.httpFailCount),httpErrors:numeric(t.httpErrCount),queries:numeric(t.dbCount),dbErrors:numeric(t.dbErrCount)};
    const message=en?
      `Since this process started, HTTP requests totaled ${fmt(row.http)} (4xx responses ${fmt(row.http4xx)}, server errors ${fmt(row.httpErrors)}). Database queries totaled ${fmt(row.queries)} (errors ${fmt(row.dbErrors)}).`:
      `이 서버 프로세스 기동 이후 누적 HTTP ${show(row.http,'건')}, 4xx ${show(row.http4xx,'건')}, 서버 오류 ${show(row.httpErrors,'건')}, DB 쿼리 ${show(row.queries,'건')}, DB 오류 ${show(row.dbErrors,'건')}입니다.`;
    return {message,row:{...row,observed},memory,ram};
  }
  if(wanted>600||/오늘|금일|하루|일주일|금주|today|this week/i.test(text)){
    return {message:en?'Live metrics cover the last 10 minutes. For longer periods, check access statistics or monitoring history.':'실시간 통계는 최근 10분까지 조회합니다. 더 긴 구간은 접속 통계 또는 모니터링 이력에서 확인합니다.',row:null,memory,ram};
  }
  const current=wanted===5?snap:source.getSnapshot(wanted);
  const {http,db}=current;
  const row={http:numeric(http.count),http4xx:numeric(http.failCount),httpErrors:numeric(http.errCount),rps:numeric(http.rps),httpP95Ms:numeric(http.p95Ms),
    queries:numeric(db.count),dbErrors:numeric(db.errCount),qps:numeric(db.qps),dbP95Ms:numeric(db.p95Ms)};
  const isResource=resource.test(text);
  const u=numeric(snap.systemInfo?.uptimeSec);
  const span=spanText(current.windowSec,en);
  const note=u!=null&&u<current.windowSec?(en?' The server started '+spanText(u,true)+' ago, so the sample covers only that period.':' 기동 후 '+u+'초 동안 수집한 값만 포함합니다.'):'';
  const request=en?
    `In the last ${span}, HTTP requests totaled ${fmt(row.http)} (4xx responses ${fmt(row.http4xx)}, server errors ${fmt(row.httpErrors)}). Database queries totaled ${fmt(row.queries)} (errors ${fmt(row.dbErrors)}).${note}`:
    `최근 ${span} HTTP 요청 ${show(row.http,'건')} (4xx ${show(row.http4xx,'건')}, 서버 오류 ${show(row.httpErrors,'건')}), DB 쿼리 ${show(row.queries,'건')} (오류 ${show(row.dbErrors,'건')})입니다.${note}`;
  const rate=en?(note?` Rates use the full ${span}.`:` HTTP requests per second averaged ${fmt(row.rps)} and database queries per second averaged ${fmt(row.qps)}.`):note?` 초당 수치는 선택한 ${span} 전체를 기준으로 계산합니다.`:` HTTP 초당 ${show(row.rps,'건')}, DB 초당 ${show(row.qps,'건')}입니다.`;
  const timing=(label,v,n)=>n<=0?'':en?
    ` ${label} response time averaged ${show(numeric(v.avgMs),' ms',true)}, peaked at ${show(numeric(v.maxMs),' ms',true)} and reached ${show(numeric(v.p95Ms),' ms',true)} at P95.`:
    ` ${label} 응답 평균 ${show(numeric(v.avgMs),'ms')}, 최대 ${show(numeric(v.maxMs),'ms')}, P95 ${show(numeric(v.p95Ms),'ms')}입니다.`;
  const latency=/p95|응답|속도|지연|지체|걸려|걸리|평균|latency|response time/i.test(text)?
    timing('HTTP',http,row.http)+timing('DB',db,row.queries):'';
  const message=(isResource?memory+(wanted!==5?(en?' CPU and memory use the latest sample from the last 5 seconds.':' CPU와 메모리는 최근 5초의 최신 표본입니다.') : ''):'')+
    (!isResource||traffic.test(text)||/모니터링|메트릭|metrics/i.test(text)?(isResource?' ':'')+request+rate+latency:'');
  return {message,memory,ram,request,row:{...ram,...row,windowSec:current.windowSec,observed}};
}

export function currentMetrics(ctx){
  const {message,row}=summarize(ctx);
  if(!row)return summary(message,[]);
  const en=wantsEnglish(ctx);
  const values=[];
  function group(category,fields){
    for(const [key,ko,english,unit=''] of fields){
      if(!Object.hasOwn(row,key))continue;
      if(en)values.push({Group:category,Item:english,Value:show(row[key],unit==='건'?'':unit,true)});
      else values.push({구분:category,항목:ko,값:show(row[key],unit)});
    }
  }
  const primary=resource.test(ctx.text);
  const ram=()=>group(en?'Latest sample in the last 5 seconds':'최근 5초의 최신 표본',[
    ['memoryPct','PC 메모리 사용률','Host memory usage','%'],['usedMiB','사용 중','Used',' MiB'],
    ['totalMiB','전체','Total',' MiB'],['freeMiB','여유','Free',' MiB'],
    ['rssMiB','서버 프로세스 RSS','Server process RSS',' MiB'],['heapUsedMiB','JS 힙 사용량','JS heap used',' MiB'],
    ['cpuPct','CPU 사용률','CPU usage','%']]);
  if(primary)ram();
  const range=row.windowSec?(en?'Last ':'최근 ')+spanText(row.windowSec,en):(en?'Since startup':'기동 이후');
  if(!primary||!row.windowSec||traffic.test(ctx.text)||/모니터링|메트릭|metrics/i.test(ctx.text)){
    group('HTTP · '+range,[['http','요청','Requests','건'],['http4xx','4xx','4xx','건'],['httpErrors','서버 오류','Server errors','건'],['rps','초당 요청','Requests per second','건'],
      ...(row.http?[['httpP95Ms','P95','P95',' ms']]:[])]);
    group('DB · '+range,[['queries','쿼리','Queries','건'],['dbErrors','오류','Errors','건'],['qps','초당 쿼리','Queries per second','건'],
      ...(row.queries?[['dbP95Ms','P95','P95',' ms']]:[])]);
  }
  if(!primary&&!traffic.test(ctx.text))ram();
  group(en?'Time':'기준',[['observed','조회 시각 (UTC)','Observed (UTC)']]);
  return summary(message,values);
}

export async function dashboard(ctx,health){
  const info=await dashboardStatus(ctx);
  const rows=[...info.rows],messages=[info.message];
  const en=wantsEnglish(ctx);
  const append=(label,value)=>rows.push(en?{Item:label,Value:value}:{항목:label,값:value});
  const include=(label,fn)=>{
    try{const answer=fn();append(label,answer);return answer;}
    catch{ctx.signal?.throwIfAborted();append(label,en?'Unavailable':'조회 불가');}
  };
  const detail=include(en?'Monitoring':'모니터링',()=>summarize(ctx).memory);
  const count=include(en?'Controllers':'컨트롤러',()=>controllerCount(ctx).message);
  if(resource.test(ctx.text)&&detail)messages.push(detail);
  if(controller.test(ctx.text)&&count)messages.push(count);
  assertAdminOperation('SystemInfoController','health');
  const [status]=(await health(ctx)).rows;
  const state=ok=>en?(ok?'Connected':'Connection failed'):(ok?'연결 정상':'연결 실패');
  append(en?'System database':'시스템 DB',state(status.systemDb));
  append(en?'Application database':'업무 DB',state(status.businessDb));
  return summary(messages.join(' '),rows);
}
