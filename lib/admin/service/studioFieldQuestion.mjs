// Resolve a question from registered metadata. Nothing in this module issues a
// business request, reads business rows, or sends source or values to a model.
import path from 'node:path';
import {listAvailableControllers,registeredInputDefinition} from '../../../src/core/controllerLoader.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {isBlocked} from '../../../src/core/blocklist.js';
import {analyzeInputs,matchesRegisteredStatement} from './inputContract.js';
import {routePath} from './routeParameters.js';
import {tableInfo,fail} from './studioCrudSchema.mjs';
import {granting} from './studioAccess.mjs';
import ControllerMetaService from './ControllerMetaService.js';
import SqlMetaService from './SqlMetaService.js';

const english = ctx => ctx?.req?.body?.locale === 'en' ||
  (/[A-Za-z]/.test(ctx?.text || '') && !/[가-힣]/.test(ctx.text));
const id=/^[a-z_][a-z0-9_]{0,79}$/i;
const sensitive=/(password|passwd|credential|secret|bearer|access_?token|private_?key|api_?key|passkey|session_?id|salt|^(token|otp|mfa|hash|authorization|cookie|__proto__|constructor|prototype)$)/i;
const safe=s=>typeof s==='string'&&id.test(s)&&!sensitive.test(s);
const method=/\b(GET|POST|PUT|DELETE|PATCH)\b/i;
const question=/[?？]|있(?:어|나|니|는|습니까|을)|없(?:어|나|니|는)|알려|확인|보여|찾아|무엇|뭐|어떤|어느|목록|설명|어디|필수야|가능해|\b(does|do|is|are|list|show|what|where|which|has|have|check|can)\b/i;
const mutation=/만들|생성|바꿔|교체|실행|적용|저장해|보내|지워|수정해|변경해|삭제해|추가해|등록해|배포|업로드|호출해|테스트해|\b(create|run|execute|deploy|drop|change|modify|add|send|test)\b/i;
const ignore=new Set('db sql api http get post put patch delete body path query url controller service table database parameters parameter param params column columns attribute property field fields does do have has a an the include includes accept accepts support supports list show check what is are for in and can you it of my input output request response required optional size length type where which with contain contains read use uses value to from on insert update about its this that those these there any appear appears also exist exists their max maximum limits long how be many characters available should could please tell me datatype data kind nullable return returns returned returning called named method methods flow mapping mapped map where located specified defined displayed provided sent passed when as allow allowed attribute attributes here then needed mandatory must provide provided by at under route routes endpoint endpoints detail details'.split(' '));
const routeName=/\/api\/[a-z0-9_./:-]+/i;
const kindName=/컨트롤러|콘트롤러|controller|테이블|table|서비스|service|sql|API/i;
const qualifier=/조건|허용|받아|받는|포함|매핑|연결|파라미터|파라메터|매개변수|인자|속성|항목|컬럼|칼럼|필드|입력|변수|필수|선택|요청|응답|타입|형식|길이|경로|연결|흐름|사용|포함|테이블|parameter|column|property|attribute|field|required|optional|accept|include|contains?|type|length|body|input|output|request|response|flow|uses?/i;
const canonical=s=>s.replace(/(?:controller|service)$/i,'').toLowerCase();
function verbOf(text){
  return method.exec(text)?.[1].toUpperCase()||(/등록(?:할|시|할 때| API|할때)|생성 시|추가할 때|삽입|\binsert\b/i.test(text)?'POST':
    /수정(?:할|시| API)|갱신|\bupdate\b/i.test(text)?'PUT':/조회(?:할|시| API)/.test(text)?'GET':null);
}
export function parseFieldQuestion(input,prior){
  if(typeof input!=='string'||input.length>420||/[\n\r;={}\\@]|https?:|\.{2}/i.test(input)||/\bopenapi\b/i.test(input)||mutation.test(input.replace(routeName,''))||!question.test(input))return;
  if(prior&&!['controller','table','sql','route','service'].includes(prior.kind))prior=undefined;
  const text=input.replace(/\b(what|where)['’]s\b/gi,'$1 is').replace(/(\w+)['’]s\b/gi,'$1').replace(/['"`“”‘’]/g,'').trim();
  const address=routeName.exec(text)?.[0]?.replace(/[.]+$/,'');
  const short=text.replace(routeName,' ').replace(/\.sql\b/ig,' SQL');
  const words=[...short.matchAll(/[a-z_][a-z0-9_]*/ig)].map(x=>x[0]).filter(w=>!ignore.has(w.toLowerCase()));
  const named=short.match(/([a-z_][a-z_0-9]*)\s*(?:컨트롤러|콘트롤러|서비스|테이블|(?:controller|service|table|sql|api)\b)/i);
  const reverse=short.match(/(?:컨트롤러|콘트롤러|테이블|서비스|\b(?:controller|table|service|sql)\b)(?:명|이름)?\s+([a-z_]\w*)/i);
  const candidate=short.match(/(?:^|\s)([a-z_]\w*)\s*(?:컨트롤러|콘트롤러|서비스|테이블|(?:controller|service|table|sql|api)\b)/i)?.[1];
  const subject=words.find(w=>/(?:controller|service)$/i.test(w))||
    [candidate,named?.[1],reverse?.[1]].find(w=>w&&words.includes(w))||
    (candidate&&/^(?:type|value|item|order|input|output|request|response|body|address|column|file|name)$/i.test(candidate)?candidate:null);
  const explicit=!!(subject||address);
  if(!explicit&&!prior)return;
  if(!explicit&&(!/^(?:그럼|그러면|그 |여기|거기|또|그리고|이번|같은|이번엔|what about|how about|what (?:is|type|size|length|fields?|are)|how (?:long|many)|where is|does it|do i|is (?:it|that|the|this)|can (?:it|i)|and |[a-z_]\w*(?:은|는|도|가|의)|필수|길이|타입|수정|등록|조회|DB|SQL|서비스|PUT|POST|GET)/i.test(text)||words.length>1))return;
  if(!qualifier.test(text)&&!(words.length&&kindName.test(text))&&!prior&&!address)return;
  const table=/테이블|\btable\b/i.test(text)&&!address&&!/컨트롤러|콘트롤러|controller|서비스|\bservice\b/i.test(text);
  const kind=table?'table':address?'route':/서비스|service\b/i.test(subject?.toLowerCase().endsWith('service')?subject:short)&&!/컨트롤러|콘트롤러|controller/i.test(short)?'service':
    /\bsql\b/i.test(short)&&!/컨트롤러|콘트롤러|controller/i.test(short)?'sql':explicit?'controller':prior.kind;
  const target=address||subject||prior?.target;
  const asked=words.filter(w=>w!==subject);
  if(address&&!asked.length)return; // path-only listing belongs to the route catalog
  if(!target||asked.length>1)return;
  // Reserved English words such as "type" and "value" can themselves be legitimate fields.
  const quoted=input.match(/['"`“‘]([a-z_]\w*)['"`”’]/i)?.[1];
  const attr=short.match(/(?:파라미터|파라메터|입력|필드|속성|컬럼|칼럼|요청|본문)(?:에는|에|으로|의)?\s+([a-z_]\w*)\s*(?:가|이|은|는|도|를|을|의|속성|필드|컬럼|칼럼|있)/i)?.[1]||
    short.match(/([a-z_]\w*)\s+(?:속성|컬럼|칼럼|필드|field\b|property\b|column\b)/i)?.[1];
  const attribute=attr&&(!ignore.has(attr.toLowerCase())||/^(?:type|value|body|request|response|address|input|output)$/i.test(attr))?attr:null;
  const field=asked[0]||[quoted,attribute].find(x=>x&&x!==subject)||(!explicit?prior?.field:null);
  if(!field&&!(table&&/\b(?:columns|fields)\b/i.test(text))&&(table||!qualifier.test(text)))return;
  if(!address&&!subject&&prior?.kind==='route'&&table)return;
  const verb=verbOf(text)||(!explicit?prior?.verb:null);
  const output=/응답|출력|response|output|\breturns?\b/i.test(text)||(!explicit&&prior?.output&&!/요청|입력|\b(?:request|input)\b/i.test(text));
  return {kind,target,field:field||null,verb:verb||null,output};
}

const join=(a,b)=>routePath((a+'/'+(b||'')).replace(/\/+/g,'/'));
const sourceName=s=>safe(s)?s:'—';
const methodLabel=route=>route.method.toUpperCase();
function check(ctx){
  if(!granting(ctx.req))fail(english(ctx)?'Sign in with an administrator account that can inspect business APIs.':'업무 API를 조회할 관리자 권한을 확인합니다.',403);
  assertAdminOperation('RouteCatalogController','parameters');
  assertAdminOperation('ControllerMetaController','analyzeParams');
  ctx.signal?.throwIfAborted();
}
async function describeTable({target,field},ctx){
  const table=target.toLowerCase();
  const info=await (ctx.services?.tableInfo||tableInfo)(table);
  const en=english(ctx);
  if(!info.exists)return {message:en?'The current business database does not contain a table named '+table+'.':table+' 테이블을 현재 업무 DB에서 찾지 못했습니다.'};
  const matches=info.columns.filter(c=>safe(c.name)&&(!field||c.name===field));
  if(en){
    const rows=matches.map(c=>({Table:table,Column:c.name,Type:c.type,
      Length:c.type==='varchar'?c.length:'—',Required:c.pk||c.required?'Yes':'No','Primary key':c.pk?'Yes':'No'}));
    const message=field?(matches.length?'The '+table+' table has a '+field+' column.':'The '+table+' table has no '+field+' column.')+
      ' Check the controller to see whether the API accepts it.':'These are the column definitions. No rows were read.';
    return {rows,message};
  }
  const rows=matches.map(c=>({테이블:table,컬럼:c.name,자료형:c.type,
    길이:c.type==='varchar'?c.length:'—',필수:c.pk||c.required?'예':'아니요',기본키:c.pk?'예':'아니요'}));
  return {rows,message:field?(matches.length?table+' 테이블에 '+field+' 컬럼이 있습니다.':table+' 테이블의 현재 구조에서 '+field+' 컬럼을 찾지 못했습니다.')+
    ' API가 이 값을 입력받는지는 해당 컨트롤러의 요청 정의에서 확인합니다.':'업무 DB의 컬럼 정의입니다. 실제 데이터는 읽지 않았습니다.'};
}
const evidence=(flow,route)=>flow?.routes?.find(r=>r.method===methodLabel(route)&&r.handlerName===route.handler&&routePath(r.path)===routePath(route.path));
function bound(nodes,q){
  if(q.kind==='service')return nodes.some(n=>n.kind==='service'&&canonical(n.details.serviceName||'')===canonical(q.target));
  if(q.kind==='sql')return nodes.some(n=>n.kind==='sql'&&n.details.sqlFile?.replace(/\.sql$/i,'').toLowerCase()===q.target.toLowerCase());
  return true;
}
const detail=(p)=>[p.name,({path:'경로',query:'쿼리',body:'본문',header:'헤더',formData:'폼'})[p.in]||'입력',
  p.requiredIf?'조건부 필수':p.unknown?'필수 여부 미확인':p.required?'필수':'선택',sourceName(p.type),Number.isInteger(p.maxLength)?'최대 '+p.maxLength+'자':null].filter(Boolean).join(' · ');
function englishDetail(p){
  const location=({path:'path',query:'query',body:'body',header:'header',formData:'form'})[p.in]||'input';
  const required=p.requiredIf?'conditionally required':p.unknown?'requirement unknown':p.required?'required':'optional';
  return [p.name,location,required,sourceName(p.type),Number.isInteger(p.maxLength)?'up to '+p.maxLength+' characters':null].filter(Boolean).join(' · ');
}
async function describeController(q,ctx){
  const en=english(ctx);
  const meta=ctx.services?.ControllerMetaService||new ControllerMetaService();
  const sql=ctx.services?.SqlMetaService||new SqlMetaService();
  const catalog=await (ctx.services?.listAvailableControllers||listAvailableControllers)();
  const rows=[],hits=[],uncertain=[],warnings=[],found=[];
  const matches=catalog.filter(c=>typeof c.file==='string'&&!/(?:^|[\\/])lib[\\/]admin[\\/]/i.test(c.file)&&
    !/^\/api\/admin(?:\/|$)/i.test(c.basePath)&&!isBlocked('controllers',c.name)&&
    (q.kind!=='controller'||[c.name,path.parse(c.file).name,c.basePath.split('/').at(-1)].some(x=>x&&canonical(x)===canonical(q.target)))&&
    (q.kind!=='route'||c.routes.some(r=>join(c.basePath,r.path)===routePath(q.target))));
  if(matches.length>1&&['controller','route'].includes(q.kind))return {message:en?'More than one API matches. Include the HTTP method and path.':'같은 이름의 업무 API가 여러 개입니다. HTTP 메서드와 요청 주소를 함께 지정합니다.'};
  if(matches.length>60)return {message:en?'More than 60 controllers match. Specify a controller name or API path.':'분석 대상이 60개를 넘습니다. 컨트롤러 이름 또는 API 경로를 지정합니다.'};
  for(const ctrl of matches){
    check(ctx);
    let flow;
    try{flow=await meta.analyzeFlow(path.parse(ctrl.file).name,ctrl.file);}catch{warnings.push(en?'Some service or SQL links could not be verified.':'일부 연결 정보를 확인하지 못했습니다.');}
    for(const r of ctrl.routes){
      const verb=methodLabel(r),url=join(ctrl.basePath,r.path);
      if(r.sse||q.verb&&verb!==q.verb||q.kind==='route'&&routePath(q.target)!==url||!/^\/[a-z0-9_./:-]{1,180}$/i.test(url)||/^\/api\/admin(?:\/|$)/i.test(url))continue;
      const selected=evidence(flow,r),nodes=selected?.nodes||[];
      if(!bound(nodes,q))continue;
      if(rows.length>=80)fail(en?'Too many results. Include the HTTP method or API path.':'결과가 많습니다. HTTP 메서드나 API 경로를 함께 지정합니다.',413);
      const calls=nodes.filter(n=>n.kind==='service').map(n=>sourceName(n.details.serviceName)+'.'+sourceName(n.details.method));
      const queries=nodes.filter(n=>n.kind==='sql').map(n=>n.details);
      const changed=queries.some(t=>t.resolved&&!matchesRegisteredStatement(t));
      if(changed)warnings.push(en?'The loaded SQL differs from the file. Reload it before relying on fields inferred from SQL.':'등록된 SQL과 파일의 내용이 다릅니다. 다시 로드하기 전에는 SQL 기반의 필드를 확정할 수 없습니다.');
      const via=queries.map(t=>sourceName(t.sqlFile?.replace(/\.sql$/i,''))+'.sql · '+sourceName(t.queryName));
      const api=verb+' '+url;
      const definition=(ctx.services?.registeredInputDefinition||registeredInputDefinition)(ctrl.file,r);
      const paths=[...url.matchAll(/\/:([a-z_]\w*)/ig)].map(m=>({name:m[1],in:'path',required:true,type:'string'}));
      let params=paths,unknown=false;
      if(changed&&!definition.contract?.schema)unknown=true;
      else if(q.output){
        const names=[...new Set(queries.flatMap(t=>t.outputColumns||[]).map(o=>typeof o==='string'?o:o?.name).filter(safe))];
        params=names.map(name=>({name}));unknown=true;
      }else{
        try{
          const input=await analyzeInputs({flow,route:r,fullPath:url,sqlMetaService:sql,...definition});
          params.push(...input.parameters.filter(f=>!paths.some(p=>p.name===f.name)));
          unknown=!definition.contract?.schema&&(!selected||!!selected.warnings?.length||!queries.length||queries.some(t=>!t.resolved||t.conditional));
        }catch{unknown=true;}
      }
      const filtered=params.filter(f=>safe(f.name)&&(!q.field||f.name===q.field));
      if(filtered.length){hits.push(api);found.push(...filtered);}else if(unknown)uncertain.push(api);
      rows.push(en?{API:api,Handler:sourceName(r.handler),
        [q.output?'SQL columns':'Request fields']:filtered.length?filtered.map(f=>q.output?f.name:englishDetail(f)).join('\n').slice(0,1400):
          unknown?'Unknown':'Not in the definition',
        Service:[...new Set(calls)].join(', ').slice(0,220)||'—',SQL:[...new Set(via)].join(', ').slice(0,240)||'—'}:{API:api,처리함수:sourceName(r.handler),
        [q.output?'SQL 조회 컬럼':'요청 항목']:filtered.length?filtered.map(f=>q.output?f.name:detail(f)).join('\n').slice(0,1400):
          unknown?'확인 불가':'정의에서 찾지 못함',
        서비스:[...new Set(calls)].join(', ').slice(0,220)||'—',SQL:[...new Set(via)].join(', ').slice(0,240)||'—'});
    }
  }
  if(!rows.length)return {message:en?'No registered business API matches. Check the controller name, method and path.':'현재 등록된 업무 API에서 해당 대상을 찾지 못했습니다. 컨트롤러 이름과 메서드, 경로를 확인합니다.',warnings:[...new Set(warnings)]};
  if(en){
    const what=q.output?'SQL result column':'request field';
    let message=q.field?(hits.length?'Found '+q.field+' as a '+what+' in '+hits.slice(0,5).join(', ')+'.':
      uncertain.length?'I could not confirm '+q.field+' in the available definitions. Some code paths could not be analyzed.':
      'The API does not define '+q.field+' as a '+what+'.'):
      (q.output?'SQL result columns':'Request fields')+' and their service and SQL mappings are shown below.';
    if(q.field&&found.length&&!q.output){
      if(found.some(f=>f.requiredIf))message+=' It is required under certain conditions.';
      else if(found.some(f=>f.unknown))message+=' The definition does not specify whether it is required for every route.';
      else if(new Set(found.map(f=>!!f.required)).size>1)message+=' Whether it is required depends on the route.';
      else message+=found[0].required?' It is required.':' It is optional.';
      if(new Set(found.map(f=>f.maxLength)).size===1&&Number.isInteger(found[0].maxLength))message+=' The maximum length is '+found[0].maxLength+' characters.';
    }
    if(q.output)message+=' SQL result columns can differ from the final API response.';
    if(uncertain.length)warnings.push('Some fields cannot be confirmed from static definitions alone.');
    return {message,rows,warnings:[...new Set(warnings)]};
  }
  const what=q.output?'SQL 조회 컬럼':'요청 파라미터';
  let message=q.field?hits.length?'네. '+hits.slice(0,5).join(', ')+'에서 '+q.field+' '+what+'를 확인했습니다.':
    uncertain.length?'확인 가능한 정의에서 '+q.field+' 항목을 찾지 못했습니다. 분석되지 않은 처리 경로가 있습니다.':
    '해당 API의 '+what+' 정의에 '+q.field+' 항목이 없습니다.':'등록된 업무 API의 '+what+'와 서비스 및 SQL 연결을 확인했습니다.';
  if(q.field&&found.length&&!q.output){
    if(found.some(f=>f.requiredIf))message+=' 조건에 따라 필수인 항목이 있습니다.';
    else if(found.every(f=>!f.unknown)){
      const required=new Set(found.map(f=>Boolean(f.required)));
      const lengths=new Set(found.map(f=>f.maxLength));
      const req=required.size===1?(found[0].required?'필수 항목입니다.':'선택 항목입니다.'):'요청 방식에 따라 필수 여부가 다릅니다.';
      message+= ' '+req;
      if(lengths.size===1&&Number.isInteger(found[0].maxLength))message+=' 최대 '+found[0].maxLength+'자입니다.';
    }else message+=' 필수 여부를 확정할 수 없는 항목이 있습니다.';
  }
  if(q.field&&hits.length&&/필수|선택|optional|required/i.test(ctx.text))message=message.replace(/^네\. /,'');
  if(q.output)message+=' SQL 조회 컬럼은 최종 응답 객체와 다를 수 있습니다.';
  if(uncertain.length)warnings.push('동적 처리 등으로 확인할 수 없는 항목은 미확인으로 표시합니다.');
  return {message,rows,warnings:[...new Set(warnings)]};
}
export async function answerFieldQuestion(ctx,q){
  check(ctx);
  if(!q||q.field&&!safe(q.field)||q.kind!=='route'&&!safe(q.target))fail(english(ctx)?'Use a business API or table name and a field name.':'업무용 이름과 필드 이름만 입력합니다.',400);
  try{
    const result=await (q.kind==='table'?describeTable:describeController)(q,ctx);
    check(ctx);
    return result;
  }catch(e){
    ctx.signal?.throwIfAborted();
    if(e?.studio)throw e;
    fail(english(ctx)?'Could not inspect the registered APIs or the business database schema.':'등록된 업무 API 또는 업무 DB의 구조를 확인하지 못했습니다.',503);
  }
}
export const actions=[
  ['controller','컨트롤러 요청 필드','product 컨트롤러 요청에 memo 속성이 있어?','Does the product controller accept the memo field?'],
  ['table','테이블 컬럼 확인','product 테이블에 memo 컬럼이 있어?','Does the product table have a memo column?'],
  ['service','서비스 입력과 연결','ProductService에서 price 입력 필드를 사용해?','Does ProductService use the price field?'],
  ['sql','SQL 연결 확인','product.sql에서 price 파라미터를 사용해?','Does product.sql use the price parameter?'],
  ['route','API 필드 확인','POST /api/product 요청에 memo가 있어?','Does POST /api/product accept memo?'],
].map(([kind,label,example,exampleEn])=>({
  id:'inspect.'+kind,label,example,exampleEn,
  match:(text,previous)=>parseFieldQuestion(text,previous)?.kind===kind,
  async run(ctx){return answerFieldQuestion(ctx,parseFieldQuestion(ctx.text,ctx.priorQuestion));},
}));
