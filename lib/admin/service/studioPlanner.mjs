import {validateProposal} from './studioProposal.mjs';
import {pageIntent,pageTarget,pageWord,stripPagedQuery} from './studioPagination.mjs';
// AI Studio agents produce declarative arguments. No model output is SQL or executable source.
import {assertEnabled, options, installedModels} from './studioChat.mjs';
import {ollamaFetch} from './ollamaEndpoint.mjs';

const fieldSchema = {
  type:'object', additionalProperties:false, required:['name','type'],
  properties:{name:{type:'string'},type:{type:'string',enum:['varchar','int','text','date','datetime']},
    required:{type:'boolean'},length:{type:'integer'}}
};
const table={type:'string',description:'Business table identifier, lowercase SQL name, not a schema'};
const access={type:'string',enum:['auth','public'],description:'auth unless the user explicitly requests public access'};
const endpoint={type:'string',description:'Only the local registered /api/... path. Never a host, token, or URL.'};
export const actions = ['list','get','create','update','delete'];
const columns={type:'array',items:fieldSchema,description:'User columns only. Omit id. For revisions include existing fields.'};
const definition=(name,description,properties,required=[])=>({type:'function',function:{name,description,
  parameters:{type:'object',properties,required,additionalProperties:false}}});
import {screenEditTool} from './studioScreenEdit.mjs';
import {sourceEditTool} from './studioSourceEdit.mjs';
import {transferTool} from './studioTransfer.mjs';
export function toolCatalog(allowed,extra=[]) {
  const result=[...extra,screenEditTool,sourceEditTool,transferTool,
    definition('db','Inspect the business database, count records, or plan a new table and additive changes. Use this before creating a controller.',
      {operation:{type:'string',enum:['list','describe','count','prepare']},table,fields:columns},['operation']),
    definition('controller','Build or revise SQL, service, controller and REST endpoints from a table. Use all five operations for CRUD.',
      {table,fields:columns,actions:{type:'array',items:{type:'string',enum:actions}},access},['table']),
    definition('api_test','Propose a test of a registered API. Use GET for a list and POST only to register a record explicitly supplied in this instruction.',
      {method:{type:'string',enum:['GET','POST']},path:endpoint,
        body:{type:'object',description:'Only literal record fields supplied by the user. Never invent values, headers or authentication.'}},['method','path']),
    definition('screen_designer','Plan a list screen displaying the registered API response. Use Vue 3 unless React is explicitly requested.',
      {path:endpoint,title:{type:'string'},framework:{type:'string',enum:['vue3','react']}},['path']),
    definition('eai_controller','Generate a controller from the attached or previously analyzed interface definition. No SQL.',
      {basePath:{type:'string'},controllerName:{type:'string'},access})
  ];
  return result.filter(t=>allowed.includes(t.function.name));
}

