// Query the same snapshots and controller inventory as the console. Only
// aggregate values are returned. Never serialize the full status or metrics.
import metrics from '../../../src/core/metrics.js';
import {list as blocked} from '../../../src/core/blocklist.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {numeric,period,spanText,summary,service,wants5xx,sinceStart,calendar,exactStatus} from './studioObserveShared.mjs';
import {dashboardStatus,wantsEnglish} from './studioMonitorStatus.mjs';

const inquiry=/알려|요약|상태|모니터링|현황|통계|점검|조회|목록|진단|보여|확인|얼마|어느|어때|어떻|어떤|몇|사용량|사용률|사용율|개수|갯수|수량|현재|지금|궁금|[?？]|\b(how|what|which|current|count|summari[sz]e|inspect|check|show|status|summary|stats|health|view|report|usage|many)\b/i;
const controller=/(?:컨|콘)트롤러|controllers?\b/i;
const quantity=/몇|수량|총\s*수|개수|갯수|얼마|트롤러(?:들)?(?:의)?\s*수(?:[는가를야도와랑?？.!\s]|$)|\b(many|number|count|total)\b/i;
const conflict=/파라미터|요청\s*(?:필드|속성|항목)|매개변수|컬럼|속성|테이블|필드|라우트|스크린|화면\s*디자이너|알림|세션|임계|경보|기준|설정|로그|추적|트레이스|제한|사용법|권장|어떻게\s*하|어제|지난달|지난주|지난\s*주|에이전트|프로젝트|테스트|경로|파일|컨트롤러별|콘트롤러별|API별|\b(fields?|parameters?|settings?|thresholds?|sessions?|alerts?|logs?|trace|test|limit|yesterday|files?)\b/i;
const resource=/메모리|램(?=\s|은|이|의|사용|용량|여유|얼마)|힙\s*(?:메모리|사용|크기)|CPU|메트릭|부하|서버.{0,14}(?:바빠|바쁜|바쁘|버거)|\b(heap|rss|ram|memory|load|workload|busy|overloaded|metrics?)\b/i;
const load=/부하|바빠|바쁜|바쁘|버거|\b(load|workload|busy|overloaded)\b/i;
const traffic=/HTTP(?!S)|(?:DB|데이터베이스|쿼리).{0,9}(?:질의|쿼리|처리량|건수|호출|평균|오류|초당|몇|지연|시간|속도|요청)|초당\s*(?:요청|처리|쿼리)|응답\s*(?:시간|속도|지연)|\b(rps|rpm|qps|p(?:50|90|95|99)|queries|(?:server|database|average) latency|response time)\b/i;
const incoming=/요청|트래픽|처리량|API[를가에]?\s*호출|호출\s*(?:수|량|건)|\b(?:requests?|traffic|throughput|api calls?)\b/i;
const volume=/몇\s*(?:건|번)|얼마|어느\s*정도|건수|횟수|통계|추이|현황|들어[왔오와온]|받았|처리했|요청(?:의)?\s*(?:량|수|건)|트래픽|초당|분당|누적|보낸|분포|추세|\b(?:how many|how much|count|volume|total|stats|statistics|traffic|received|throughput|per second|per minute|distribution|timeline|hourly|daily)\b/i;
const client=/클라이언트|사용자(?:가|로부터|에게서)|고객(?:이|으로부터)|\b(?:clients?|customers?|users?|incoming)\b/i;
const errors=/(?:[45]xx|[45]00\s*(?:번\s*)?대|서버\s*(?:오류|에러)|(?:요청|응답).{0,8}(?:실패|오류|에러)|\b(?:server errors?|failed requests?)\b)/i;
const historical=/오늘|금일|어제|하루|일주일|시간대?별|일별|타임라인|추이|\b(?:today|yesterday|timeline|daily|hourly)\b/i;
const sessions=/(?:동시|지금|현재).{0,12}몇\s*명.{0,5}(?:접속|로그인|사용)|몇\s*명.{0,5}(?:접속|로그인|사용)(?:하고|해|해있|하는|하니|해요|하나요)|(?:현재|지금|동시|활성).{0,8}(?:접속자|(?:접속|로그인)\s*(?:중|한|해\s*있)|사용\s*중인\s*(?:계정|사용자)|사용자\s*수|세션)|몇\s*명.{0,5}(?:사용|접속|로그인)\s*(?:중|해\s*있)|(?:접속자|활성\s*세션)\s*(?:가|는|의|수|몇)|\b(?:active|online|current|logged.in|connected)\s+(?:users?|accounts?|sessions?)\b|\b(?:users?|accounts?)\s+(?:are\s+)?(?:currently\s+)?(?:active|online|logged.in|connected)\b/i;
const visitors=/접속자|방문자|몇\s*명.{0,10}방문|방문.{0,10}몇\s*명|\b(?:visitors?|distinct users?|unique users?)\b/i;
const rankAlso=/호출량.{0,12}API|(?:API|경로|엔드포인트).{0,15}(?:[45]xx|호출량|가장\s*많|제일\s*많)|\b(?:apis?|endpoints?|routes?)\b.{0,28}\b(?:[45]xx|slowest|busiest|fastest|most traffic)\b|\b(?:each|per) (?:api|route|endpoint)\b/i;
const httpStatus=/(?:\bHTTP\s*|상태\s*코드\s*|\bstatus(?: code)?\s*)[45]\d\d\b|[45]\d\d\s*(?:응답|에러|오류|responses?|errors?)/i;
const asksErrors=/(?:오류|에러)\s*(?:건수|수|율|몇|가\s*몇)|\bhow many errors\b/i;
const activeAccounts=/\b(?:people|users?|accounts?)\b.{0,22}\b(?:signed in|online|logged in|connected)\b|(?:현재|지금).{0,11}로그인.{0,8}(?:사람|계정|명)/i;
const cumulativeRequest=text=>sinceStart.test(text)&&!period(text,0,1)&&!calendar.test(text);
const asksDb=text=>/DB|데이터베이스|쿼리|\b(?:database|queries)\b/i.test(text);
const asksClientTraffic=text=>client.test(text)&&incoming.test(text)&&volume.test(text)&&!cumulativeRequest(text);
const rank=/(?:느린|느리|지연|응답\s*시간|오류|에러|실패|많이\s*(?:호출|요청|사용)|잦은|성능).{0,12}API|(?:API|경로|라우트)(?:별|.{0,16}(?:느린|느리|지연|응답\s*시간|성능|순위|오류|에러|많이\s*(?:호출|요청|사용)))|\b(?:slow(?:est)?|busiest|failing|most (?:used|called|requested)) (?:apis?|endpoints?|routes?)\b|\b(?:endpoint|api|route)s? .{0,20}(?:performance|latency|stats|errors|most (?:requests|calls)|(?:called|requested) most)\b/i;
const check=/(?:서버|시스템|DB|데이터베이스).{0,12}(?:상태|점검|진단|정상|연결|잘\s*돌아|어때|살아|잘\s*작동|문제\s*(?:없|있))|헬스\s*체크|(?:서버|서비스|시스템|DB|데이터베이스).{0,12}(?:붙어|살아|떠\s*있|연결돼|동작\s*중|가동\s*중)|\b(?:server|databases?|db|system)\b.{0,16}\b(?:reachable|online|available|working|responding)\b|\b(?:database|db|server|system).{0,15}\b(?:status|health|healthy|running|up|connectivity|connected|connection|doing)\b|\bhealth check\b|\bhow is (?:the )?server\b/i;
const board=/대[시쉬]\s*보드|모니터링|가동\s*시간|언제.{0,6}(?:시작|기동)|감시기|생존\s*감시|워치독|서버.{0,8}(?:켠\s*지|언제부터|시작한\s*지|가동된\s*지)|how long.{0,20}server.{0,12}running|재(?:시작|기동)\s*(?:횟수|기록|이력)|(?:메인|제어|서버)\s*포트|서버\s*(?:정보|프로세스)|\b(dashboard|monitoring|uptime|watchdog|pid|server info(?:rmation)?|restart count)\b/i;

