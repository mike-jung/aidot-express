// Trusted data sources only. No prompt or model parameter selects a service, query or column.
import container from '../../../src/core/container.js';
import config from '../../../src/config/index.js';
import { aiAssistantEnabled } from '../../../src/core/featureSwitches.mjs';
import { granting } from './studioAccess.mjs';
import { assertAdminOperation } from '../../../src/security/operations.js';

export function unavailable() {
  throw Object.assign(new Error('해당 통계를 읽지 못했습니다. 콘솔에서 연결과 수집 상태를 확인합니다.'), {status:503, studio:true});
}

export function guard({req, signal}, id) {
  signal?.throwIfAborted();
  const user = req?.user;
  if (!aiAssistantEnabled() || !granting(req)) {
    throw Object.assign(new Error('관리자 로그인과 AI 작업실 사용 설정을 확인합니다.'), {status:403, studio:true});
  }
  assertAdminOperation('AiStudioController', 'stream');
  const roles = config.logView?.roles;
  if (id === 'logs' && Array.isArray(roles) && roles.length && !roles.includes(user.role)) {
    throw Object.assign(new Error('이 계정은 서버 로그를 조회할 수 없습니다.'), {status:403, studio:true});
  }
}

export function service({services}, name) {
  const key = name[0].toLowerCase() + name.slice(1);
  return services?.[key] ?? container.resolve(name);
}

// Explicitly project numbers, enums and validated static code identifiers. Never expose
// hostnames, query strings, paths from real requests, user names or exception messages.
export function numeric(value) {
  if (typeof value !== 'number' && typeof value !== 'bigint' &&
      !(typeof value === 'string' && /^-?\d+(?:\.\d+)?$/.test(value))) return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? Math.round(n * 100) / 100 : null;
}
export const choice = (value, allowed) => allowed.includes(value) ? value : '—';
export function exactStatus(text) {
  const codes=new Set();
  for(const part of text.matchAll(/(?:\bHTTP\s*|상태\s*코드\s*|\bstatus(?: code)?\s*)?([45]\d\d)(?!\d|\s*(?:번\s*)?대)/gi)){
    if(/^\d/.test(part[0])&&!/^\s*(?:응답|에러|오류|responses?|errors?)/i.test(text.slice(part.index+part[0].length)))continue;
    if(!/\d/.test(text[part.index-1]??''))codes.add(Number(part[1]));
  }
  return codes.size>1?-1:codes.values().next().value;
}
export const wants5xx = text => /5xx|500\s*(?:번\s*)?대/i.test(text);
export const codeName = value => typeof value === 'string' && /^[a-zA-Z_][a-zA-Z0-9_.-]{0,79}$/.test(value) &&
  !/(?:password|passwd|secret|token|credential|authorization|private.?key|api.?key|[0-9]{6}|[a-f0-9]{22})/i.test(value) ? value : '—';
// Parse the whole period. Reject ambiguous ranges, past dates and sub-second
// requests instead of treating an unrecognized qualifier as "last 5 seconds".
const englishNumbers={one:1,a:1,an:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,
  eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,sixty:60};