export async function askPlanner(text, previous, allowed, signal,extra=[]) {
  assertEnabled();
  const config=options();
  const models=await installedModels(config);
  if(!models.includes(config.model)&&!models.includes(config.model+':latest'))throw Error('Unavailable model');
  // Only pass the current instruction and non-sensitive fields. Never pass a workbook,
  // API responses, sample rows, source code, stored credentials or the chat transcript.
  const state=previous && {table:previous.table,fields:previous.fields,actions:previous.actions,
    access:previous.access,basePath:previous.basePath};
  const messages=[{role:'system',content:'Choose one or more provided planning tools. This is a Korean development console. '+
    'DB and controller together require a table and the controller. name is varchar(100), price int, memo optional varchar(255). '+
    'Use the identifiers provided. Convert Korean labels into short lowercase English identifiers. Preserve unspecified previous fields. Never approve, execute or write code.'},
    {role:'user',content:JSON.stringify({previous:state,instruction:text})}];
  const response=await ollamaFetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.any([signal,AbortSignal.timeout(40000)]),
    body:JSON.stringify({model:config.model,stream:false,think:false,tools:toolCatalog(allowed,extra),messages,
      options:{temperature:0,num_predict:650,num_ctx:4096}})},config.url);
  if(!response.ok){await response.body?.cancel(); throw Error('Model did not accept tools');}
  let size=0;const chunks=[];
  for await(const buf of response.body){
    if((size+=buf.length)>65536)throw Error('Planner response too large');
    chunks.push(buf);
  }
  const result=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  return validateProposal(result,toolCatalog(allowed,extra));
}
const id=/^[a-z][a-z0-9_]{0,47}$/;
const protectedName=/^(?:admin(?:_|$)|aidot(?:_|$)|sqlite_|information_schema|mysql$|performance_schema|sys$|system_|__|password|token|grant$|select$|create$|alter$|drop$|delete$|insert$|update$|where$|from$|table$|database$|user$|db$|api$|constructor$|prototype$)/;
export const suitable=name=>typeof name==='string'&&id.test(name)&&!protectedName.test(name);
export function reject(message,status=400){throw Object.assign(new Error(message),{status,studio:true});}
export function fieldFor(name, raw={}) {
  if(!suitable(name)||name==='id')reject('열 이름은 영문 소문자로 시작하는 간단한 이름을 사용합니다. id는 자동으로 추가됩니다.');
  let type=raw.type??(/^(?:price|quantity|amount|stock|age|count|qty|cost|sort_order)$/.test(name)?'int':'varchar');
  if(!['varchar','int','text','date','datetime'].includes(type))reject('열 자료형을 확인합니다.');
  const field={name,type,required:typeof raw.required==='boolean'?raw.required:!['memo','note','description','remark'].includes(name)};
  if(type==='varchar'){
    const len=raw.length??(name==='name'?100:255);
    if(!Number.isInteger(len)||len<1||len>4000)reject('문자열 길이는 1~4000 사이로 지정합니다.');
    field.length=len;
  }
  return field;
}
const nameWord='([a-z][a-z0-9_]{0,47})';
const skip=new Set((
  'a an the for to by of in on with without as from into and or that this it its also then such each will can '+
  'you please want need should do only true false same another existing current new all full named called '+
  'add insert make build create generate define initialize change rename edit revise modify remove drop alter '+
  'select where allow restrict expose show support use using include set turn require requires enforce '+
  'id api db eai crud sql rest restful get post put patch delete update list read readonly createonly '+
  'mysql mariadb database databases schema table tables columns column fields field data row rows file value '+
  'pk primary key auto increment auto_increment autoincrement unique default type int integer bigint unsigned '+
  'varchar string text datetime date null not optional nullable required length count parameter parameters '+
  'controller controllers service services route routes endpoint endpoints path http https public private auth '+
  'corresponding matching related associated standard both including regenerate refresh together too now again '+
  'access login authentication authenticated react vue vue3 screen page how many detail details back full'
).split(' '));
const first=(v,...p)=>p.map(t=>v.match(t)?.[1]).find(n=>n&&!skip.has(n));
export function tableName(text){
  const x=text.toLowerCase().replace(/[`'"]/g,' ');
  return first(x,/\b([a-z][a-z0-9_]*)\s+(?:service\s+and\s+controller|controller\s+and\s+service)\b/,
    new RegExp('(?:^|[^a-z0-9_])'+nameWord+'\\s*(?:(?:이?라는|이?란|이?라고)(?:\\s*이름의?)?|이름의?|이름으로)?\\s*(?:테이블|컨트롤러|콘트롤러|table\\b|controller\\b|api\\b|crud\\b)'),
    /[（(]\s*([a-z][a-z0-9_]*)\s*[）)]\s*(?:테이블|컨트롤러|콘트롤러)/,
    /(?:테이블명|테이블\s*이름|테이블|table|controller)\s*(?:은|는|을|를|named|called)?(?:\s*[:=]\s*|\s+)([a-z][a-z0-9_]*)/,
    /(?:\bdescribe\b|\bfor\b|\bfrom\b|\bhow many rows in\b)\s+([a-z][a-z0-9_]*)\b/,
    /(?:^|\s)([a-z][a-z0-9_]*)\s*(?:의|에|에서|을|를|이|가|로|으로|에다가)\s*(?:새|조회|수정|추가|메모|컬럼|열|이름|데이터|가격|등록|목록|구조|스키마|테이블|api|컨트롤러|콘트롤러|몇|건수|보여|만들|생성|저장|필드|[a-z])/,
    /(?:^|\s)([a-z][a-z0-9_]*)\s*[(（]/, /(?:^|\s)([a-z][a-z0-9_]*)\s+(?:목록|구조|몇 건|건수|조회|등록|서비스|service\b)/);
}
const labels={이름:'name',제품명:'name',상품명:'name',간식명:'name',가격:'price',단가:'price',메모:'memo',수량:'quantity',재고:'stock',설명:'description',분류:'category',종류:'category',이메일:'email',제목:'title'};
export const eaiText=t=>/(?:\b(?:eai|mci)\b|eai|전문\s*(?:정의|연동|으로|파일)|외부\s*(?:미들웨어|인터페이스)|인터페이스\s*정의서)/i.test(t);
export const asksChange=t=>/(?:생성|만들|만드|수정|추가|변경|조정|바꿔|바꾸|붙여|넣어|구성|제작|등록해|연결해|개발|열어|작성|고쳐|빼줘|포함|제외|정의|갱신|build|create|update|modify|change|make|add|generate)/i.test(t);
export const explicitApproval=t=>/^(?:(?:네|예|좋아|그대로|계획대로|확인|지금)[, ]*)?(?:적용|실행|진행|승인|저장|확정|반영|시작|apply|confirm|go ahead)(?:해|해줘|해주세요|해 주세요|합니다|할게|하자|한다|줘|해 줘|하세요|해봐|시켜줘|하기)?[.! ]*$/i.test(t.trim());
export const cancellation=t=>/^(?:작업|계획|이전 작업|이번 작업)?\s*(?:취소|중지|멈춰|그만|중단|cancel|stop)(?:해|해줘|해 줘|해주세요|해 주세요|합니다|합니다만)?[.! ]*$/i.test(t.trim());
export function classify(text, prev, file){
  if(file)return 'eai';
  if(cancellation(text))return 'cancel';
  if(explicitApproval(text))return 'apply';
  const page=pageIntent(text,prev);
  if(page)return page==='crud'?'crud':'api_test';
  if(/(?:설명(?:만|해|좀|을\s*해|하|부탁)|차이|예시만|방법|무엇|코드만|(?:만들|실행하|등록하|테스트하|호출하)지\s*마|어떻게\s*하|how to|explain)/i.test(text)&&!/(?:적용하지\s*말고|계획만)/.test(text))return 'chat';
  const context=!!(prev?.spec?.table||prev?.spec?.basePath||prev?.spec?.interfaceId||prev?.spec?.path);
  const screen=/(?:화면|페이지|화면\s*디자이너|\b(?:screen|page|screen designer)\b)/i.test(text);
  if(screen&&(asksChange(text)||/디자인|그려|띄워|보여|표시|display|render|design/i.test(text))||
    (prev?.kind==='screen_designer'&&/(?:리액트|react|vue|뷰\s*3|제목)/i.test(text)))return 'screen_designer';
  const building=/(?:컨트롤러|콘트롤러|테이블|테이블명|필드|컬럼|칼럼|(?:^|\s)열(?:을|이|에)?\s|crud|controller|table)/i.test(text)&&asksChange(text);
  const apiContext=context||eaiText(text)||/api|목록|리스트|\/api\/|\b(?:get|post)\b/i.test(text);
  const detail=/(?:\bid\s*[:=]?\s*\d+|\d+\s*번).{0,12}(?:상세|조회|보여|가져|불러)/i.test(text);
  const registering=/(?:등록(?:해|하|시켜|할|해줘)|저장해|한\s*건.{0,10}추가|입력해|\bpost\b|\b(?:add|create|register)\b.{0,18}\brecord\b)/i.test(text);
  const example=/\d\s*원|\b(?:name|price)\s*[:=]|(?:거기|여기|그곳|이곳)에.{0,80}\b[a-z][a-z0-9_]*\s*[:=]|"[^"]+"\s*:/.test(text);
  if((registering||/추가해/.test(text))&&example&&!/(?:컨트롤러|콘트롤러|컬럼|필드|생성|만들)/.test(text))return 'api_test';
  if(!building&&!/(?:테이블|컬럼|칼럼|구조|건수|몇\s*건|\btables?\b)/i.test(text)&&apiContext&&(
    detail||/(?:테스트|호출|요청해|실행해|전송해|\b(?:test|call|try|fetch|get|post)\b)/i.test(text)||
    (registering&&!/(?:api|컨트롤러|콘트롤러)(?:를|을)?\s*등록/i.test(text))||
    /(?:목록|리스트|전체|데이터).{0,12}(?:조회|보여|가져|확인|불러)|^(?:조회|목록)(?:해|을\s*보여)|\b(?:show|list|get) (?:the )?(?:records|list)\b/i.test(text)
  )&&!/(?:만들|생성|설계|정의|컨트롤러|콘트롤러|전용|기능|수정|crud|create.*api|build.*api)/i.test(text))return 'api_test';
  if(eaiText(text)&&(asksChange(text)||prev?.kind==='eai'||/(전문|정의서|컨트롤러|콘트롤러)/.test(text)))return 'eai';
  if(/(?:테이블|table).{0,8}(?:목록|리스트|전부|뭐가|뭐야|뭐 있어|보여|알려|어떤)|(?:list|show)\s+(?:me\s+)?(?:all\s+)?(?:the\s+)?(?:business\s+|database\s+)?tables|어떤\s*테이블/i.test(text)&&!asksChange(text)&&!tableName(text))return 'list';
  if(/(?:테이블|(?:\bdb\b)|스키마|구조|컬럼|칼럼|몇\s*건|건수|몇개|몇 개|describe|schema|show (?:the )?\w+ (?:fields|columns)|how many|row count)/i.test(text)&&!asksChange(text)&&!/(?:컨트롤러|콘트롤러|api|crud)/i.test(text))return !/구조|열|컬럼|칼럼|스키마|schema|fields|columns/.test(text)&&/몇|건수|count|how many/.test(text)?'count':'describe';
  if(prev?.kind==='eai'&&/(?:controller name|endpoint|path|route|set access|change the url)/i.test(text))return 'eai';
  // Do not interpret an unanswered inspection as a revision of the most
  // recent API. A comparison mentioning POST and PUT must never remove GET.
  if(/비교|알려|설명|궁금|정리해|요약|확인해|보여|어떤|어디|무슨|무엇|\b(?:compare|summarize|what|which|where|explain)\b/i.test(text)&&
    !/만들|생성해|추가해|변경해|수정해|바꿔|계획만|미리\s*보기|\b(?:preview|plan only)\b/i.test(text))
    return 'chat';
  if(prev?.status==='needs_input'&&prev.spec?.table&&(/^[a-z][\w,，\s]+[.!]?$/i.test(text)||/이름|상품명|간식명|가격|메모|수량|재고/.test(text)))return 'build';
  if(prev?.kind==='eai'&&!/테이블|컬럼|칼럼|다른|일반\s*컨트롤러/.test(text)&&/(주소|경로|이름|권한|인증|로그인|공개|경로|컨트롤러|콘트롤러|\/api\/)/.test(text))return 'eai';
  if((prev?.spec?.table&&/(?:길이|필수|선택|조회만|읽기|추가|바꿔|테이블만|수정|열만|공개|로그인|권한|빼|인증|취소|등록만|삭제는|조회\s*전용|제외|변경|생성|컨트롤러|콘트롤러|컬럼|칼럼|목록만|이어서|추가해|read.only|only|optional|required)/i.test(text))||
     /(?:테이블|칼럼|컬럼|컨트롤러|콘트롤러|필드|crud|api|controller|table|스키마|업무\s*기능|등록.{0,8}조회|저장.{0,8}조회)/i.test(text)&&asksChange(text))return 'build';
  return 'chat';
}
export function explicitAccess(text, prior='auth'){
  // Interpret only an explicit access request. The model cannot promote an API.
  if(/(?:비공개|공개.{0,20}(?:아니|말고|하지|취소|해제|금지|않|안\s*(?:되|함|해))|(?:로그인|인증)\s*없이.{0,20}(?:안\s*되|불가|금지|말고|하지|않)|로그인한|인증된|회원만|관리자만|\b(?:private|authenticated)\b|(?:not|no|never)\s+public|require\s+(?:login|auth)|do\s+not)/i.test(text))
    return 'auth';
  const rest=text.replace(/(?:로그인|인증)\s*없이/g,'');
  if(/(?:로그인|인증).{0,12}(?:만|필수|없으?면|안\s*되|필요|의무|사용자|한\s*사람)/.test(rest))
    return 'auth';
  return /(?:공개(?:로|해|하|할|해줘|\s*api)|로그인\s*없이|인증\s*없이|누구나|\bpublic\b|\bwithout (?:login|authentication)\b)/i.test(text)?'public':prior;
}
function requestedActions(text, prior){
  if(/테이블\s*만(?!들|드)|db만|table only|only (?:the )?table|컨트롤러(?:는|를)?\s*(?:나중|제외|빼)/i.test(text))return [];
  // "조회 전용으로 수정해" changes the plan; the verb "수정해" does not request PUT.
  // A restriction also takes precedence over a mention of the previous CRUD API.
  if(/목록(?:\s*조회)?\s*만(?!들)|\blist only\b/i.test(text))return ['list'];
  if(/(?:단건|한\s*건|상세)\s*조회\s*만(?!들)/.test(text))return ['get'];
  if(/(?:조회|읽기)\s*(?:전용|(?:기능|api)?\s*만(?!들))|\bread[ -]?only\b|\bonly (?:get|read)\b|\bget only\b/i.test(text)&&
    !/(?:등록|수정|삭제)\s*(?:과|와|및|이랑|,|\/|·)\s*(?:조회|읽기)/.test(text))return ['list','get'];

  const noDelete=/삭제.{0,8}(?:제외|빼|금지|없|제거|안|하지)|제외.{0,4}삭제|without delete|no delete/i.test(text);
  const noUpdate=/수정.{0,8}(?:제외|빼|금지|없|제거|안|하지)|without update|no update/i.test(text);
  const noCreate=/등록.{0,8}(?:제외|빼|금지|없|제거|안|하지)|without create|no create/i.test(text);
  const full=/crud|전체\s*(?:기능|api)/i.test(text);
  const read=/조회|읽기|목록|\b(?:get|list)\b/i.test(text);
  const write=/(?:등록(?!해|하|할|시켜)|신규\s*저장|\b(?:post|create only)\b)/i.test(text);
  const update=/수정\s*(?:기능|만|api|과|하고|및)|조회.{0,15}수정(?!해|해줘|하자)|\b(?:put|update only)\b/i.test(text);
  const remove=/삭제\s*(?:기능|만|api|및)|조회.{0,20}삭제|\bdelete only\b/i.test(text);
  const ctl=/(api|crud|컨트롤러|콘트롤러|controller|서비스|service)/i.test(text);
  if(!full&&!ctl&&!read&&!write&&!update&&!remove&&!noDelete&&!noUpdate&&!noCreate)return prior?[...prior]:[];
  const chosen=[...(read?['list','get']:[]),...(write?['create']:[]),...(update?['update']:[]),...(remove?['delete']:[])];
  const only=/(?:만(?!들)|\bonly\b)/i.test(text);
  let desired=prior?.length?prior:actions;
  if(full&&!only)desired=actions;
  else if(chosen.length&&(only||(!noDelete&&!noUpdate&&!noCreate))){
    desired=prior&&!only&&/추가|더해|포함|also|add/i.test(text)?
      actions.filter(n=>chosen.includes(n)||prior.includes(n)):chosen;
  }
  return desired.filter(n=>!(n==='delete'&&noDelete||n==='update'&&noUpdate||n==='create'&&noCreate));
}
// Recognize "optional integer units", "선택 정수 컬럼으로 units" and
// "units 정수 선택". Keep modifiers local to a field in a comma-separated list.
function columnModifiers(text,name){
  const m=new RegExp('(?:^|[^a-z0-9_])('+name+')(?![a-z0-9_])','i').exec(text);
  if(!m)return '';
  const end=m.index+m[0].length;
  const left=text.slice(Math.max(0,end-name.length-55),end-name.length);
  const prefix=left.match(/(?:(?:optional|required|nullable|integer|int|text|datetime|date|varchar(?:\(\d+\))?|선택|필수|정수|숫자|문자열?|긴\s*문자|날짜|컬럼|칼럼|필드|열|column|field|으로|로|인|named|called)\s*)+$/i)?.[0]??'';
  const suffix=text.slice(end,end+42).split(/[,，\n]|\band\b/i)[0];
  return [prefix,suffix];
}
export function crudSpec(text, previous, calls=[]){
  const paged=pageIntent(text,{spec:previous})==='crud';
  const ctl=calls.find(q=>q.name==='controller')?.args,db=calls.find(q=>q.name==='db')?.args;
  const addingField=previous?.table&&!/(?:테이블|컨트롤러|콘트롤러|api|table)/i.test(text)&&
    /(?:칼럼|컬럼|필드|추가|선택|필수|길이)/.test(text);
  const primary=addingField&&!paged?undefined:tableName(text);
  const target=paged?pageTarget(text):undefined;
  const name=paged?text.match(/\/api\/([a-z][a-z_0-9]*)\/paged\b/i)?.[1]||
    (target&&!skip.has(target)?target:primary&&!pageWord(primary)?primary:undefined):primary;
  const alias=previous&&text.match(/(?:테이블\s*(?:명|이름)?(?:은|을|는)?\s*|^)([a-z][a-z0-9_]*)\s*(?:로|으로)\s*(?:이름|바꿔|변경|만들|다시)/i)?.[1];
  const table=alias||name||previous?.table||db?.table||ctl?.table;
  if(!suitable(table))reject('테이블 이름을 영문으로 지정합니다. 예를 들어 snack 테이블을 만들고 name, price, memo 열을 추가합니다.');
  const prev=previous?.table===table||alias ? previous : null;
  if(paged&&!/컬럼|칼럼|필드|테이블을\s*만들|\b(?:fields?|columns?|crud)\b/i.test(text)){
    return {table,fields:prev?.fields||[],actions:prev?.actions?.length?prev.actions:['list'],access:explicitAccess(text,prev?.access),pagination:true};
  }
  const base=prev?.fields?.map(a=>({...a}))||[];
  const fields=new Map(base.map(a=>[a.name,a]));
  let ordered=[];
  if(/(?:컬럼|칼럼|필드|열을|테이블|fields?|columns?|table|추가|필수|선택|길이|optional|required|문자|숫자|자[로까]|(?:name|price|memo)\b)/i.test(text)||!prev?.fields?.length){
    const identifiers=text.toLowerCase().replace(/\/api\/\S*/g,'').match(/[a-z][a-z0-9_]*/g)||[];
    ordered=identifiers.filter(n=>n!==table&&n!==prev?.table&&n!==previous?.table&&!skip.has(n)&&suitable(n)&&!n.endsWith('controller')&&
      (!paged||!pageWord(n)&&!/^(?:enable|implement|extend|items|records)$/.test(n)));
    for(const [kor,n]of Object.entries(labels)){
      if(new RegExp(kor+'(?!의?\\s*테이블|[가-힣]*\\s*(?:로|으로)\\s*(?:정해|변경|바꿔))').test(text)&&!(kor==='이름'&&/(?:테이블|이라는|이란|라는|컨트롤러|콘트롤러)\s*이름|이름의|이름으로/.test(text)))ordered.push(n);
    }
  }
  if(!ordered.length&&!prev?.fields?.length&&/컬럼|칼럼|열|필드|fields|columns|저장/i.test(text)){
    for(const a of (db?.fields?.length?db:ctl)?.fields??[]){
      if(a.name==='id')continue;
      const typed=String(a.type).match(/^varchar\((\d+)\)$/i);
      fields.set(a.name,fieldFor(a.name,typed?{...a,type:'varchar',length:Number(typed[1])}:a));
    }
  }
  for(const n of new Set(ordered)){
    const val=fields.get(n)||fieldFor(n);
    const [prefix='',suffix=ordered.length===1?text:'']=columnModifiers(text,n);
    const opt=prefix+' '+suffix;
    const typeHint=opt.replace(/(?:선택|필수|optional|required|nullable|컬럼|칼럼|필드|column|field)\s*/gi,'');
    const lv=opt.match(/(?:varchar\s*\(?\s*|길이\s*(?:를|는)?\s*)(\d+)|(\d+)\s*(?:자|글자)/i);
    if(lv){val.type='varchar';val.length=Number(lv[1]||lv[2]);}
    else if(/^(?:는|은|을|를|:|\s)*(?:integer\b|int\b|정수|숫자)/i.test(typeHint))val.type='int';
    else if(/^(?:는|은|을|를|:|\s)*(?:text\b|긴\s*문자)/i.test(typeHint))val.type='text';
    else if(/^(?:는|은|을|를|:|\s)*datetime\b/i.test(typeHint))val.type='datetime';
    else if(/^(?:는|은|을|를|:|\s)*(?:date\b|날짜)/i.test(typeHint))val.type='date';
    if(/선택|필수\s*(?:해제|아니|아닌)|optional|nullable/i.test(opt))val.required=false;
    else if(/필수|required|not\s+null/i.test(opt))val.required=true;
    fields.set(n,fieldFor(n,val));
  }
  if(ordered.length && /(?:제외|빼\s*줘|빼고|제거)/.test(text)&&!/삭제/.test(text)){
    for(const n of ordered)fields.delete(n);
  }
  if(fields.size>32)reject('한 번에 열을 32개까지 준비합니다.');
  const requested=requestedActions(text,prev?.actions);
  return {table,fields:[...fields.values()],actions:paged&&!requested.length?['list']:requested,access:explicitAccess(text,prev?.access),
    ...(paged||prev?.pagination?{pagination:true}:{})};
}

// Plans refer only to local endpoints. The supervisor resolves the approved source
// and checks the actual registered method; model-supplied addresses never redirect it.
export function endpointFor(text,previous) {
  const paging=pageIntent(text,{spec:previous});
  if(paging)text=stripPagedQuery(text);
  const value=text.replace(/["'“”]/g,' ');
  if(/:\/\/|\/\/|\/api\/[^\s가-힣]*[?#%\\]/i.test(value))
    reject('이 서버에서 등록한 /api/ 요청 주소만 사용할 수 있습니다.');
  const paths=new Set((value.match(/\/api\/[a-zA-Z0-9_./-]+/g)||[]).map(s=>s.replace(/[./]$/,'')));
  if(paths.size>1)reject('요청할 API 주소를 한 개만 지정합니다.');
  const [explicit]=paths;
  const named=[paging&&pageTarget(text),tableName(text),
    ...[...value.matchAll(/\b([a-z][a-z0-9_]+)\s+(?:목록|리스트|화면|list\b|screen\b|page\b)/ig)].map(m=>m[1].toLowerCase())]
    .find(n=>n&&!skip.has(n)&&(!paging||!pageWord(n)));
  // A source edit carries a workspace-relative file path. Only APIs are targets.
  const prior=previous?.basePath||(previous?.table?'/api/'+previous.table:
    /^\/api\//.test(previous?.path||'')?previous.path:null);
  const table=named&&suitable(named)&&!skip.has(named)?named:null;
  const alias=/(간식|제품)\s*(?:목록|컨트롤러|테이블|API|리스트|화면)/i.exec(text)?.[1];
  const path=explicit||(table&&table!==previous?.table?'/api/'+table:null)||
    (alias==='간식'?'/api/snack':alias==='제품'?'/api/product':null)||prior||
    (/간식/.test(text)?'/api/snack':/제품/.test(text)?'/api/product':null);
  if(!path||path.length>160||!/^\/api\/[a-z][\w-]*(?:\/[\w-]+){0,7}$/i.test(path))
    reject('먼저 업무 API를 등록하거나 /api/snack처럼 등록된 요청 주소를 지정합니다.');
  return path;
}

const isRecord=v=>v!=null&&typeof v==='object'&&!Array.isArray(v);
const fieldValue=v=>v===null||typeof v==='string'&&v.length<=4000||Number.isFinite(v)||typeof v==='boolean';
const businessKey=k=>suitable(k)&&!/(?:token|password|passwd|secret|private_?key|api_?key|authorization|credential)/i.test(k);
function readRecord(text,previous,calls){
  const body={};
  const fields=previous?.fields?.length?previous.fields:[fieldFor('name'),fieldFor('price'),fieldFor('memo')];
  const allowed=new Set(fields.map(f=>f.name).filter(businessKey));
  const json=text.match(/\{[\s\S]*\}/)?.[0];
  if(json){
    if(/(?:^|[\s,，])[\w가-힣-]+\s*[:=]/.test(text.replace(json,' ')))
      reject('JSON과 개별 항목을 섞지 않고 한 가지 방식으로 입력합니다.');
    let value;
    try{value=JSON.parse(json);}catch{reject('등록할 JSON 객체의 이름과 값을 확인합니다.');}
    if(!isRecord(value)||Object.keys(value).length>32)reject('한 번에 한 건만 등록할 수 있습니다.');
    // The API only accepts flat records. JSON.parse folds duplicate keys,
    // including escaped spellings, so count the key tokens before writing.
    const keys=[...json.matchAll(/"(?:\\.|[^"\\])*"\s*(:?)/g)].filter(m=>m[1]);
    if(keys.length!==Object.keys(value).length)reject('등록할 JSON은 중복 없는 단일 객체로 입력합니다.');
    for(const [key,val]of Object.entries(value)){
      if(!allowed.has(key)||!fieldValue(val)) reject('등록할 업무 열과 값의 형식을 확인합니다.');
      body[key]=val;
    }
  }else{
    // Read explicit assignments first. The final action verb is never part of a value.
    const s=text.replace(/\s*(?:으로|로)?\s*(?:등록|저장|추가|입력)(?:해|하|시켜)\s*(?:줘|주세요|주십시오|세요|자)?[.!\s]*$/,'')
      .replace(/"(?:\\.|[^"\\])*"|“[^”]*”|'[^']*'|(\d),(?=\d{3}(?:\D|$))/g,(all,n)=>n||all).trim();
    // Quoted values are data, never a second assignment. Keep the offsets
    // intact so the original string, including spaces, can be recovered.
    const masked=s.replace(/"(?:\\.|[^"\\])*"|“[^”]*”|'[^']*'/g,m=>'#'.repeat(m.length));
    const explicit=new Set();
    for(const [,name] of masked.matchAll(/(?:^|[\s,，])([a-z_][a-z0-9_-]*|[가-힣]+)\s*[:=]/ig)){
      const key=Object.hasOwn(labels,name)?labels[name]:name.toLowerCase();
      if(!allowed.has(key))reject('등록할 업무 열 이름을 확인합니다. 정의되지 않은 항목은 보낼 수 없습니다.');
      if(explicit.has(key))reject('같은 업무 열의 값을 두 번 지정할 수 없습니다.');
      explicit.add(key);
    }
    for(const field of fields){
      const key=field.name;
      if(!allowed.has(key))continue;
      const words=[key,...Object.keys(labels).filter(label=>labels[label]===key)];
      const prefix='(?:^|[\\s,，])(?:'+words.join('|')+')(?:\\s*[:=]\\s*|(?:은|는|을|를|이|가)\\s*|\\s+)';
      // A period is punctuation only at the end of the sentence. Never
      // let a proposed tool argument turn an explicit decimal into a prefix.
      if(field.type==='int'&&new RegExp(prefix+'-?\\d+[.,，]\\d','i').test(masked))
        reject(key+' 항목에 소수점 없는 정수를 입력합니다.');
      const pattern=field.type==='int'?'(-?\\d+)(?=원|\\s|[,，]|[.!。！]?$)':'(?:"([^"]*)"|“([^”]*)”|\\x27([^\\x27]*)\\x27|([^\\s,，]+))';
      const matches=[...s.matchAll(new RegExp(prefix+pattern,'ig'))].filter(m=>masked[m.index]!=='#');
      if(matches.length>1)reject('같은 업무 열의 값을 두 번 지정할 수 없습니다.');
      const match=matches[0];
      if(match){
        const value=match.slice(1).find(v=>v!==undefined);
        body[key]=field.type==='int'?Number(value):value;
      }
    }
    if([...explicit].some(k=>!Object.hasOwn(body,k)))reject('명시한 항목의 값과 자료형을 확인합니다.');
    const price=masked.match(/(?:^|\s)(-?\d+)\s*원/);
    if(price&&allowed.has('price'))body.price??=Number(price[1]);
    if(price&&allowed.has('name')&&!Object.hasOwn(body,'name')){
      const name=s.slice(0,price.index).trim().replace(/^.*(?:테이블에|목록에|API에|데이터로|\/api\/[\w/-]+(?:에|로)?)\s*/i,'')
        .replace(/^(?:거기|여기|그곳|이곳)에(?:도|는)?\s+/,'')
        .replace(/(?:을|를)$/,'').replace(/^["'“]|["'”]$/g,'').trim();
      if(name&&!/(?:^|[\s,])(?:가격|단가|price)$|[:={}\n]/i.test(name))body.name=name;
    }
    const suggested=calls.find(c=>c.name==='api_test')?.args?.body;
    if(isRecord(suggested))for(const [key,value] of Object.entries(suggested)){
      const mentioned=masked.includes(key)||Object.entries(labels).some(([label,id])=>id===key&&masked.includes(label));
      if(mentioned&&allowed.has(key)&&!Object.hasOwn(body,key)&&fieldValue(value)&&value!=null&&String(value)&&s.includes(String(value)))
        body[key]=value;
    }
  }
  if(!Object.keys(body).length||Object.keys(body).some(k=>!fieldValue(body[k])))
    reject('등록할 한 건의 값을 입력합니다. 예를 들어 “우유를 1500원에 등록해 줘”라고 요청합니다.');
  return body;
}
export function apiTestSpec(text,previous,calls=[]){
  let path=endpointFor(text,previous);
  if(eaiText(text)&&!previous?.eai)
    reject('먼저 외부 인터페이스 컨트롤러를 등록한 대화에서 시험을 요청합니다.');
  if(/\b(?:put|patch|delete)\b|삭제|수정|변경|덮어쓰기|여러\s*건|일괄/i.test(text))
    reject('업무 API 테스트에서는 조회와 한 건 등록을 지원합니다.');
  const post=/\bpost\b|등록|저장|입력해|추가해|한\s*건.{0,10}추가|\b(?:add|create|register)\b.{0,18}\brecord\b/i.test(text)&&
    !/(?:등록|저장|입력)(?:하지|하지는|되었|된|이\s*아닌)|조회\s*만|\bget\b/i.test(text);
  if(post)return {method:'POST',path,body:readRecord(text,previous,calls)};
  const id=text.match(/\bid\s*[:=]?\s*(\d+)|(\d+)\s*번/i);
  if(id&&/^\/api\/[a-z][\w-]*$/i.test(path))path+='/'+(id[1]||id[2]);
  return {method:'GET',path,body:{}};
}

export function screenDesignerSpec(text,previous,calls=[]){
  const path=endpointFor(text,previous);
  const same=path===(previous?.basePath||previous?.path||(previous?.table&&'/api/'+previous.table));
  let framework=same&&previous?.framework==='react'?'react':'vue3';
  if(/(?:리액트|\breact\b)/i.test(text))framework='react';
  if(/(?:리액트|react)\s*(?:대신|말고|아니|제외)|(?:vue(?:\.js)?\s*3?|뷰\s*3)\s*(?:로|으로|형식|코드)|\buse vue\b/i.test(text))
    framework='vue3';
  const label=text.match(/(?:제목|타이틀|title)(?:은|는|을|를)?\s*[:=]?\s*["'“]([^"'”]+)["'”]/i)?.[1]||
    text.match(/(?:제목|타이틀)(?:은|는|을|를)?\s*[:=]?\s*([^"'“”\r\n,]+?)\s*(?:으로|로)\s*(?:만들|해|바꿔|변경|지정|설정|수정)/)?.[1];
  const proposed=calls.find(c=>c.name==='screen_designer')?.args?.title;
  const custom=label||(/제목|타이틀|title/i.test(text)&&typeof proposed==='string'&&text.includes(proposed)?proposed:null)||
    (same&&previous?.name);
  const key=path.split('/').at(-1);
  const title=custom||(/[가-힣]/.test(text)?(key==='snack'?'간식':key==='product'?'제품':key)+' 목록':key+' list');
  if(typeof title!=='string'||!/^[\p{L}\p{N}][\p{L}\p{N} _()-]{0,63}$/u.test(title.trim()))
    reject('화면 제목은 글자나 숫자로 시작하고 64자까지 지정합니다.');
  return {path,title:title.trim(),framework};
}