// Strip only an adjective describing an existing state, never a command.
export function liveTopic(input,deny) {
  if(typeof input!=='string'||input.length>320||!inquiry.test(input)&&!quantity.test(input)&&!volume.test(input)&&!/(?:부하|정상|잘\s*돌아|살아|바빠|들어와|정도|트래픽|응답\s*시간|usage|load|4xx|5xx|초당|분당|\brpm\b)/i.test(input))return;
  const normal=input.replace(/(?:활성화|비활성화?|차단|(?:en|dis)able[d]?)\s*(?:되어\s*있는|된|돼\s*있는|해제된)/gi,'')
    .replace(/(?:비활성(?:화)?|활성화|재시작|재기동)(?=\s*(?:컨트롤러|콘트롤러|상태|횟수|이력|기록))/g,'')
    .replace(/\brestart(?= count\b)/ig,'');
  if(deny(normal)||/재설정|리셋|올리|내리|켜\s*줘|꺼\s*줘|꺼버|해제해|비우|늘려|줄여|중단|전송|보내|실행해|종합|전체\s*(?:상태\s*)?점검|통합\s*(?:상태\s*)?점검|권한|스키마|본문|입력값|칼럼|매핑|디자이너|UI\b|\b(?:increase|reduce|reset|turn|pause|remove|send|payload|body|schema|designer|mapping|form|example)\b/i.test(normal))return;
  if((sessions.test(input)||activeAccounts.test(input))&&!historical.test(input)&&!period(input,0,1)&&
    !/설정|이력|목록|명단|아이디|누구|상세|기록|만료|시간|차단|제한|임계|통계|계정별|\b(?:history|list|settings|limit|timeout|expired|details|names?)\b/i.test(input)&&
    (quantity.test(input)||/계정\s*수|현황|활성\s*세션|접속자\s*수|사용자\s*수|active sessions/i.test(input)))return 'sessions';
  if(!controller.test(input)&&(visitors.test(input)||/접속\s*(?:통계|건수)|\baccess (?:records|logs?|statistics|stats)\b/i.test(input))&&!/로그인|목록|아이디|이름|명단|계정별|이력|설정|임계|제한|\b(?:list|identity|names?|settings?|login)\b/i.test(input))return 'access';
  if(!asksDb(input)&&!rank.test(input)&&(incoming.test(input)&&volume.test(input)||errors.test(input))&&/어제|지난\s*주|지난\s*달|\byesterday\b/i.test(input)&&!conflict.test(input.replace(/어제|지난\s*주|지난\s*달|yesterday/ig,'')))return 'access';
  if(conflict.test(input.replace(/어제|지난\s*주|지난\s*달|yesterday/ig,''))||/\bstart\b/i.test(normal)&&!sinceStart.test(normal))return;
  // A count of one controller's endpoints or parameters is a source question.
  const count=controller.test(input)&&quantity.test(input)&&
    !/API|메서드|메소드|함수|엔드\s*포인트|주소|핸들러|서비스|엔티티|\b(?:routes?|methods?|endpoints?|handlers?|services?|functions?)\b/i.test(input)&&
    (!/요청|호출|에러|오류|응답|requests?|calls?|errors?/i.test(input)||/트롤러\s*(?:개수|갯수|수|몇\s*개)|how many controllers/i.test(input));
  if(count)return resource.test(input)||check.test(input)||traffic.test(input)||incoming.test(input)?'dashboard':'controllerCount';
  if(controller.test(input))return;
  if(rank.test(input)||rankAlso.test(input))return 'performance';
  if(board.test(input)&&!resource.test(input)&&!incoming.test(input))return 'dashboard';
  if(httpStatus.test(input)||asksErrors.test(input))return !asksDb(input)&&!cumulativeRequest(input)&&(client.test(input)||historical.test(input)||period(input,0,601)>600)?'access':'metrics';
  if(resource.test(input))return check.test(input)||asksClientTraffic(input)?'dashboard':'metrics';
  if((incoming.test(input)&&volume.test(input)||errors.test(input))&&!cumulativeRequest(input)&&!asksDb(input)&&
    (client.test(input)||historical.test(input)||period(input,0,601)>600))return 'access';
  if(traffic.test(input)||errors.test(input)||incoming.test(input)&&volume.test(input))return 'metrics';
  if(board.test(input))return 'dashboard';
  if(check.test(input))return 'health';
}

