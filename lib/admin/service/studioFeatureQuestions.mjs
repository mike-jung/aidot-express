import config from '../../../src/config/index.js';
import {getVersion} from '../../../src/util/version.js';
import {getFeatureSettings} from '../../../src/core/featureSwitches.mjs';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {guard} from './studioObserveShared.mjs';
import {studioTools,licensedStudio} from './studioAccess.mjs';
import {actions as navigation} from './studioNavigation.mjs';
import {settingCommand} from './studioSettingsIntent.mjs';
import {fail} from './studioCrudSchema.mjs';

// Only fixed feature names are parsed. Live flags come from the same service
// as Feature settings; descriptions never include env names or saved values.
const flags=[
  ['aiAssistantEnabled',/AI *작업실|AI studio/i,'AI Studio','Chat and tools are available. A local model must be installed separately.'],
  ['traceSampleGet',/익명 *조회|anonymous GET/i,'Anonymous GET tracing','Record fast anonymous reads when tracing is on.'],
  ['trace',/요청 *추적|트레이스|request tracing/i,'Request tracing','Save request processing steps to the database.'],
  ['logScanWorker',/로그 *검색 *(?:분리|워커)|log (?:search|scan) worker/i,'Log search worker','Search logs on a separate worker thread.'],
  ['logAdmin',/관리자 *로그|admin logs?/i,'Admin logs','Record admin requests and service diagnostics.'],
  ['logSql',/SQL *로그|SQL logs?/i,'SQL logs','Write SQL execution logs to a separate file.'],
  ['logInternal',/내부 *진단 *로그|internal logs?/i,'Internal logs','Record internal server diagnostics.'],
  ['autoInstall',/의존성 *자동 *설치|auto[- ]install/i,'Automatic dependencies','Install dependencies when starting from source.'],
  ['autoBuild',/콘솔 *자동 *빌드|auto[- ]build/i,'Automatic console build','Rebuild the console when starting from source.'],
  ['watchdog',/서버 *응답 *감시|생존 *감시|watchdog/i,'Watchdog','Check whether the server responds.'],
  ['restartOnExit',/비정상 *종료 *시 *재시작|restart on exit/i,'Restart on exit','Restart after an unexpected exit within the configured limits.'],
  ['ha',/이중화|고가용성|\bHA\b|high availability/i,'High availability','The menu switch does not change server roles or replication.'],
  ['backup',/백업|backup/i,'Backup and restore','Show the backup menu. Restoring data requires a separate review.'],
  ['secureColumns',/(?:DB|컬럼|칼럼) *암호화|column encryption/i,'Column encryption','Show policy management. Existing policies stay in effect.'],
  ['mciGenerator',/EAI|외부 *(?:인터페이스|미들웨어)|external middleware/i,'EAI integration','Generate controllers from message definitions.'],
  ['remoteSupport',/원격 *지원|remote support/i,'Remote support','Share a screen over HTTPS with local approval.'],
  ['bxp',/\bBXP\b/i,'BXP transport','Use BXP on the HTTPS port for selected APIs or all APIs.'],
];
const builtin=[
  ['screen',/화면 *디자이너|screen designer|\bReact(?:\.js)?\b|\bVue(?:\.js)? *3?\b/i,'screen_designer','screen-projects','화면 디자이너','Screen designer',
    'Vue 3가 기본입니다. React를 선택해 화면 코드를 만들 수도 있습니다.','Vue 3 is the default. You can also export React code.'],
  ['events',/실시간 *(?:알림|갱신)|\bSSE\b|server.sent events|real.time notifications/i,'transfer',null,'실시간 알림(SSE)','Live updates (SSE)',
    '작업실에서 만든 컨트롤러에 알림을 추가하고 화면에서 구독하면 변경 시 목록을 다시 조회합니다. API마다 설정합니다.',
    'Enable events on a Studio-generated controller, then subscribe from the screen to reload the list on changes. Each API needs its own setup.'],
  ['files',/파일 *(?:전송|업로드)|이미지 *업로드|multipart|file (?:transfer|uploads?)/i,'transfer',null,'파일 전송','File transfer',
    '작업실에서 만든 컨트롤러에 이미지 업로드와 다운로드를 추가합니다. 업로드에는 multipart를 사용합니다.',
    'Add multipart image uploads and downloads to a Studio-generated controller.'],
  ['crud',/CRUD|(?:컨트롤러|콘트롤러|업무 *API) *(?:자동 *)?생성|controller generation/i,'controller','controllers','업무 API 생성','API generation',
    '업무 테이블에 맞는 SQL, 서비스와 컨트롤러를 생성합니다.','Build SQL, a service and a controller for a business table.'],
  ['tester',/API *(?:테스트|테스터)|API test(?:ing|er)?/i,'api_test','api-tester','API 테스트','API testing',
    '등록한 업무 API에 요청을 보내고 응답을 확인합니다. 브라우저의 컬렉션은 해당 브라우저에서 확인합니다.',
    'Send requests to registered APIs. Saved browser collections stay in that browser.'],
  ['scenario',/시나리오|scenarios?/i,'console','scenarios','시나리오 테스트','Scenario tests',
    '저장한 표준 GET 조회를 승인 후 최대 6단계까지 순서대로 실행합니다.',
    'After approval, run up to six saved standard GET steps in order.'],
  ['monitor',/모니터링|monitoring/i,'console','monitoring','서버 모니터링','Monitoring',
    '부하와 응답 시간, 경보 기준을 조회합니다.','Inspect server load, response times and alert thresholds.'],
  ['logs',/로그 *검색|log search/i,'console','logs','로그 검색','Log search',
    '권한이 있는 계정으로 요청 번호별 로그를 요약합니다.','Summarize logs by request ID with the required permission.'],
  ['identity',/패스키|다중 *인증|MFA|passkeys?/i,'console','security','패스키와 MFA','Passkeys and MFA',
    '보안 인증 모드와 본인 확인이 필요합니다. 패스키 등록은 지원 기기와 보안 연결이 필요합니다.',
    'Requires secure identity mode and verification. Registering passkeys also needs a compatible device and a secure context.'],
];
const definition=[...flags,...builtin];
function question(text){
  if(typeof text!=='string'||!text||text.length>180||/[\n\r;:=]|\/api\/|비밀번호|토큰|비밀|다른 *서버|다른 *PC|원격 *서버|컨트롤러에서|API에서|프로젝트|\b(?:secret|password|token|project|remote server)\b/i.test(text))return;
  const t=text.trim().replace(/\s+/g,' ');
  if(settingCommand(t)||/지원\s*세션|support session|바꿔|변경해|추가해|수정해|만들어|등록해|설치해|확인한 *뒤|설정해|지워|저장해|삭제|실행해|전환해|재시작해|켜 *줘|꺼 *줘|활성화해|비활성화해|방법|어떻게|예시|설명해|열어|계획만|하지 *마|\b(?:enable|disable|turn|change|set|create|delete|modify|install|configure|open|run|how|example|explain|please do not)\b/i.test(t))return;
  if(!/(?:[?？]|알려|보여|확인|뭐|얼마|무엇|지원해|있어|가능해|\b(?:can|what|which|list|show|tell|do|does|is|are|check)\b)/i.test(t))return;
  const specific=definition.find(([,pattern])=>pattern.test(t));
  if(!specific&&!/기능|features?/i.test(t)&&/버전|에디션|\b(?:edition|version)\b/i.test(t)&&!/(?:Node|MariaDB|MySQL|SQLite|DB|데이터베이스|모델|Gemma|Ollama|브라우저|콘솔|SDK|API|React|Vue|루트|업데이트|최신|latest|upgrade|release|database|browser|model)/i.test(t))return 'version';
  if(specific&&/(?:지원|가능|쓸 *수|사용할 *수|이용할 *수|제공해|켜져|활성화되어|활성화돼|기능.*(?:상태|사용 *중)|\b(?:available|support(?:ed|s)?|enabled|capable|can (?:I|we|this|the))\b)/i.test(t))return specific[0];
  if(!specific&&/(?:어떤|무슨|지원하는|사용 *가능한|쓸 *수 *있는|이용 *가능한|사용할 *수 *있는) *기능|기능.*(?:사용할 *수|쓸 *수|가능해|지원해)|\b(?:what|which|available|supported) (?:product )?features\b|\bfeatures (?:can|are|available|supported)\b/i.test(t))return 'inventory';
}

