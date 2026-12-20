// Declarative, read-only catalog. Each entry has a fixed source and output projection.
// The model cannot turn one of these operations into an HTTP call or a shell command.
import config from '../../../src/config/index.js';
import { guard, unavailable } from './studioObserveShared.mjs';
import { currentMetrics, liveTopic, dashboard, controllerCount } from './studioMetricsQuestions.mjs';
import { health, performanceByApi, access, sessions, thresholds, alerts } from './studioObserveRuntime.mjs';
import { logs, trace, background, workspace, routes, scenarios, screens } from './studioObserveCatalog.mjs';

const changes = /지\s*마|지\s*말|하지\s*않|실행해|적용|생성|만들|수정|바꿔|변경|지워|제거|삭제|추가|등록해|저장해|설정해|활성화|비활성|켜\s*줘|꺼\s*줘|강제|중지|종료해|재시작|재기동|배포|전환|초기화|올려|내려|\b(?:stop|restart|reboot|set|change|disable|enable|edit|deploy|execute|run|apply|delete|kill|create|update|write|save|clear|do not|never|don't)\b/i;
const unrelated = /원격|다른\s*(?:PC|서버)|로컬\s*PC|이중화|BXP|EAI|SSE|인증서|보안\s*점검|백업|사용자별|로그인\s*기록|로그\s*(?:레벨|수준|등급)|비밀번호|비밀키|토큰|설명해|예시|방법|\/api\/|https?:\/\/|\b(?:remote|password|token|key|secret|explain|log level|how to|example)\b/i;
const intent = /알려|요약|상태|모니터링|현황|통계|점검|조회|목록|진단|찾아|보여|확인|상세|몇|사용량|사용률|걸려|걸리|정상|어때|어떤|[?？]|\b(?:how|what|which|current|count|list|summari[sz]e|inspect|check|show|status|summary|stats|health|view|report|monitor|usage)\b/i;

export const liveInspection=text=>liveTopic(text,value=>changes.test(value)||unrelated.test(value));
function topic(text) {
  const focused=liveInspection(text);
  if(focused)return focused;
  if (typeof text !== 'string' || text.length > 350 || changes.test(text) || unrelated.test(text) || !intent.test(text)) return;
  if (/모니터링\s*임계|임계(?:값|치)|경보\s*기준|\bthresholds?\b/i.test(text)) return 'thresholds';
  if (/경보|부하\s*알림|활성\s*알림|알림\s*이력|\balerts?\b/i.test(text)) return 'alerts';
  if (/요청\s*추적|트레이스|\btraces?\b/i.test(text)) return 'trace';
  if (/로그(?!인|아웃)|\blogs?\b/i.test(text)) return 'logs';
  if (/세션|현재\s*접속\s*중인\s*(?:계정|사용자)|\b(?:active |current )?sessions?\b/i.test(text)) return 'sessions';
  if (/백그라운드|배치\s*작업|예약\s*작업|스케줄러|\b(?:jobs?|scheduler)\b/i.test(text)) return 'jobs';
  if (/시나리오|\bscenarios?\b/i.test(text)) {
    if (!/\bsc_[a-z0-9_-]+|실행|호출|\b(?:run|execute|invoke)\b/i.test(text)) return 'scenarios';
    return;
  }
  if (/(?:화면|스크린)\s*프로젝트.{0,8}(?:수|몇)|\b(?:count|many) (?:saved )?screen projects\b/i.test(text)) return 'screens';
  if (/(?:느린|느리|지연|응답\s*시간|오류|에러|실패|많이\s*호출|성능).{0,12}API|(?:API|경로|라우트)(?:별|.{0,8}(?:느린|느리|지연|응답\s*시간|성능|순위|오류|에러))|\b(?:slow(?:est)?|busiest|failing) (?:apis?|endpoints?|routes?)\b|\b(?:endpoint|api|route) (?:performance|latency|stats|errors)\b/i.test(text)) return 'performance';
  if (/(?:접속|접근|요청|방문|트래픽).{0,10}(?:통계|건수|현황|추이|얼마|몇|시간별|타임라인)|(?:시간별|일별|시간대별|오늘).{0,8}(?:접속|트래픽)|\b(?:access|traffic|request) (?:statistics|stats|volume|counts?|summary|timeline)\b/i.test(text)) return 'access';
  if (/등록된.{0,10}API|(?:업무\s*)?API\s*(?:목록|경로|주소|카탈로그|리스트|라우트)|라우트\s*목록|\b(?:(?:list|show) (?:all )?(?:the )?(?:registered |business )?(?:routes|apis|endpoints)|route catalog)\b/i.test(text)) return 'routes';
  if (/(?:미등록|안\s*올라|미로딩|등록되지|업무|작업\s*(?:폴더|공간)).{0,12}(?:파일|소스|컨트롤러|콘트롤러|서비스|SQL)|(?:컨트롤러|콘트롤러|서비스|SQL(?:\s*파일)?)\s*(?:목록|리스트|등록\s*상태)|\b(?:unloaded|unregistered|workspace|source) (?:files|inventory|controllers|services|sql)|\blist (?:controllers|services|sql files)\b/i.test(text)) return 'workspace';
  if (/CPU|메모리|메트릭|부하|초당\s*요청|\b(?:metrics?|memory|load|rps|qps)\b/i.test(text)) return 'metrics';
  if (/(?:서버|시스템|DB|데이터베이스).{0,12}(?:상태|점검|진단|정상|연결|가동\s*시간|잘\s*돌아)|헬스\s*체크|\b(?:database|db|server|system) (?:status|health|uptime|connectivity|connection)|\bhealth check\b/i.test(text)) return 'health';
}

function read(id, label, example, exampleEn, handler) {
  return Object.freeze({
    id:'observe.' + id, label, example, exampleEn,
    available:()=>id!=='logs'||!Array.isArray(config.logView?.roles)||!config.logView.roles.length||config.logView.roles.includes('admin'),
    match:text => topic(text) === id,
    async run(ctx) {
      guard(ctx, id);
      let value;
      try {
        value = await handler(ctx);
      } catch {
        // Database drivers, file readers and log workers may include sensitive details.
        ctx.signal?.throwIfAborted();
        unavailable();
      }
      guard(ctx, id);
      return value;
    },
  });
}

export const actions = Object.freeze([
  read('health','서버와 DB 연결','서버와 DB 상태를 확인해 줘','Check server and database health',health),
  read('metrics','실시간 CPU·메모리와 처리량','CPU와 메모리 사용량을 보여 줘','Show CPU and memory usage',currentMetrics),
  read('controllerCount','컨트롤러 사용 현황','현재 활성화된 컨트롤러가 몇 개야?','How many controllers are enabled?',controllerCount),
  read('dashboard','대시보드 서버 정보','대시보드의 서버 정보를 알려 줘','Show dashboard server information',ctx=>dashboard(ctx,health)),
  read('alerts','활성 경보와 이력','활성 경보를 보여 줘','List active alerts',alerts),
  read('thresholds','모니터링 임계값','모니터링 임계값을 조회해 줘','Show monitoring thresholds',thresholds),
  read('performance','API별 성능','최근 5분간 가장 느린 API를 보여 줘','Show the slowest APIs in the last 5 minutes',performanceByApi),
  read('access','접속 통계','최근 1시간 접속 통계를 알려 줘','Show access statistics for the last hour',access),
  read('sessions','활성 세션 수','현재 활성 세션 수를 알려 줘','Count active sessions',sessions),
  read('logs','서버 로그 요약','최근 30분 오류 로그를 요약해 줘','Summarize error logs for the last 30 minutes',logs),
  read('trace','요청 추적 요약','최근 요청 추적 결과를 요약해 줘','Summarize recent request traces',trace),
  read('jobs','백그라운드 작업','백그라운드 작업 현황을 보여 줘','List background jobs',background),
  read('routes','등록된 업무 API','등록된 업무 API 목록을 보여 줘','List registered APIs',routes),
  read('workspace','업무 파일 등록 상태','작업 폴더에서 미등록 파일을 찾아 줘','Show unloaded workspace files',workspace),
  read('scenarios','시나리오 파일','저장된 시나리오 목록을 확인해 줘','List saved scenarios',scenarios),
  read('screens','화면 프로젝트 수','화면 프로젝트 수를 확인해 줘','How many screen projects are saved?',screens),
]);