export function controllerCount(ctx) {
  assertAdminOperation('ControllerMetaController','listPaged');
  assertAdminOperation('BlocklistController','list');
  const inventory=service(ctx,'ControllerMetaService').statusInventory({includeBasePath:!!ctx.listing});
  const off=new Set((ctx.services?.blocklist??blocked)().controllers.map(row=>row.name));
  const only=/내\s*것|내가\s*만든|직접\s*만든|작업\s*폴더|작업\s*공간|workspace|my controllers/i.test(ctx.text);
  if(ctx.listing){
    const {scope,workspace}=ctx.listing;
    const matches=inventory.filter(r=>(!workspace||r.origin==='workspace')&&
      (scope==='blocked'?off.has(r.name):scope==='enabled'?!off.has(r.name):
       scope==='registered'?r.registered:scope==='unregistered'?!r.registered:true));
    const en=wantsEnglish(ctx);
    const rows=matches.slice(0,50).map(({name,registered,basePath},i)=>{
      const route=registered&&typeof basePath==='string'&&/^\/api\/[a-zA-Z0-9_/-]+$/.test(basePath)?basePath:'—';
      return en?{Number:i+1,Controller:name,Enabled:off.has(name)?'No':'Yes',Registered:registered?'Yes':'No',Path:route}:
        {번호:i+1,컨트롤러:name,활성:off.has(name)?'아니요':'예',등록:registered?'예':'아니요',주소:route};
    });
    return summary(en?'Showing '+rows.length+' of '+matches.length+' matching controllers.':
      '현재 조건에 맞는 컨트롤러 '+matches.length+'개 중 '+rows.length+'개를 표시합니다.',rows);
  }
  const numbers=(label,set)=>{
    const on=set.filter(row=>!off.has(row.name));
    const loaded=on.filter(row=>row.registered).length;
    return {범위:label,전체:set.length,활성:on.length,차단:set.length-on.length,활성중등록:loaded,활성중미등록:on.length-loaded};
  };
  const mine=inventory.filter(row=>row.origin==='workspace');
  const rows=[numbers('작업 폴더',mine)];
  if(!only)rows.unshift(numbers('전체',inventory));
  const n=rows[0];
  const registered=(only?mine:inventory).filter(row=>row.registered).length;
  const asksRegistered=/등록|registered/i.test(ctx.text);
  if(wantsEnglish(ctx)){
    const scope=only?'The workspace contains':'Including samples, the server lists';
    const be=n=>n===1?'is':'are';
    const message=(asksRegistered?`The server has registered ${registered} of ${n.전체} controllers. `:'')+
      `${scope} ${n.전체} application controller${n.전체===1?'':'s'}. ${n.활성} ${be(n.활성)} enabled and ${n.차단} ${be(n.차단)} blocked. The server has registered ${n.활성중등록} of the enabled controllers, leaving ${n.활성중미등록} unregistered. Admin APIs are excluded.`;
    return summary(message,rows.map(row=>({Scope:row.범위==='전체'?'All':'Workspace',Total:row.전체,Enabled:row.활성,
      Blocked:row.차단,'Enabled and registered':row.활성중등록,'Enabled but unregistered':row.활성중미등록})));
  }
  const state=asksRegistered?`서버에 등록된 컨트롤러는 ${registered}개입니다. `:'';
  return summary(state+`${only?'작업 폴더':'예제를 포함한 전체'} 업무 컨트롤러 ${n.전체}개 중 활성(사용) ${n.활성}개, 차단 ${n.차단}개입니다. 활성 중 서버에 등록된 것은 ${n.활성중등록}개, 미등록은 ${n.활성중미등록}개입니다. 관리용 API는 제외합니다.`,rows);
}