function version(en){
  const raw=getVersion();
  const v=typeof raw==='string'&&/^\d+\.\d+\.\d+(?:-[a-z0-9.-]{1,32})?$/i.test(raw)?raw:'—';
  const edition=licensedStudio()?'Enterprise':'Public';
  const auth=config.identity?.enabled===true?(en?'Secure':'보안 인증'):(en?'Standard':'일반 인증');
  return {message:en?'This server runs Aidot Express '+v+' ('+edition+').':'현재 서버는 Aidot Express '+v+' '+edition+' 에디션으로 실행 중입니다.',
    rows:[en?{Version:v,Edition:edition,Authentication:auth}:{버전:v,에디션:edition,인증방식:auth}]};
}
function feature(ctx,key){
  guard(ctx);
  const en=ctx.req?.body?.locale==='en'||!/[가-힣]/.test(ctx.text);
  const say=(ko,english)=>en?english:ko;
  if(key==='version')return version(en);
  assertAdminOperation('ConfigController','featureSettings');
  const tools=studioTools(ctx.req);
  const visible=id=>navigation.some(item=>item.id==='open.'+id&&item.available());
  const inventory=key==='inventory';
  const rows=[];
  const add=(name,state,detail)=>rows.push(en?{Feature:name,Status:state,Details:detail}:{기능:name,상태:state,설명:detail});
  const available=say('사용 가능','Available'),unavailable=say('사용 불가','Unavailable');
  for(const [id,,tool,page,ko,name,description,english] of builtin){
    if(!inventory&&id!==key)continue;
    const allowed=tools.includes(tool)&&(!page||visible(page))&&(id!=='identity'||config.identity?.enabled===true);
    if(!allowed&&inventory)continue;
    add(say(ko,name),allowed?available:unavailable,allowed||id==='identity'?say(description,english):
      say('현재 계정에서 사용할 수 없습니다.','This account does not have access.'));
  }
  if(inventory||flags.some(([id])=>id===key)){
    let state;
    try{state=getFeatureSettings();}
    catch{fail(say('기능 설정을 읽을 수 없습니다.','Could not read feature settings.'),503);}
    const entitled=licensedStudio();
    for(const f of state.items){
      if(!inventory&&f.key!==key)continue;
      const item=flags.find(([id])=>id===f.key);
      if(!item||f.scope==='enterprise'&&!entitled||f.key.startsWith('log')&&!visible('logs'))continue;
      const enabled=f.effective&&(f.key!=='traceSampleGet'||state.effective.trace);
      const pending=state.pendingRestart.includes(f.key);
      const menu=['ha','backup','secureColumns'].includes(f.key);
      let status=enabled?(menu?say('메뉴 켜짐','Menu on'):say('켜짐','On')):(menu?say('메뉴 꺼짐','Menu off'):say('꺼짐','Off'));
      if(pending)status+=say(' · 재시작 필요',' · Restart required');
      let detail=say(f.description,item[3]);
      if(f.key==='aiAssistantEnabled')detail=say('메뉴와 대화를 사용할 수 있습니다. 로컬 모델은 별도로 설치합니다.',item[3]);
      if(f.scope==='enterprise'&&!tools.includes('enterprise_ops')&&['backup','ha','secureColumns'].includes(f.key))
        detail+=say(' 현재 계정에는 AI 운영 도구가 허용되지 않았습니다.',' AI operations are unavailable to this account.');
      add(say(f.label,item[2]),status,detail);
    }
  }
  if(!rows.length)return {message:say('현재 에디션과 실행 환경에서 이 기능은 제공되지 않습니다.','This feature is unavailable in the current edition or runtime.'),rows};
  const first=rows[0];
  return {message:inventory?version(en).message+say(' 현재 계정의 기능과 이 서버의 실행 설정을 함께 표시합니다.',' These are the features for your account and the current server settings.'):
    (en?first.Feature+' — '+first.Status+'. '+first.Details:first.기능+' · '+first.상태+'. '+first.설명),rows};
}

export const actions=[{
  id:'inspect.feature',label:'지금 사용할 수 있는 기능과 버전',
  example:'이 서버에서 어떤 기능을 사용할 수 있어?',exampleEn:'Which features are available on this server?',
  match:text=>!!question(text),
  async run(ctx){
    const key=question(ctx.text);
    if(!key)fail('확인할 기능이나 현재 제품 버전을 지정합니다.',400);
    return feature(ctx,key);
  }
}];
