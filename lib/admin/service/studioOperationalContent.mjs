import {isWorkspaceFile} from '../../../src/core/appPaths.js';
import {getAgent} from '../../../src/core/ha/index.js';
import {listAvailableControllers,listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {scenarioSnapshot,saveScenarioDocument} from './studioScenarioStore.mjs';
import {getManagedCrud,inspectCrudBundle,applyCrud} from './studioCrud.mjs';
import {digest,conflict,fail,tableInfo} from './studioCrudSchema.mjs';
import {choice,codeName,summary,service} from './studioObserveShared.mjs';
import {read,check,parseText} from './studioOperationalCommon.mjs';

const sensitive=/pass(?:word|wd)|credentials?|secret|cookie|token|(?:api|private)[-_ ]?key|bearer|headers?|비밀번호|암호|토큰|인증|주민번호|환자번호|개인정보|\d{6}|[a-z0-9]{24}/i;
const displayTitle=value=>typeof value==='string'&&/^[가-힣\w -]{1,48}$/u.test(value)&&!sensitive.test(value)?value:'—';
const methods=['GET','POST','PUT','PATCH','DELETE'];
const ids='[1-9][0-9]{0,11}';
const titlePattern=new RegExp('^(?:화면 *프로젝트 *('+ids+')번?(?:의)? *(?:세부 정보|상세 정보|구성|화면 목록|상세)(?:를|을)? *(?:보여|알려|조회해|확인해) *(?:줘|주세요)?|(?:show|inspect|list) (?:screens|details) (?:in|for|of) (?:screen )?project ('+ids+'))$','i');
const widgetPattern=new RegExp('^(?:화면 *프로젝트 *('+ids+')번?(?:의)? *([1-9][0-9]{0,3})번 *화면(?:의)? *(?:위젯|구성|연결된 *API)(?:을|를)? *(?:보여|알려|확인해) *(?:줘|주세요)?|(?:show|list) widgets (?:in|on) screen ([1-9][0-9]{0,3}) (?:in|of) (?:screen )?project ('+ids+'))$','i');
const screenName=x=>choice(x,['list','listPaged','chart','stat','detail','timeline','calendar','markdown','button','fileTransfer','form','composite','grid']);
const asArray=value=>Array.isArray(value)?value:[];

async function projectDetails(ctx,m) {
  const id=Number(m[1]||m[2]);
  const project=await service(ctx,'ScreenProjectService').findById(id);
  if(!project||Number(project.id)!==id||project.status==='deleted')fail('화면 프로젝트 번호를 확인합니다.',404);
  const screens=asArray(project.screens);
  const framework=choice(project.config?.clientFramework,['react','vue','vue3']);
  const rows=screens.map((screen,i)=>({
    화면번호:i+1,화면제목:displayTitle(screen?.title),유형:screenName(screen?.screenKind??screen?.kind),
    배치행:asArray(screen?.rows).length,위젯:asArray(screen?.rows).reduce((n,r)=>n+asArray(r?.widgets).length,0)
  }));
  return summary('프로젝트 '+id+'의 화면 '+screens.length+'개를 확인했습니다. 화면 구성은 '+(framework==='vue'?'vue3':framework)+'입니다. 행 번호로 화면을 선택합니다.',rows);
}

// Work from the registered catalog, never paths copied from traffic, widget URLs
// or a URL typed in chat. The same shapes are used when exporting OpenAPI.
async function businessRoutes(ctx) {
  check(ctx,['RouteCatalogController','list']);
  const controllers=await (ctx.services?.listAvailableControllers??listAvailableControllers)();
  const routes=[];
  for(const c of controllers) {
    if(!c.file||/(?:^|[\\/])lib[\\/]admin[\\/]/i.test(c.file))continue;
    for(const r of asArray(c.routes)){
      const fullPath=(c.basePath+'/'+(r.path||'')).replace(/\/+/g,'/').replace(/\/$/,'');
      const method=String(r.method).toUpperCase();
      if(fullPath.length>160||!/^\/api\/[a-z][a-z0-9_-]*(?:\/:?[a-z_][\w-]*)*$/i.test(fullPath)||
        /^\/api\/(?:admin|internal|control|metrics|system|secure-members|health|ha|lab|workspace-lab)(?:\/|$)/i.test(fullPath)||
        sensitive.test(fullPath)||!methods.includes(method))continue;
      routes.push({method,fullPath,name:codeName(c.name),handler:codeName(r.handler),sse:!!r.sse});
    }
  }
  check(ctx,['RouteCatalogController','list']);
  return routes;
}

async function widgets(ctx,m) {
  const id=Number(m[1]||m[4]),index=Number(m[2]||m[3]);
  const project=await service(ctx,'ScreenProjectService').findById(id);
  if(!project||Number(project.id)!==id||project.status==='deleted')fail('화면 프로젝트 번호를 확인합니다.',404);
  const screen=asArray(project.screens)[index-1];
  if(!screen)fail('프로젝트의 화면 목록에서 화면 번호를 확인합니다.',404);
  const routes=await businessRoutes(ctx);
  const local=!project.config?.apiBaseUrl&&(!project.config?.apiTransport||project.config.apiTransport==='http');
  const rows=[];
  for(const [ri,r] of asArray(screen.rows).entries())for(const [ci,w] of asArray(r?.widgets).entries()){
    const source=w?.source;
    const route=local&&source?.type==='endpoint'&&routes.find(a=>a.method===source.method&&a.fullPath===source.path&&!a.sse);
    const events=route&&source.realtime===true&&routes.some(a=>a.sse&&a.method==='GET'&&a.fullPath===source.streamPath);
    rows.push({행:ri+1,열:ci+1,종류:screenName(w?.kind),연결:route?route.method+' '+route.fullPath:'—',
      실시간:events?'등록됨':source?.realtime?'확인 필요':'—'});
  }
  return summary('프로젝트 '+id+'의 '+index+'번 화면입니다. 이 서버에 등록된 업무 API 연결만 표시합니다. 요청을 전송하지 않았습니다.',rows);
}

const openPattern=/^(?:OpenAPI(?:에서|의)?\s*(?:(GET|POST|PUT|PATCH|DELETE)\s+)?(\/api\/[a-z][\w-]{0,47})(?:\s*하위)?\s*(?:경로|목록|주소|명세|요청)(?:를|을)?\s*(?:보여|알려|조회해|확인해)\s*(?:줘|주세요)?|(?:show|list) OpenAPI (?:(GET|POST|PUT|PATCH|DELETE) )?(?:paths|operations|routes) (?:for|under) (\/api\/[a-z][\w-]{0,47}))$/i;
async function operationList(ctx,m){
  const method=(m[1]||m[3])?.toUpperCase(),base=m[2]||m[4];
  const routes=await businessRoutes(ctx);
  const rows=routes.filter(r=>(!method||r.method===method)&&(r.fullPath===base||r.fullPath.startsWith(base+'/')))
    .map(r=>({method:r.method,path:r.fullPath.replace(/:([a-z_]\w*)/ig,'{$1}'),
      operationId:r.name!=='—'&&r.handler!=='—'?r.name+'_'+r.handler:'—',sse:r.sse}));
  return summary('OpenAPI 형식의 업무 요청 '+rows.length+'개를 찾았습니다. 중괄호 안에는 실제 요청할 때 입력할 경로 변수가 들어갑니다.',rows);
}

const inventoryPattern=/^(?:작업\s*(?:폴더|공간)에서\s*([a-z][\w]{0,47})\s*(?:관련|의)?\s*(?:(SQL|서비스|컨트롤러|콘트롤러)\s*)?파일\s*(?:등록\s*)?상태(?:를)?\s*(?:보여|확인해|알려)\s*(?:줘|주세요)?|(?:show|check) workspace (?:file status|files) for ([a-z][\w]{0,47})(?: (sql|service|controller))?)$/i;
async function inventory(ctx,m) {
  const key=(m[1]||m[3]).toLowerCase().replace(/_/g,'');
  const filter=(m[2]||m[4])?.toLowerCase();
  const state=await service(ctx,'WorkspaceLoadService').list();
  const rows=[];
  for(const [type,aliases] of [['controllers',['컨트롤러','콘트롤러','controller']],['services',['서비스','service']],['sql',['sql']]]) {
    if(filter&&!aliases.includes(filter))continue;
    for(const f of asArray(state[type])){
      if(!f.file||!isWorkspaceFile(f.file)||codeName(f.name)==='—')continue;
      const base=f.name.toLowerCase().replace(/_/g,'');
      if(base!==key&&base!==(key+({controllers:'controller',services:'service',sql:''})[type]))continue;
      rows.push({구분:aliases[0],이름:f.name,등록:f.loaded?'등록됨':'미등록'});
    }
  }
  return summary('작업 폴더에서 해당 이름과 일치하는 파일 '+rows.length+'개를 확인했습니다. 파일 경로와 내용은 제외합니다.',rows);
}

const renamePattern=/^(?:시나리오\s+(sc_[a-f0-9]{10})(?:의)?\s*(?:이름|제목)(?:을|를)?\s*["“']([가-힣a-z0-9 _-]{1,40})["”'](?:으)?로\s*(?:변경해|바꿔|수정해)\s*(?:줘|주세요)?|rename scenario (sc_[a-f0-9]{10}) to ["“']([가-힣a-z0-9 _-]{1,40})["”'])$/i;
async function renameScenario(ctx,approved) {
  check(ctx,['ScenarioController','save']);
  const m=renamePattern.exec(parseText(ctx.text));
  if(!m)fail('시나리오 번호와 새 이름을 따옴표로 지정합니다.');
  const id=m[1]||m[3],name=(m[2]||m[4]).trim();
  if(!name||sensitive.test(name)||!/[가-힣a-z0-9]/i.test(name))fail('업무 이름을 40자 이내로 입력하고 개인정보나 인증값은 제외합니다.');
  let snapshot;
  try{snapshot=scenarioSnapshot(id);}catch{conflict('시나리오 파일 형식과 작업 폴더를 확인합니다.');}
  const {file,scenario}=snapshot;
  if(!scenario||!isWorkspaceFile(file))fail('작업 폴더에 저장한 시나리오 번호를 확인합니다.',404);
  if(scenario.name===name)conflict('같은 이름으로 저장되어 있습니다.');
  const spec={id,name},fingerprint=digest([spec,snapshot.fingerprint]);
  const rows=[{번호:id,새이름:name,기존단계:scenario.steps.length}];
  if(!approved)return {spec,fingerprint,rows,message:'승인하면 이름만 바꿉니다. 기존 요청과 변수는 유지하며 실행하지 않습니다.'};
  if(fingerprint!==approved.fingerprint||digest(spec)!==digest(approved.spec))
    conflict('검토 중 시나리오가 변경되었습니다. 다시 확인합니다.');
  const next={...scenario,name};
  check(ctx,['ScenarioController','save']);
  try{
    const saved=saveScenarioDocument(next,snapshot.fingerprint);
    const after=scenarioSnapshot(id);
    if(after.file!==file||digest(after.scenario)!==digest(saved.scenario))throw Error();
  }catch{conflict('시나리오 저장 결과를 확인하지 못했습니다. 편집기에서 현재 내용을 확인합니다.');}
  return {rows,message:'시나리오 이름을 변경하고 저장한 내용을 확인했습니다. 요청은 보내지 않았습니다.'};
}

const loadPattern=/^(?:([a-z][a-z0-9_]{0,47})\s*(?:업무\s*)?API\s*(?:생성\s*)?(?:파일|묶음)(?:을|를)?\s*(?:다시\s*등록해|재등록해|다시\s*올려)\s*(?:줘|주세요)?|reload (?:the )?generated API (?:files|bundle) for ([a-z][a-z0-9_]{0,47}))$/i;
function loadingAllowed(){
  const agent=getAgent();
  return agent.isActive()&&agent.status().enabled===false;
}
function loadGuard(ctx) {
  check(ctx,['WorkspaceLoadController','loadOne']);
  if(!loadingAllowed())conflict('단독 서버에서만 업무 API를 재등록합니다.');
}
async function reload(ctx,approved) {
  loadGuard(ctx);
  const m=loadPattern.exec(parseText(ctx.text));
  if(!m)fail('재등록할 업무 API의 테이블 이름을 입력합니다.');
  const table=m[1]||m[2];
  try{
    const original=getManagedCrud(table,await tableInfo(table));
    if(!original?.actions?.length)conflict('작업실에서 생성한 기존 업무 API만 재등록합니다.');
    // Never invoke the generic folder loader. Require the complete original
    // generator output, matching table and schema, no DDL and unchanged files.
    const preview=await inspectCrudBundle(original,{signal:ctx.signal});
    if(!preview.managed||preview.files.length!==5||preview.files.some(f=>f.change!=='reuse')||preview.additions?.length)
      conflict('생성 당시의 SQL과 소스가 모두 필요합니다. 직접 편집한 파일은 재등록하지 않습니다.');
    const spec={table},live=listRegisteredControllers().filter(c=>c.basePath===preview.basePath);
    const fingerprint=digest([preview.manifest,preview.fingerprint,live]);
    const rows=[{주소:preview.basePath,요청수:preview.routes.length,접근:original.access==='public'?'공개':'인증 필요',
      작업:'SQL, 서비스, 컨트롤러 재등록'}];
    loadGuard(ctx);
    if(!approved)return {spec,fingerprint,rows,message:'기존 생성 파일과 테이블 구조를 확인했습니다. 승인하면 이 업무 API만 재등록합니다.'};
    if(approved.fingerprint!==fingerprint||digest(spec)!==digest(approved.spec))
      conflict('검토 중 파일이나 등록 상태가 변경되었습니다.');
    const published=await applyCrud(original,{expected:preview,bundleManifest:preview.manifest,
      signal:ctx.signal,checkPolicy:()=>loadGuard(ctx)});
    if(!published.registered)conflict('업무 API의 등록 상태를 확인합니다.');
    return {rows,message:'생성 원본을 재등록하고 요청 주소와 권한을 확인했습니다.'};
  }catch(error){
    ctx.signal?.throwIfAborted();
    if(error.studio)throw error;
    fail('배포된 API를 다시 등록할 수 없습니다. 작업 폴더와 DB 상태를 확인합니다.',503);
  }
}

export const content=[
  read('screenDetails','화면 프로젝트 상세','화면 프로젝트 1번의 구성을 보여 줘','Show details for screen project 1',
    titlePattern,['ScreenProjectController','get'],projectDetails),
  read('screenWidgets','화면 위젯과 연결','화면 프로젝트 1번의 1번 화면 위젯을 보여 줘','List widgets in screen 1 of project 1',
    widgetPattern,['ScreenProjectController','get'],widgets),
  read('openApi','OpenAPI 경로 검색','OpenAPI에서 /api/product 경로를 보여 줘','Show OpenAPI paths for /api/product',
    openPattern,['OpenApiController','spec'],operationList),
  read('fileState','업무 파일별 등록 상태','작업 폴더에서 product 관련 파일 상태를 확인해 줘','Show workspace files for product',
    inventoryPattern,['WorkspaceLoadController','files'],inventory),
  Object.freeze({id:'operational.renameScenario',label:'시나리오 이름 바꾸기',example:'시나리오 sc_1234567890 이름을 "상품 목록"으로 바꿔 줘',
    exampleEn:'Rename scenario sc_1234567890 to "Products"',match:t=>renamePattern.test(parseText(t)),reviewRequired:true,
    inspect:ctx=>renameScenario(ctx),apply:(ctx,approved)=>renameScenario(ctx,approved)}),
  Object.freeze({id:'operational.reload',label:'생성 원본으로 업무 API 재등록',example:'product 업무 API 파일을 다시 등록해 줘',
    exampleEn:'Reload generated API files for product',match:t=>loadPattern.test(parseText(t)),reviewRequired:true,
    available:loadingAllowed,inspect:ctx=>reload(ctx),apply:(ctx,approved)=>reload(ctx,approved)})
];