const show=(v,suffix='',en=false)=>v==null?(en?'Unknown':'미확인'):String(v)+suffix;
const showTraffic=text=>traffic.test(text)||errors.test(text)||incoming.test(text)||load.test(text)||/모니터링|메트릭|metrics/i.test(text);
const sourceNote=(en,strict)=>strict?
  (en?' Live HTTP counts include admin requests. Only status codes 500 to 599 count as 5xx.':
    ' 실시간 HTTP 집계에는 관리 요청도 포함합니다. 5xx는 상태 코드 500~599만 집계합니다.'):en?
  ' Live HTTP counts include admin requests. Server errors include HTTP 500 and above and status code 0.':
  ' 실시간 HTTP 집계에는 관리 요청도 포함합니다. 서버 오류는 500 이상과 상태 코드 0을 합한 값입니다.';
function summarize(ctx) {
  assertAdminOperation('MetricsController','current');
  const source=ctx.services?.metrics??metrics;
  const text=ctx.text;
  const en=wantsEnglish(ctx);
  const mb=v=>show(v,' MiB',en);
  const pct=v=>show(v,'%',en);
  const fmt=v=>show(v,'',en);
  const wanted=period(text,5,Number.MAX_SAFE_INTEGER);
  const cumulative=cumulativeRequest(text);
  const explicitPercentiles=[50,90,95,99].filter(p=>text.toLowerCase().includes('p'+p));
  const options={percentiles:explicitPercentiles.length>0};
  const code=exactStatus(text);
  const exact=()=>{
    if(!code)return '';
    const count=numeric(source.getErrorCodeCount?.(code,cumulative?undefined:wanted));
    return en?' HTTP '+code+' responses: '+show(count,'',en)+'.':' HTTP '+code+' 응답 집계는 '+show(count,'건')+'입니다.';
  };
  const strict=wants5xx(text);
  const errorLabel=strict?'5xx':en?'server errors':'서버 오류';
  const snap=source.getSnapshot(5,options);
  if(!snap)return {message:en?'No live measurements available.':'실시간 측정값을 확인할 수 없습니다.',row:null};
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
  function ratios(row) {
    if(!/오류율|에러율|실패율|비율|[45]xx\s*율|오류\s*퍼센트|\b(?:error rate|percentage|percent|ratio|failure rate|[45]xx(?:\s+count\s+and)?\s+rate)\b/i.test(text))return '';
    const ratio=(value,count)=>!count||value==null?(en?'unavailable':'계산 불가'):
      (value>0&&value/count<0.0001?'<0.01':numeric(100*value/count))+'%';
    return en?' Rates: HTTP 4xx '+ratio(row.http4xx,row.http)+', '+errorLabel+' '+ratio(row.httpErrors,row.http)+', DB errors '+ratio(row.dbErrors,row.queries)+'.':
      ' 비율은 HTTP 4xx '+ratio(row.http4xx,row.http)+', '+errorLabel+' '+ratio(row.httpErrors,row.http)+', DB 오류율 '+ratio(row.dbErrors,row.queries)+'입니다.';
  }
  if(cumulative){
    const t=snap.totals||{};
    const row={http:numeric(t.httpCount),http4xx:numeric(t.httpFailCount),httpErrors:numeric(strict?t.http5xxCount:t.httpErrCount),queries:numeric(t.dbCount),dbErrors:numeric(t.dbErrCount)};
    const message=en?
      `Since this process started, HTTP requests totaled ${fmt(row.http)} (4xx responses ${fmt(row.http4xx)}, ${errorLabel} ${fmt(row.httpErrors)}). Database queries totaled ${fmt(row.queries)} (errors ${fmt(row.dbErrors)}).`:
      `이 서버 프로세스 기동 이후 누적 HTTP ${show(row.http,'건')}, 4xx ${show(row.http4xx,'건')}, ${errorLabel} ${show(row.httpErrors,'건')}, DB 쿼리 ${show(row.queries,'건')}, DB 오류 ${show(row.dbErrors,'건')}입니다.`;
    return {message:(resource.test(text)?memory+' ':'')+message+exact()+ratios(row)+sourceNote(en,strict),row:{...ram,...row,observed},memory,ram};
  }
  if(wanted>600||calendar.test(text)||/오늘|금일|하루|일주일|금주|today|this week/i.test(text)){
    return {message:en?'Live metrics cover the last 10 minutes. For longer periods, check access statistics or monitoring history.':'실시간 통계는 최근 10분까지 조회합니다. 더 긴 구간은 접속 통계 또는 모니터링 이력에서 확인합니다.',row:null,memory,ram};
  }
  const current=wanted===5?snap:source.getSnapshot(wanted,options);
  if(!current)return {message:en?'No measurements are available for the requested period.':'요청한 기간의 측정값을 확인할 수 없습니다.',row:null,memory,ram};
  const {http={},db={}}=current;
  const row={http:numeric(http.count),http4xx:numeric(http.failCount),httpErrors:numeric(strict?http.status5xxCount:http.errCount),rps:http.rps>0&&http.rps<0.01?'<0.01':numeric(http.rps),httpP95Ms:numeric(http.p95Ms),
    queries:numeric(db.count),dbErrors:numeric(db.errCount),qps:db.qps>0&&db.qps<0.01?'<0.01':numeric(db.qps),dbP95Ms:numeric(db.p95Ms)};
  const isResource=resource.test(text);
  const u=numeric(snap.systemInfo?.uptimeSec);
  const span=spanText(current.windowSec,en);
  const note=u!=null&&u<current.windowSec?(en?' The server started '+spanText(u,true)+' ago, so the sample covers only that period.':' 기동 후 '+u+'초 동안 수집한 값만 포함합니다.'):'';
  const request=en?
    `In the last ${span}, HTTP requests totaled ${fmt(row.http)} (4xx responses ${fmt(row.http4xx)}, ${errorLabel} ${fmt(row.httpErrors)}). Database queries totaled ${fmt(row.queries)} (errors ${fmt(row.dbErrors)}).${note}`:
    `최근 ${span} HTTP 요청 ${show(row.http,'건')} (4xx ${show(row.http4xx,'건')}, ${errorLabel} ${show(row.httpErrors,'건')}), DB 쿼리 ${show(row.queries,'건')} (오류 ${show(row.dbErrors,'건')})입니다.${note}`;
  const rateValue=en?' HTTP requests per second averaged '+fmt(row.rps)+' and database queries per second averaged '+fmt(row.qps)+'.':
    ' HTTP 초당 '+show(row.rps,'건')+', DB 초당 '+show(row.qps,'건')+'입니다.';
  const rate=(!note||/초당|per second|rps|qps/i.test(text)?rateValue:'')+(note?(en?' Rates use the full '+span+'.':' 초당 수치는 선택한 '+span+' 전체를 기준으로 계산합니다.'):'');
  const meanMinute=v=>v==null?null:v>0&&v*60/current.windowSec<0.01?'<0.01':numeric(v*60/current.windowSec);
  const perMinute=/분당|\b(?:per minute|rpm)\b/i.test(text)?(en?
    ' Average HTTP requests per minute: '+fmt(meanMinute(row.http))+', database queries per minute: '+fmt(meanMinute(row.queries))+'.':
    ' HTTP 분당 평균 '+show(meanMinute(row.http),'건')+', DB 분당 평균 '+show(meanMinute(row.queries),'건')+'입니다.'):'';
  const timing=(label,v,n)=>n<=0?(en?' No '+label+' response time samples.':' '+label+' 응답 시간 표본이 없습니다.'):en?
    ` ${label} response time averaged ${show(numeric(v.avgMs),' ms',true)}, peaked at ${show(numeric(v.maxMs),' ms',true)} and reached ${show(numeric(v.p95Ms),' ms',true)} at P95.`:
    ` ${label} 응답 평균 ${show(numeric(v.avgMs),'ms')}, 최대 ${show(numeric(v.maxMs),'ms')}, P95 ${show(numeric(v.p95Ms),'ms')}입니다.`;
  const percentiles=explicitPercentiles.length?[[http,'HTTP'],[db,'DB']].map(([value,label])=>{
    if(!value.count)return '';
    const items=explicitPercentiles.filter(p=>p!==95).map(p=>'P'+p+' '+show(numeric(value['p'+p+'Ms']),' ms',en));
    if(value.sampleCount<value.count)items.push(en?'based on '+value.sampleCount+' samples':'표본 '+value.sampleCount+'건 기준');
    return items.length?' '+label+' '+items.join(', ')+'.':'';
  }).join(''):'';
  const latency=load.test(text)||/p(?:50|90|95|99)|응답|속도|지연|지체|걸려|걸리|평균|latency|response time/i.test(text)?
    timing('HTTP',http,row.http)+timing('DB',db,row.queries):'';
  const resources=load.test(text)&&osReady?(en?
    `Host CPU is at ${pct(ram.cpuPct)} and memory at ${pct(ram.memoryPct)}.`:
    `서버 PC의 CPU 사용률은 ${pct(ram.cpuPct)}, 메모리 사용률은 ${pct(ram.memoryPct)}입니다.`):memory;
  const aggregate=isResource&&/평균|최대|최고|average|peak|maximum/i.test(text)&&/CPU|램|메모리|\b(?:memory|ram)\b/i.test(text);
  const samples=aggregate?source.getOsSummary?.(wanted):undefined;
  const sampled=!aggregate?'':!samples?.count?(en?' No samples for average CPU and memory usage.':' CPU와 메모리 평균을 계산할 표본이 없습니다.'):en?
    ' Last '+span+', '+samples.count+(samples.count===1?' sample':' samples')+'. Average CPU '+pct(numeric(samples.avgCpu))+', peak '+pct(numeric(samples.peakCpu))+
      '. Average memory '+pct(numeric(samples.avgMemory))+', peak '+pct(numeric(samples.peakMemory))+'.':
    ' 최근 '+span+' 표본 '+samples.count+'건의 CPU 평균 '+pct(numeric(samples.avgCpu))+', 최대 '+pct(numeric(samples.peakCpu))+
      ', 메모리 평균 '+pct(numeric(samples.avgMemory))+', 최대 '+pct(numeric(samples.peakMemory))+'입니다.';
  const message=(isResource?resources+(wanted!==5?(en?' CPU and memory use the latest sample from the last 5 seconds.':' CPU와 메모리는 최근 5초의 최신 표본입니다.') : '')+sampled:'')+
    (!isResource||showTraffic(text)?(isResource?' ':'')+request+exact()+rate+perMinute+ratios(row)+latency+percentiles+sourceNote(en,strict):'');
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
  if(!primary||!row.windowSec||showTraffic(ctx.text)){
    const strict=wants5xx(ctx.text);
    group('HTTP · '+range,[['http','요청','Requests','건'],['http4xx','4xx','4xx','건'],['httpErrors',strict?'5xx':'서버 오류',strict?'5xx':'Server errors','건'],['rps','초당 요청','Requests per second','건'],
      ...(row.http?[['httpP95Ms','P95','P95',' ms']]:[])]);
    group('DB · '+range,[['queries','쿼리','Queries','건'],['dbErrors','오류','Errors','건'],['qps','초당 쿼리','Queries per second','건'],
      ...(row.queries?[['dbP95Ms','P95','P95',' ms']]:[])]);
  }
  group(en?'Time':'기준',[['observed','조회 시각 (UTC)','Observed (UTC)']]);
  return summary(message,values);
}

