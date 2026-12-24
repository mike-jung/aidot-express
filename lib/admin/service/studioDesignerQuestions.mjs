import {listAvailableControllers} from '../../../src/core/controllerLoader.js';
import {service,choice} from './studioObserveShared.mjs';
import {check,parseText} from './studioOperationalCommon.mjs';
import {fail} from './studioCrudSchema.mjs';
import {columnFieldFor,screenOrdinal} from './studioScreenCommands.mjs';

const english = ctx => ctx?.req?.body?.locale === 'en' ||
  (/[A-Za-z]/.test(ctx?.text || '') && !/[가-힣]/.test(ctx.text));
const array=x=>Array.isArray(x)?x:[];
const hidden=/pass(?:word|wd)|secret|token|cookie|credential|header|(?:private|api)[- _]?key|bearer|비밀번호|토큰|인증|암호|개인정보|\d{6}|[a-z0-9]{24}/i;
const safe=x=>typeof x==='string'&&/^[가-힣\w][가-힣\w -]{0,47}$/u.test(x)&&!hidden.test(x);
const equal=(a,b)=>safe(a)&&safe(b)&&a.toLowerCase()===b.toLowerCase();
const sameScreen=(s,name)=>equal(s?.title,name)||(
  typeof name==='string'&&/^[a-z][\w-]{0,47}$/i.test(name)&&s?.path==='/'+name
);
const noun='(?:"([^"]{1,48})"|([가-힣\\w-]{1,48}))';
function before(text,word){
  const found=new RegExp('(?:^| )'+noun+' *(?:'+word+')','i').exec(text);
  const name=found?.[1]||found?.[2];
  if(!found?.[1]&&/^(?:별도|다른|other|another|different|prior|last)$/i.test(name))return;
  if(!found?.[1]&&/^(?:만든|저장한|수정한|편집한|선택한|추가한|보이는|표시되는|보여지는|표시할|나오는|보여주는|화면에|목록에|이런|몇|지금|방금|현재의|나의|현재|API는|API를|previous|current|saved|new|many|shown|configured|available|selected|from|for|list|has|to)$/i.test(name))return;
  return safe(name)&&!/^(?:이|그|첫|처음|현재|전체|어떤|어느|그럼|어떤가요|어디|있는|된|대한|다른|the|this|that|a|an|first|second|a|which|any|what|in|on|of|for|does|show|is|project|screen|visible|displayed|input|when|its|my|all|each|화면|프로젝트|디자이너|목록|최초|모든|.*에서|.*에는|.*의|.*번)$/i.test(name)?name:undefined;
}

