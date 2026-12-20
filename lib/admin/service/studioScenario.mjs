// Same-server GET scenarios. Execution is a separate, explicitly reviewed
// operation restricted to managed lists through the local API tester.
import {executionId,scenarioExecution} from './studioScenarioRun.mjs';
import {listAvailableControllers} from '../../../src/core/controllerLoader.js';
import {aiAssistantEnabled} from '../../../src/core/featureSwitches.mjs';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {granting} from './studioAccess.mjs';
import {digest, fail, conflict} from './studioCrudSchema.mjs';
import {saveScenarioDocument, scenarioSnapshot} from './studioScenarioStore.mjs';

const instruction = '등록된 GET 주소를 지정합니다. 예를 들어 “GET /api/product 조회 시나리오를 만들어 줘”라고 입력합니다.';
const scenarioPattern = /시나리오|\bscenario\b/i;
const sensitive = /auth|password|passwd|credentials?|secret|cookie|tokens?|api[_-]?key|bearer|headers?|비밀번호|암호|토큰|헤더|주민번호|환자번호|개인정보/i;
const forbidden = /\/{2}|[\x00-\x1f\\%#?{}:=@;$]|원격|삭제|실행|호출(?!하는|할|\s*순서)|수정|덮어|비우|하지|말아|지\s*마|금지|취소|안\s*돼|설명|예시|방법|\b(?:post|put|patch|delete|options|head|remote|execute|invoke|run|call|reset|remove|replace|change|update|don't|not|never|cancel|explain|example|how to)\b/i;
const safePath = value => typeof value === 'string' && /^\/api\/[a-z][a-z0-9_-]{0,47}(?:\/[a-z][a-z0-9_-]{0,47}){0,5}$/.test(value.toLowerCase()) &&
  !/^\/api\/(?:admin|internal|control|metrics|system|secure-members|health|ha|lab|workspace-lab)(?:\/|$)/i.test(value) &&
  !sensitive.test(value) && !/\d{6}/.test(value);

function guard(ctx, action) {
  ctx.signal?.throwIfAborted();
  if (!granting(ctx.req) || !aiAssistantEnabled()) fail('AI 작업실 관리자 권한을 확인합니다.',403);
  assertAdminOperation('AiStudioController','stream');
  assertAdminOperation('ScenarioController',action);
}
function topic(text) {
  if (typeof text !== 'string' || text.length > 600 || !scenarioPattern.test(text)) return;
  if (executionId(text)) return 'run';
  const verb = text.replace(/["“'][^"”']{0,80}["”']|\/api\/[a-z0-9_/-]+/gi,' ');
  if (/추가|덧붙|이어\s*붙|\b(?:add|append)\b/i.test(verb)) return 'append';
  if (/만들|생성|저장해|작성|등록해|\b(?:create|make|save|build)\b/i.test(verb)) return 'create';
  if (/\bsc_[a-z0-9_-]+/i.test(text) && /단계|구성|조회|확인|보여|알려|상세|\b(?:show|list|inspect|describe|view)\b/i.test(text)) return 'detail';
  // Never reinterpret scenario execution as a direct call in the API tester.
  if (/\/api\/|실행|호출|\b(?:execute|run|invoke)\b/i.test(text)) return 'unsupported';
}

function parse(text, kind) {
  if (topic(text) !== kind || forbidden.test(text) || sensitive.test(text)) fail(instruction);
  const ids = [...text.matchAll(/\bsc_[\w-]+/gi)].map(m=>m[0]);
  if (kind !== 'create' && (ids.length !== 1 || !/^sc_[a-f0-9]{10}$/.test(ids[0]))) {
    fail('시나리오 목록에 있는 번호 하나를 입력합니다.');
  }
  if (kind === 'detail') return {id:ids[0]};
  if (kind === 'create' && ids.length) fail('기존 시나리오에 단계를 추가할 때만 번호를 지정합니다.');
  const paths = [];
  let rest = text.trim().replace(/[.!。]$/,'').replace(/[.,\s]+(?:계획만(?:\s*보여\s*줘)?|plan only)$/i,'').replace(/\s+/g,' ');
  const quoted = [...rest.matchAll(/["“']([a-zA-Z0-9가-힣 _-]{1,40})["”']/g)];
  if (quoted.length > 1 || (quoted.length && kind !== 'create')) fail(instruction);
  const title = quoted[0]?.[1].trim();
  if (quoted.length) rest = rest.replace(quoted[0][0],' ');
  if (kind === 'append') rest = rest.replace(ids[0],' ');
  // Each URL must have an explicit GET. Reject leftover prose rather than silently
  // dropping a second command or treating a path fragment as a different endpoint.
  rest = rest.replace(/\bGET\s+(\/api\/[a-zA-Z0-9_/-]+)/gi, (_, raw) => {
    const route = raw.replace(/\/$/,'');
    if (!safePath(route)) fail(instruction);
    paths.push(route);
    return ' ';
  });
  if (!paths.length || paths.length > 10 || /[/.]/.test(rest)) fail(instruction);
  const leftovers = rest
    .replace(/시나리오|만들어|만들기|만들자|생성|작성|저장|등록|추가|덧붙여|이어\s*붙여|테스트|조회|요청|호출(?:하는|할)?/g,' ')
    .replace(/새로|신규|새|순서|단계|하나|그리고|다음|먼저|마지막|이름|합니다|하세요|주세요|부탁|으로|해줘|[해줘을를로에와과도좀만한개씩인의고서끝]/g,' ')
    .replace(/\b(?:please|create|make|save|build|a|one|new|scenario|named|called|using|for|with|add|append|and|then|to|the|steps?|after|test|in|order)\b/gi,' ')
    .replace(/[\s,→>-]/g,'');
  if (leftovers || /\d{6}/.test(title ?? '')) fail(instruction);
  if (kind==='append') return {id:ids[0], paths};
  // The registry independently inspects again before apply. Derive a stable ID
  // so an identical retry cannot produce a duplicate or overwrite the first.
  const name = title || paths[0]+' 조회';
  const id = 'sc_' + digest(['scenario', name, paths]).slice(0,10);
  return {id, paths, name};
}

async function catalog(ctx) {
  const controllers = await (ctx.services?.listAvailableControllers ?? listAvailableControllers)();
  const valid = new Map();
  for (const c of controllers) {
    if (!c.file || /(?:^|[\\/])lib[\\/]admin[\\/]/i.test(c.file)) continue;
    for (const r of c.routes) {
      if (r.sse || r.method?.toUpperCase() !== 'GET') continue;
      const path = [c.basePath, r.path || '/'].join('/').replace(/\/+/g,'/').replace(/\/$/,'');
      if (!safePath(path)) continue;
      const binding = digest([c.name,c.file,c.basePath,r.path,r.handler,r.guard]);
      valid.set(path,valid.has(path) ? null : binding);
    }
  }
  return valid;
}

function snapshot(id) {
  try { return scenarioSnapshot(id); }
  catch { conflict('시나리오 파일과 작업 폴더를 확인합니다.'); }
}

function step(path, index) {
  return {name:'step'+index,method:'GET',fullPath:path,queryParams:[],headers:[],body:'',
    extractions:[],assertions:[],expectStatus:'',stopOnFailure:true};
}

function rows(id, steps, valid) {
  return steps.map((s,index) => {
    const method = ['GET','POST','DELETE','PATCH','PUT'].includes(s?.method) ? s.method : '—';
    const path = method==='GET' && valid.get(s?.fullPath) ? s.fullPath : '—';
    return {scenario:id,step:index+1,method,path};
  });
}
async function detail(ctx) {
  guard(ctx,'get');
  if (topic(ctx.text)==='unsupported') fail('시나리오 번호 하나로 실행을 요청합니다. 그 외에는 시나리오 테스트 화면에서 직접 실행합니다. '+instruction);
  const {id} = parse(ctx.text,'detail');
  const valid = await catalog(ctx);
  guard(ctx,'get');
  const {scenario} = snapshot(id);
  if (!scenario) fail('해당 시나리오가 없습니다.',404);
  return {message:`전체 ${scenario.steps.length}단계 중 최대 40단계를 표시합니다. 등록된 GET 경로만 공개합니다.`,
    rows:rows(id,scenario.steps.slice(0,40),valid)};
}

function checkPrevious(doc, valid) {
  if (!doc) fail('해당 시나리오가 없습니다.',404);
  if (Object.keys(doc.inputVars || {}).length || Object.keys(doc.defaultHeaders || {}).length ||
      doc.steps.some(s => s?.method!=='GET' || !valid.get(s.fullPath) || s.body ||
        s.headers?.length || s.queryParams?.length || s.extractions?.length)) {
    fail('기존 단계에 입력값이 있거나 등록된 단순 GET 요청이 아닙니다. 시나리오 편집기에서 확인합니다.');
  }
}

async function change(ctx, kind, expected) {
  guard(ctx,'save');
  const spec = parse(ctx.text,kind);
  const valid = await catalog(ctx);
  guard(ctx,'save');
  const {scenario,fingerprint:before} = snapshot(spec.id);
  if (kind==='append') checkPrevious(scenario,valid);
  else if (scenario) conflict('이미 저장한 시나리오입니다. 목록을 확인하거나 따옴표로 다른 이름을 지정합니다.');
  const source = scenario ?? {id:spec.id,name:spec.name,description:'',inputVars:{},defaultHeaders:{},steps:[]};
  const steps = source.steps.concat(spec.paths.map((p,i)=>step(p,source.steps.length+i+1)));
  if (steps.length>40) fail('AI 작업실에서 관리하는 시나리오는 40단계까지 가능합니다.');
  const bindings = steps.map(s=>valid.get(s.fullPath));
  if (bindings.some(b=>!b)) fail('같은 서버에 등록된 고정 경로의 업무 GET API만 사용할 수 있습니다. 등록된 업무 API 목록을 확인합니다.');
  const fingerprint = digest([kind,spec,before,bindings]);
  const result = rows(spec.id,steps,valid);
  if (!expected) return {spec,fingerprint,rows:result,message:'시나리오 편집기에 저장할 순서를 확인합니다. 요청을 실행하지 않습니다.'};
  if (fingerprint !== expected.fingerprint || digest(spec) !== digest(expected.spec)) {
    conflict('시나리오 또는 API 등록이 바뀌었습니다. 다시 확인합니다.');
  }
  guard(ctx,'save');
  try { saveScenarioDocument({...source,steps},before); }
  catch { conflict('시나리오를 저장하지 못했습니다. 파일 변경 여부와 쓰기 권한을 확인합니다.'); }
  return {rows:result, message:`시나리오 ${spec.id}에 ${steps.length}단계를 저장했습니다. AI 작업실의 목록 조회가 6단계 이내이면 “시나리오 ${spec.id}을 실행해 줘”라고 입력합니다. 그 외에는 시나리오 테스트 화면을 사용합니다.`};
}
function writeAction(kind, label, example, exampleEn) {
  return {id:'scenario.'+kind, label, example, exampleEn, match:text=>topic(text)===kind,
    inspect:ctx=>change(ctx,kind),
    async apply(ctx,expected) {
      if (!expected?.spec || !expected?.fingerprint) conflict('시나리오 변경을 먼저 요청합니다.');
      return change(ctx,kind,expected);
    }};
}
export const actions = [
  {id:'scenario.detail',label:'시나리오 단계 확인',example:'시나리오 sc_1234567890의 단계를 보여 줘',
    exampleEn:'Show steps of scenario sc_1234567890',match:text=>['detail','unsupported'].includes(topic(text)),run:detail},
  writeAction('create','시나리오 만들기','GET /api/product 조회 시나리오를 만들어 줘','Create a scenario for GET /api/product'),
  writeAction('append','시나리오에 단계 추가','시나리오 sc_1234567890에 GET /api/snack 단계를 추가해 줘',
    'Append GET /api/snack to scenario sc_1234567890'),
  scenarioExecution({guard,catalog,snapshot,step}),
];