export async function dashboard(ctx,health,access){
  const info=await dashboardStatus(ctx);
  const rows=[...info.rows],messages=[info.message];
  const en=wantsEnglish(ctx);
  const append=(label,value)=>rows.push(en?{Item:label,Value:value}:{항목:label,값:value});
  const include=(label,fn)=>{
    try{const answer=fn();append(label,answer);return answer;}
    catch{ctx.signal?.throwIfAborted();append(label,en?'Unavailable':'조회 불가');}
  };
  const stored=access&&asksClientTraffic(ctx.text);
  if(stored){
    const record=await access(ctx);
    append(en?'Client requests':'클라이언트 요청',record.message);
    messages.push(record.message);
  }
  const detailed=!stored&&showTraffic(ctx.text);
  const detail=include(en?'Monitoring':'모니터링',()=>{
    const snapshot=summarize(ctx);
    return detailed?snapshot.message:snapshot.memory??snapshot.message;
  });
  const count=include(en?'Controllers':'컨트롤러',()=>controllerCount(ctx).message);
  if((resource.test(ctx.text)||detailed)&&detail)messages.push(detail);
  if(controller.test(ctx.text)&&count)messages.push(count);
  assertAdminOperation('SystemInfoController','health');
  const result=await health(ctx);
  const [status]=result.rows;
  if(result.message&&check.test(ctx.text))messages.unshift(result.message);
  const state=ok=>en?(ok?'Connected':'Connection failed'):(ok?'연결 정상':'연결 실패');
  append(en?'System database':'시스템 DB',state(status.systemDb));
  append(en?'Application database':'업무 DB',state(status.businessDb));
  return summary(messages.join(' '),rows);
}