const koreanNumbers={한:1,두:2,세:3,네:4,다섯:5,여섯:6,일곱:7,여덟:8,아홉:9,열:10,십:10,삼십:30};
export const sinceStart=/(?:기동|시작|가동|재시작|재기동|켜진|띄운)\s*(?:이후|한\s*뒤|뒤|후|부터)|since (?:the )?(?:(?:server|process) )?(?:start(?:ed|up)?|boot|restart)|cumulative|누적/i;
export const calendar=/오늘|금일|어제|\b(?:today|yesterday)\b/i;
export function periodInfo(text) {
  const normalized=text.toLowerCase()
    .replace(/\b(?:one|an?) (hour|minute|day) and a half\b/g,'1.5 $1')
    .replace(/\b(\d+)(?:[- ])(minute|hour|second|day)(?=\W|$)/g,'$1 $2')
    .replace(/\bhalf an hour\b/g,'30 minutes')
    .replace(/\b(?:last|past|previous)\s+(?=(?:second|minute|hour|day|week)\b)/g,'1 ')
    .replace(/\b([a-z]+)\s+(?=(?:seconds?|minutes?|hours?|days?|weeks?)\b)/g,
      (term,word)=>Object.hasOwn(englishNumbers,word)?englishNumbers[word]+' ':term)
    .replace(/(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|삼십|십)\s*(?=시간|[분초](?:간|동안|반|[은는?？\s]|$))/g,
      word=>koreanNumbers[word.trim()])
    .replace(/일주일|하루|이틀|사흘/g,word=>({일주일:'7일',하루:'1일',이틀:'2일',사흘:'3일'})[word]);
  if(/지난\s*(?:주|달|해)|금주|이번\s*(?:주|달)|그제|그저께|내일|저번|지난밤|개월|분기|\d+\s*년|\d+[./-]\d+[./-]\d+|\d+:\d\d|오전|오후|[0-9]\s*시(?!간)|\b(?:last month|months?|years?|this week|last week|tomorrow|yesterday morning|ago)\b/i.test(text)||
    /\d+\s*(?:초|분|시간|일)\s*전(?:에|부터|까지|[?？\s]|$)/.test(normalized))return {issue:'calendar'};
  let total=0,lastEnd=0,previous=Infinity;
  const parts=normalized.matchAll(/(-?\d+(?:\.\d+)?)\s*(초|분|시간|일|주|seconds?\b|secs?\b|minutes?\b|mins?\b|hours?\b|hrs?\b|days?\b|weeks?\b|[smhdw]\b)(\s*반)?/g);
  for(const part of parts){
    const between=normalized.slice(lastEnd,part.index);
    if((lastEnd&&!/^\s*(?:and\s*)?$/.test(between))||/[.,~–—]$/.test(between)||/[\da-z]$/.test(between))return {issue:'ambiguous'};
    const unit=part[2];
    const factor=/^(주|w)/.test(unit)?604800:/^(일|d)/.test(unit)?86400:/^(시간|h)/.test(unit)?3600:/^(분|m)/.test(unit)?60:1;
    if(factor>=previous)return {issue:'ambiguous'};
    const value=Number(part[1])+(part[3]?.trim()==='반'?0.5:0);
    if(value<=0)return {issue:'invalid'};
    total+=value*factor;
    previous=factor;
    lastEnd=part.index+part[0].length;
  }
  if(!Number.isSafeInteger(total))return {issue:'invalid'};
  const days=Number(/오늘|금일|today/i.test(text))+Number(/어제|yesterday/i.test(text));
  if(days>1||total&&days||total&&sinceStart.test(text)&&!/누적/.test(text))return {issue:'ambiguous'};
  return {seconds:total};
}
export function period(text,fallback,maximum) {
  return Math.min(maximum,periodInfo(text).seconds||fallback);
}
export function rangeIssue(text,en) {
  const {issue}=periodInfo(text);
  if(exactStatus(text)===-1)return {message:en?'Ask about one HTTP status code at a time.':'HTTP 상태 코드를 한 번에 하나씩 지정합니다.',rows:[]};
  if(!issue)return;
  const message=issue==='invalid'?(en?'Use a positive period in whole seconds.':'기간은 0보다 큰 초 단위로 지정합니다.'):
    issue==='ambiguous'?(en?'Specify one time window, for example the last 5 minutes.':'조회 기간을 최근 5분처럼 한 구간으로 지정합니다.'):
    en?'This calendar range is unavailable. Specify a rolling period such as the last 7 days.':'이 날짜 범위는 지원하지 않습니다. 최근 7일처럼 기간을 지정합니다.';
  return {message,rows:[]};
}
export const duration = seconds => seconds===0?'0초': seconds % 86400 === 0 ? seconds / 86400 + '일' :
  seconds % 3600 === 0 ? seconds / 3600 + '시간' : seconds % 60 === 0 ? seconds / 60 + '분' : seconds + '초';
export function spanText(seconds,english) {
  if(!english)return duration(seconds);
  const [scale,unit]=[[86400,'day'],[3600,'hour'],[60,'minute'],[1,'second']].find(([n])=>n===1||seconds>0&&seconds%n===0);
  const value=seconds/scale;
  return value+' '+unit+(value===1?'':'s');
}

export function summary(message, rows) {
  const note = rows.length > 40 ? (/[가-힣]/.test(message)?` 전체 ${rows.length}건 중 40건까지 표시합니다.`:` Showing the first 40 of ${rows.length} rows.`) : '';
  return {message: message + note, rows: rows.slice(0, 40)};
}