// Only the positive side of a contrast can identify the screen. In particular,
// a missing replacement must never reselect the screen explicitly ruled out.
function requestedScope(text){
  const ko=/(?:화면|프로젝트)(?: *#?\d+번?)?(?:은|는|이|가|을|를)? *(?:말고|대신(?:에)?|아니라|아닌) *[,，]? */.exec(text);
  if(ko)return text.slice(ko.index+ko[0].length);
  const en=/\b(?:instead of|rather than|not)\b +[^,;]*?\b(?:screen|project)\b(?: +#?\d+)?/i.exec(text);
  if(en)return (text.slice(0,en.index)+' '+text.slice(en.index+en[0].length)).trim();
  if(/(?:다른|별도(?:의)?) *(?:화면|프로젝트)|\b(?:another|other|different) (?:screen|project)\b/i.test(text))return text;
}

export function parseDesignerQuestion(text,previous){
  const t=parseText(text).replace(/\b(what|where)['’]s\b/gi,'$1 is').replace(/(\w+)['’]s\b/gi,'$1').replace(/[“”‘’'`]/g,'"').replace(/\s+/g,' ');
  if(previous?.kind==='screen'&&(/^(?:do (?:we|i) need to|should (?:we|i)) (?:change|rename) (?:the |this )?screen(?: title| name)?(?: to .+)?$/i.test(t)||
    /^(?:(?:이|그) )?(?:화면(?:의)? )?(?:제목|이름)(?:은|는|을|를)? *(?:바꿔야|바꾸어야|변경해야) *(?:해|할까|하나요)$/.test(t))){
    return {...previous,topic:'layout',advice:true};
  }
  if(!t||/만들|추가(?!한)|삭제|바꿔|바꾸|변경해|수정해|설정해|연결해|넣어|제거|숨겨|숨기|켜 *줘|꺼 *줘|(?:다시|만) *(?:표시|보이)|다시 *보여|\b(?:create|add|delete|modify|change|enable|disable|configure|remove|rename|hide|move|switch|show only|display only|show .+ again)\b|^(?:please )?set\b/i.test(t))return;
  if(/만 *보여/.test(t)&&!/(?:제목|이름|주소|레이아웃|데이터 *소스|열 *목록)만 *보여/.test(t))return;
  const prev=previous?.kind==='screen'?previous:null;
  const explicit=/화면|프로젝트|디자이너|\b(?:screen|project|designer)\b/i.test(t);
  if(!explicit&&(!prev||/테이블|컨트롤러|콘트롤러|서비스|SQL|\/api\/|\b(?:table|service|controller)\b/i.test(t)))return;
  if(!explicit&&/(?:요청|호출)(?:이|은|을|의)? *(?:몇 *건|얼마|건수|[량수]|들어왔|받았)|\b(?:how many (?:\w+ ){0,2}requests|request (?:count|volume)|requests received)\b/i.test(t))return;
  if(!/[?？]\s*$/.test(text)&&!/(?:보여|알려|정리해|보고 *싶|조회해|확인해|설명해|있어|없어|어떻게|어떤|어디|뭐|무엇|왜|\b(?:show|which|what|does|is|where|list|how|are)\b)/i.test(t))return;
  const key=/(?:^| )([a-z_]\w*|가격|이름|메모|수량|재고|비고|상품명|금액|날짜) *(?:이|가|도|는|은) *(?:안 *)?(?:보[여이]|있|없|표시)/i.exec(t)?.[1];
  const displayKey=/\b(?:does|do) (?:this screen|the screen|it|we) (?:show|include|have|display) (?:the )?"?([a-z_]\w*)"? *(?:here)?$/i.exec(t)?.[1];
  let topic=/실시간|알림|\bSSE\b|EventSource|이벤트|realtime|real[- ]time|live updates?|subscribe/i.test(t)?'events':
    /처음|최초|시작|열릴|열리면|열면|자동 *조회|onMounted|useEffect|first load|on load|initial|(?:screen|page|it) (?:first )?(?:opens?|loads?|appears?)|calls? first|when (?:opened|loaded)/i.test(t)?'initial':
    /버튼|클릭|누르면|button|click/i.test(t)?'button':
    /데이터 *소스|데이터 *원본|데이터.*(?:어디|가져|불러)|어디.*(?:가져|불러)|\b(?:data *source|data from|data come from)\b/i.test(t)?'source':
    key||displayKey||/필드|컬럼|칼럼|속성|항목|표시|보이|(?:뭐가|무엇이) *보여|(?:^| )열(?:이|은|도|을|\s|$)|\b(?:fields?|columns?|display|displays|showing|visible|displayed|shown|screen shows?)\b|\b(?:does|can) .+ show [a-z_]\w*$/i.test(t)?'fields':
    /API|엔드포인트|요청|호출|매핑|연결|주소|endpoint|mapping|\brequests?\b/i.test(t)?'api':
    /화면(?:의)? *(?:제목|이름)|화면명|레이아웃|메뉴 *위치|\b(?:screen (?:title|name)|layout|sidebar)\b/i.test(t)?'layout':'';
  if(!topic&&prev&&/제목|\btitle\b|\bname of (?:this|the) screen\b/i.test(t))topic='layout';
  const follow=prev&&(/^(?:what|how) about (?:the )?["]?([a-z_]\w*)["]?$/i.exec(t)?.[1]||
    /^(?:그럼 |그러면 )?([a-z_]\w*|가격|이름|메모|수량|재고|비고|상품명|금액|날짜)(?:은|는|도)$/i.exec(t)?.[1]);
  if(follow&&!topic&&!/^(?:db|sql|api|security|requests?|load|metrics|latency|memory|cpu|dashboard|monitoring|server|users?|projects?|controllers?|tables?)$/i.test(follow))topic='fields';
  if(!topic)return;
  const replacement=requestedScope(t);
  const scope=replacement??t;
  const requested=scope.match(/"([^"]{1,48})" *(?:프로젝트|project\b)|(?:프로젝트|project\b) *"([^"]{1,48})"/i);
  const projectNumber=/(?:프로젝트|project) *(?:번호|id)? *#? *(\d+)(?:번)?/i;
  const digits=!requested&&projectNumber.exec(scope)?.[1];
  const id=digits?(Number(digits)||-1):undefined;
  const pageScope=id?scope.replace(projectNumber,' ').trim():scope;
  const page=screenOrdinal(pageScope);
  const project=id?undefined:requested?.[1]||requested?.[2]||before(scope,'프로젝트|project\\b');
  const fullName=/^(?:화면 *디자이너(?:에서|의)? )?([가-힣\w-]+ (?:목록|현황|입력|상세|조회|관리|등록|수정|검색)) 화면/.exec(pageScope)?.[1];
  const screen=page?undefined:safe(fullName)&&!/(?:번|의|에서|이|그) /.test(fullName)?fullName:before(pageScope,'화면(?! *프로젝트| *디자이너|명)|screen\\b(?! project)');
  const field=topic==='fields'?(follow||before(t,'필드|컬럼|칼럼|속성|항목|열(?!면|릴)|columns?\\b|fields?\\b')||
    key||displayKey||
    /\b(?:display|displays|show|shows|column|field) (?:the )?"?([a-z_]\w*)"?$/i.exec(t)?.[1]||
    /\bis (?:the )?"?([a-z_]\w*)"? (?:visible|displayed|shown)\b/i.exec(t)?.[1]):undefined;
  const button=topic==='button'?(before(t,'버튼|button\\b')||/\b(?:click|button) (?:the )?"?([a-z_]\w*)"?$/i.exec(t)?.[1]):undefined;
  if(replacement!==undefined&&!id&&!project&&!screen&&!page)return {kind:'screen',topic,unresolved:true};
  const inherit=!id&&!project&&!screen?prev:null;
  if(!id&&!project&&!screen&&!inherit)return;
  if(!explicit&&prev&&/(?:목록|컬렉션|테스트|주소록|인증서|인증|회원|서버|메뉴|파일|모니터링|백업|계정|로그인|외부|통계)/.test(t)&&!/^(?:그럼 |그 화면|목록에서 )/.test(t))return;
  if(hidden.test(t.replace(/(?:project|프로젝트) *#?\d+/ig,''))||field&&!safe(field))return;
  return {kind:'screen',topic,id:id||inherit?.id,project:project||inherit?.project,
    screen:screen||(!page?inherit?.screen:undefined),page:page||inherit?.page,
    ...(!page&&inherit?.screenId?{screenId:inherit.screenId}:{}),field,button};
}

async function selectProject(ctx,q){
  const store=service(ctx,'ScreenProjectService');
  const load=async id=>{
    const p=await store.findById(Number(id));
    if(p&&p.status!=='deleted'&&Number(p.id)===Number(id))return p;
  };
  if(q.id)return load(q.id);
  check(ctx,['ScreenProjectController','listAll']);
  const projects=array(await store.listAllBrief()).filter(p=>p.status!=='deleted');
  const found=projects.filter(p=>equal(p.name,q.project||q.screen));
  if(found.length>1)fail(english(ctx)?'Several projects have that name. Specify the project number.':'같은 이름의 프로젝트가 있습니다. 화면 프로젝트 번호를 지정합니다.',409);
  if(found.length===1)return load(found[0].id);
  if(q.project)return;
  if(projects.length>24)fail(english(ctx)?'Specify the project number and screen title.':'화면 제목과 함께 프로젝트 번호를 지정합니다.',400);
  let target;
  for(const p of projects){
    ctx.signal?.throwIfAborted();
    const project=await load(p.id);
    if(array(project?.screens).some(s=>sameScreen(s,q.screen))){
      if(target)fail(english(ctx)?'Several projects contain that screen. Include the project number.':'여러 프로젝트에 같은 제목이 있습니다. 프로젝트 번호를 함께 지정합니다.',409);
      target=project;
    }
  }
  return target;
}

// Resolve against the trusted route catalog. Do not echo an arbitrary URL,
// request parameter, saved credentials, custom code or a live API response.
async function catalog(ctx,project){
  const config=project.config||{};
  if(config.apiBaseUrl||config.apiTransport&&config.apiTransport!=='http')return [];
  check(ctx,['RouteCatalogController','list']);
  const rows=[];
  for(const c of await (ctx.services?.listAvailableControllers??listAvailableControllers)()){
    if(!c.file||/(?:^|[\\/])lib[\\/]admin[\\/]/i.test(c.file))continue;
    for(const r of array(c.routes)){
      const path=(c.basePath+'/'+(r.path||'')).replace(/\/+/g,'/').replace(/\/$/,'');
      const method=String(r.method).toUpperCase();
      if(path.length>160||!/^\/api\/[a-z][\w-]*(?:\/:?[a-z_][\w-]*)*$/i.test(path)||hidden.test(path)||
        /^\/api\/(?:admin|internal|control|metrics|system|secure-members|health|ha|lab|workspace-lab)(?:\/|$)/i.test(path)||
        !['GET','HEAD','POST','PUT','PATCH','DELETE'].includes(method))continue;
      rows.push({path,method,sse:!!r.sse,label:method+' '+path});
    }
  }
  return rows;
}
const forms=['form','formDialog','queryForm'];
const display=['list','listPaged','detail'];
const automatic=[...display,'chart','stat','calendar','timeline'];
function fieldsFor(w){
  return array(display.slice(0,2).includes(w.kind)?w.config?.columns:w.config?.fields)
    .map(f=>typeof f==='string'?{name:f}:f).filter(f=>f&&safe(f.name));
}
function binding(w,routes,react){
  const source=w.source||{};
  const nav=w.kind==='button'&&w.onRowClick?.action==='navigate'&&!!w.onRowClick.target;
  const route=!nav&&source.type==='endpoint'&&routes.find(r=>!r.sse&&r.path===source.path&&r.method===source.method);
  const auto=!!route&&automatic.includes(w.kind)&&['GET','HEAD'].includes(route.method);
  const initial=auto&&!route.path.includes(':');
  const stream=auto&&source.realtime===true&&routes.find(r=>r.sse&&r.method==='GET'&&r.path===source.streamPath);
  const when=nav?'화면 이동':w.kind==='button'?'클릭':forms.includes(w.kind)?'제출':
    initial?(react?'useEffect':'onMounted'):auto?'경로 값 필요':'확인 필요';
  return {nav,route,initial,stream,when};
}
async function answer(ctx,q){
  const project=await selectProject(ctx,q);
  if(!project)fail(english(ctx)?'Check the name or number of the saved screen project.':'저장한 화면 프로젝트의 이름 또는 번호를 확인합니다.',404);
  const pages=array(project.screens).map((s,i)=>({s,i:i+1}));
  const named=q.screen&&pages.some(({s})=>sameScreen(s,q.screen));
  const selected=pages.filter(({s,i})=>(!q.screenId||s.id===q.screenId)&&(!q.page||q.page===i)&&(!q.screen||sameScreen(s,q.screen)||(!q.id&&!q.project&&!named&&equal(project.name,q.screen))));
  if(!selected.length)fail(english(ctx)?'Check the screen number or title in this project.':'프로젝트의 화면 번호 또는 제목을 확인합니다.',404);
  if(named&&selected.length>1)fail(english(ctx)?'Several screens have that title. Specify the screen number.':'같은 제목의 화면이 있습니다. 화면 번호를 지정합니다.',409);
  // A follow-up edit must keep targeting the selected screen even if another
  // administrator changes the page order between the question and the edit.
  const scope={id:Number(project.id)};
  const stableId=selected.length===1&&selected[0].s.id;
  if(typeof stableId==='string'&&/^[a-z0-9_-]{1,100}$/i.test(stableId))scope.screenId=stableId;
  if(q.topic==='layout'){
    const layouts={'sidebar-left':'왼쪽 메뉴','sidebar-right':'오른쪽 메뉴','sidebar-dark':'어두운 메뉴','sidebar-both':'양쪽 메뉴','top-nav':'상단 메뉴','top-and-side':'상단과 옆 메뉴'};
    const kind=project.layout?.kind;
    const en=english(ctx);
    const rows=selected.slice(0,30).map(({s,i})=>{
      const title=safe(s.title)?s.title:'—';
      const layout=Object.hasOwn(layouts,kind)?(en?kind:layouts[kind]):'—';
      return en?{Screen:i,Title:title,Layout:layout}:{화면:i,제목:title,레이아웃:layout};
    });
    if(q.advice)return {scope,rows,message:en?'Check the current title below against your naming requirements. No changes were made.':
      '현재 제목을 업무에서 사용하는 이름과 비교합니다. 저장된 제목은 변경하지 않았습니다.'};
    return {scope,rows,message:en?'Saved screen titles and menu layout for project '+Number(project.id)+'.':
      '프로젝트 '+Number(project.id)+'의 화면 제목과 메뉴 위치를 확인했습니다.'};
  }
  const routes=await catalog(ctx,project);
  const rows=[];
  let unknown=false;
  for(const {s,i} of selected){
    if(!Array.isArray(s.rows)){unknown=true;continue;}
    for(const w of s.rows.flatMap(row=>array(row?.widgets))){
      if(!w||!automatic.concat(forms,'button').includes(w.kind))continue;
      const b=binding(w,routes,project.config?.clientFramework==='react');
      const label=w.kind==='button'?(w.title||w.config?.label):w.config?.submitLabel||w.config?.buttonLabel;
      const row={화면:i,제목:safe(s.title)?s.title:'—',위젯:choice(w.kind,[...automatic,...forms,'button']),
        실행:b.when,요청:b.route?.label||'—'};
      if(q.topic==='fields'){
        if(![...display,...forms].includes(w.kind))continue;
        const fields=fieldsFor(w);
        if(!fields.length&&display.includes(w.kind)){unknown=true;continue;}
        const found=fields.filter(f=>!q.field||equal(f.name,columnFieldFor(q.field))||equal(f.label,q.field));
        if(!found.length)continue;
        row.필드=found.slice(0,24).map(f=>safe(f.label)&&f.name!==f.label?f.name+' ('+f.label+')':f.name).join(', ');
        if(!q.field)row.필드수=found.length;
      }else if(q.topic==='button'){
        if(![...forms,'button'].includes(w.kind)||q.button&&!equal(label,q.button))continue;
        row.버튼=safe(label)?label:'—';
      }else if(q.topic==='source'){
        if(!automatic.includes(w.kind))continue;
      }else if(q.topic==='initial'){
        if(!b.initial){if(automatic.includes(w.kind)&&w.source?.type==='endpoint')unknown=true;continue;}
      }else if(q.topic==='events'){
        if(!w.source?.realtime)continue;
        row.SSE=b.stream?.label||'확인 필요';
        if(!b.stream)unknown=true;
      }
      if(!b.nav&&!b.route)unknown=true;
      rows.push(row);
    }
  }
  const first=rows[0];
  if(english(ctx)){
    // Keep user-authored project titles, button labels, field names and API paths intact.
    const trigger=value=>({'화면 이동':'Navigation','클릭':'Click','제출':'Submit','경로 값 필요':'Path parameter needed','확인 필요':'Unknown'})[value]||value;
    const projected=rows.slice(0,30).map(row=>({
      Screen:row.화면,Title:row.제목,Widget:row.위젯,Trigger:trigger(row.실행),Request:row.요청,
      ...(row.필드!==undefined&&{Fields:row.필드}),...(row.필드수!==undefined&&{Count:row.필드수}),...(row.버튼!==undefined&&{Button:row.버튼}),
      ...(row.SSE!==undefined&&{SSE:trigger(row.SSE)}),
    }));
    const row=projected[0];
    const message=row?({
      fields:(forms.includes(row.Widget)?'Input fields':'Displayed fields')+(row.Count?' ('+row.Count+')':'')+' — '+row.Fields+(row.Count>24?', …':'.'),
      button:row.Trigger==='Navigation'?'This button opens another screen.':row.Request==='—'?'The saved settings do not identify the button’s request.':
        (row.Trigger==='Submit'?'Submitting the form sends ':'Clicking the button sends ')+row.Request+'.',
      initial:'When the screen opens, '+row.Trigger+' sends '+row.Request+'.',
      events:row.SSE==='Unknown'?'Live updates are enabled, but I could not verify the subscription path.':
        'A change event from '+row.SSE+' triggers another '+row.Request+' request.',
      source:row.Request==='—'?'I could not verify a local data source.':'The screen loads data from '+row.Request+'.',
      api:row.Request==='—'?'Check the request for each widget below.':'The screen calls '+row.Request+' ('+row.Trigger+').'
    })[q.topic]:unknown?'The saved configuration is not enough to confirm this.':({
      fields:'The field is not listed as an input or display field.',button:'No button matches.',
      initial:'No API is set to load automatically when the screen opens.',events:'Live updates are off.',api:'No API is linked.',source:'No data widget is linked.'
    })[q.topic];
    return {scope,message:'Saved settings for project '+Number(project.id)+'. '+message+(rows.length>1?' Found '+rows.length+' matches.':''),
      rows:projected,warnings:[...(unknown?['Check the running screen for automatic columns, path parameters or external endpoints.']:[]),
        ...(rows.length>30?['Showing the first 30 matches. Specify a screen number to narrow the results.']:[])]};
  }
  const msg=first?({
    fields:q.field?(/없|안\s*보/.test(ctx.text)?'':'네. ')+first.필드+' 필드가 '+(forms.includes(first.위젯)?'입력 항목':'표시 항목')+'에 있습니다.':
      (forms.includes(first.위젯)?'입력 항목은 ':'표시 항목은 ')+first.필드수+'개입니다. '+first.필드+(first.필드수>24?', …':'.'),
    button:first.실행==='화면 이동'?'이 버튼은 다른 화면으로 이동합니다.':first.요청==='—'?'버튼의 요청 주소를 확인할 수 없습니다.':first.실행+' 시 '+first.요청+' 요청을 보냅니다.',
    initial:'화면이 처음 표시되면 '+first.실행+'에서 '+first.요청+' 요청을 보냅니다.',
    events:first.SSE==='확인 필요'?'실시간 알림 설정이 있지만 구독 경로를 확인하지 못했습니다.':first.SSE+'에서 change 알림을 받으면 '+first.요청+'을 다시 조회합니다.',
    source:first.요청==='—'?'등록된 데이터 소스를 확인할 수 없습니다.':first.요청+'에서 데이터를 가져옵니다.',
    api:first.요청==='—'?'위젯별 요청과 실행 시점을 확인합니다.':first.요청+'에 요청합니다. 실행 시점은 '+first.실행+'입니다.'
  })[q.topic]:unknown?'저장 설정만으로는 확정할 수 없습니다.':({
    fields:'지정한 필드가 표시 또는 입력 항목에 없습니다.',button:'조건과 일치하는 버튼이 없습니다.',
    initial:'첫 화면에서 자동으로 조회할 API가 없습니다.',events:'실시간 알림을 사용하지 않습니다.',api:'연결된 API가 없습니다.',source:'연결된 데이터 위젯이 없습니다.'
  })[q.topic];
  return {scope,message:'프로젝트 '+Number(project.id)+'의 저장 설정을 확인했습니다. '+msg+(rows.length>1?' 전체 '+rows.length+'건입니다.':''),
    rows:rows.slice(0,30),warnings:[...(unknown?['자동 표시 열, 경로 변수, 외부 주소 등은 실제 실행 결과를 확인해야 합니다.']:[]),
      ...(rows.length>30?['앞에서 30건만 표시합니다. 화면 번호로 범위를 좁힙니다.']:[])]};
}

export const actions=[{
  id:'inspect.screen',label:'화면 디자이너 상세 질문',
  example:'화면 프로젝트 1번에서 memo 컬럼이 보여?',exampleEn:'Does screen project 1 display the memo column?',
  match:(text,previous)=>!!parseDesignerQuestion(text,previous),context:parseDesignerQuestion,
  async run(ctx){
    const q=parseDesignerQuestion(ctx.text,ctx.priorQuestion??ctx.previousInquiry);
    if(!q||q.unresolved)fail(english(ctx)?'Specify a project number or screen title and what you want to check.':'프로젝트 번호, 화면 제목과 확인할 항목을 지정합니다.',400);
    check(ctx,['ScreenProjectController','get']);
    try{
      const result=await answer(ctx,q);
      check(ctx,['ScreenProjectController','get']);
      return result;
    }catch(error){
      ctx.signal?.throwIfAborted();
      if(error.studio)throw error;
      fail(english(ctx)?'Could not inspect the saved screen settings.':'저장한 화면 설정을 확인하지 못했습니다.',503);
    }
  }
}];
