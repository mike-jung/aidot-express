// Edit native composite designer documents. The installed server does not ship
// the Vite generator source. Keep the persisted shape in sync with compositeSchema.js.
import {filePolicy} from '../../../src/core/filePolicy.js';
import { conflict, digest, fail, normalizeCrud } from './studioCrudSchema.mjs';

const defaults = {
  list:['목록',{maxRows:20,columns:null}],listPaged:['페이지별 목록',{perPage:10,columns:null}],
  stat:['통계',{format:'number',color:'primary'}],chart:['차트',{chartType:'bar'}],
  calendar:['달력',{dateField:'date',labelField:'title'}],timeline:['타임라인',{}],
  detail:['상세',{fields:null}],markdown:['안내',{body:''}],button:['버튼',{label:'버튼',variant:'primary'}],
  fileTransfer:['파일 전송',{maxMB:5,chooseLabel:'이미지 선택',submitLabel:'업로드',showList:true}],
};
const lists = ['list','listPaged'];
const allowedEndpoints=[...lists,'stat','chart','calendar','timeline','detail','button'];
const blank = w => w.kind==='markdown' && w.id?.startsWith('wdg_space_') && !w.title && !w.config?.body;
const rowsOf = screen => screen?.rows?.flatMap((row,i)=>row.widgets.map((w,j)=>({row:i+1,column:j+1,w}))) || [];
const widgets = screen => rowsOf(screen).filter(item=>!blank(item.w));
const check = (condition,message) => { if(!condition) fail(message); };
const inRange=(n,max,min=1)=>Number.isInteger(n)&&n>=min&&n<=max;

function label(value, caption=false) {
  check(typeof value==='string' && value.trim() && (caption
    ? /^[\p{L}\p{N} .,!?_():·%-]{1,300}$/u
    : /^[\p{L}\p{N} ._()·-]{1,60}$/u).test(value) && /[\p{L}\p{N}]/u.test(value),
  caption ? '안내 문구는 일반 텍스트 300자 이내로 입력합니다.' : '제목과 라벨은 문자와 숫자를 포함해 60자 이내로 입력합니다.');
  return value.trim();
}

export function screenSummary(project, screen, saved=false) {
  const projectId=Number(project.id);
  const data=widgets(screen);
  const list=data.find(item=>lists.includes(item.w.kind))?.w;
  const root='/screen-designer/'+projectId;
  return {
    projectId,name:project.name,screenId:screen?.id,title:screen?.title,path:screen?.path,
    framework:project.config.clientFramework==='react'?'react':'vue3',
    route:list?.source?.path,columns:list?.config?.columns?.map(c=>c.name) || [],
    widgets:data.map(({row,column,w})=>({row,column,id:w.id,kind:w.kind,title:w.title})),
    ...(saved?{previewUrl:root+'?tab=preview',exportUrl:root+'?tab=export',
      editUrl:screen?root+'/screen/'+encodeURIComponent(screen.id):root}:{}),
  };
}

function fixedPath(path) {
  const parts=typeof path==='string' && path.match(/^\/api\/([a-z][a-z0-9_]{0,47})(?:\/[a-zA-Z][a-zA-Z0-9_-]{0,47}){0,4}$/);
  check(parts,'등록된 로컬 업무 API 경로를 지정합니다.');
  normalizeCrud({table:parts[1],fields:[{name:'name',type:'varchar'}],actions:['list']});
  return '/api/'+parts[1];
}

function layoutWidths(row) {
  const count=row.widgets.length;
  check(inRange(count,12),'한 행에는 위젯을 12개까지만 배치합니다.');
  row.widths=row.widgets.map((_,i)=>Math.floor(12/count)+(i<12%count?1:0));
}

function styleFor(input) {
  const keys={
    height:n=>inRange(n,1200,40),padding:n=>inRange(n,80,0),border:n=>typeof n==='boolean',
    shadow:n=>['none','sm','md'].includes(n),bgColor:n=>typeof n==='string' && /^#[0-9a-fA-F]{6}$/.test(n),
  };
  check(input && Object.entries(input).every(([key,value])=>Object.hasOwn(keys,key) && keys[key](value)),
    '배경색, 높이(40~1200), 안쪽 여백(0~80), 테두리 또는 그림자를 확인합니다.');
  return {...input};
}

function updateColumns(w,a) {
  check(lists.includes(w.kind),'목록 위젯에서 표시할 열을 지정합니다.');
  const old=w.config.columns || [];
  if(a.op==='addColumn')check(old.length,'자동 열을 사용하는 목록입니다. 표시할 열 전체를 지정합니다.');
  const columns = a.op==='columns' ? a.columns :
    a.op==='addColumn' ? (old.some(c=>c.name===a.field)?old:[...old,{name:a.field,label:a.label}]):
    a.op==='hideColumn' ? old.filter(c=>c.name!==a.field):old.map(c=>c.name===a.field ? {...c,label:a.label} : c);
  check(Array.isArray(columns) && inRange(columns.length,32),'표시할 열을 1개부터 32개까지 지정합니다.');
  check(!['label','hideColumn'].includes(a.op) || old.some(c=>c.name===a.field),'기존 목록에 '+a.field+' 열이 없습니다. 표시할 열을 먼저 지정합니다.');
  const names=new Set();
  w.config.columns=columns.map(c=>{
    const name=c?.name;
    check(typeof name==='string' && !names.has(name),'열 이름은 중복 없이 지정합니다.');
    if(name!=='id') normalizeCrud({table:'catalog_items',fields:[{name,type:'varchar'}],actions:['list']});
    names.add(name);
    const prev=old.find(item=>item.name===name);
    return {...prev,name,label:label(c.label===name&&prev?.label ? prev.label : c.label || name)};
  });
  return w.config.columns.map(c=>c.name===c.label?c.name:c.name+'('+c.label+')').join(', ');
}

function selectWidget(screen,a) {
  const all=widgets(screen);
  let matches=all;
  if (a.number!=null) matches=all.filter((_,i)=>i+1===a.number);
  if (a.widget!=null) matches=matches.filter(({w})=>w.id===a.widget||w.title===a.widget);
  if (a.kind) matches=matches.filter(({w})=>w.kind===a.kind || a.kind==='list' && lists.includes(w.kind));
  else if (['columns','label','hideColumn','addColumn','subscribe'].includes(a.op)) matches=matches.filter(({w})=>lists.includes(w.kind));
  else if (a.op==='connect' && !a.widget && !a.number) matches=matches.filter(({w})=>lists.includes(w.kind));
  if (matches.length!==1) {
    const hint=all.slice(0,10).map(({w},i)=>(i+1)+'번 '+(w.title||w.kind)).join(', ');
    fail(hint ? '대상 위젯을 번호나 이름으로 지정합니다. '+hint : '화면에 대상 위젯을 먼저 추가합니다.');
  }
  return matches[0];
}

function selectPage(project,key) {
  const options=key ? project.screens.filter(s=>s.id===key||s.title===key||s.path===key) : project.screens;
  if (options.length!==1 || options[0]?.kind!=='composite' || !Array.isArray(options[0].rows)) {
    const hint=project.screens.slice(0,8).map(s=>s.title+' ('+s.path+')').join(', ');
    fail('편집할 조합 화면의 제목이나 경로를 지정합니다.'+(hint?' '+hint:''));
  }
  return options[0];
}

function position(screen,w,a,newRow) {
  const empty=rowsOf(screen).find(item=>blank(item.w));
  if (a.row==null && a.column==null && empty) {
    screen.rows[empty.row-1].widgets[empty.column-1]=w;
    return;
  }
  const row=a.row==='last'?screen.rows.length+1:a.row ?? (a.column?1:screen.rows.length+1);
  check(inRange(row,screen.rows.length+1),'배치할 행 번호를 확인합니다.');
  if (a.column==null || row>screen.rows.length) {
    check(!a.column||a.column===1,'새 행에는 첫 번째 열부터 배치합니다.');
    screen.rows.splice(row-1,0,newRow([w]));
  } else {
    const target=screen.rows[row-1];
    check(inRange(a.column,target.widgets.length+1),'배치할 열 번호를 확인합니다.');
    if(blank(target.widgets[a.column-1]||{})) target.widgets[a.column-1]=w;
    else {
      target.widgets.splice(a.column-1,0,w);
      layoutWidths(target);
    }
  }
}

function detach(screen,{row,column,w},deleting) {
  if (deleting && widgets(screen).some(({w:other})=>other!==w &&
    [other.config?.targetWidgetId,other.config?.refreshTargetWidgetId].includes(w.id))) {
    conflict('다른 위젯에서 이 위젯을 참조합니다. 연결을 해제한 후 다시 확인합니다.');
  }
  const source=screen.rows[row-1];
  source.widgets.splice(column-1,1);
  source.widgets=source.widgets.filter(item=>!blank(item));
  if (source.widgets.length) layoutWidths(source);
  else screen.rows.splice(row-1,1);
}

export function editDocument(original,actions,screenId,controllers,en=false) {
  const project=structuredClone(original);
  const {config,layout,screens}=project;
  const operations=[],warnings=new Set(),bindings=new Map();
  let selected, seq=0;
  const seed=digest([Number(project.id),screens.map(s=>[s.id,rowsOf(s).map(({w})=>w.id)])]);
  const id=prefix=>prefix+'_'+digest([seed,seq++]).slice(0,14);
  const newRow=items=>({id:id('row'),widgets:items,widths:items.map(()=>12/items.length),style:{gap:16,padding:0,bgColor:'transparent'}});
  const newWidget=kind=>{
    check(Object.hasOwn(defaults,kind),'지원하는 위젯 유형을 선택합니다.');
    return {id:id('wdg'),kind,title:defaults[kind][0],source:null,config:{...defaults[kind][1]},
      style:{height:'auto',padding:16,border:true,shadow:'none',bgColor:'#ffffff'},
      ...([...lists,'timeline','button'].includes(kind)?{onRowClick:{action:'none',target:'',params:{}}}:{})};
  };
  const endpoint=(path,method='GET',sse=false,admin=false)=>{
    check(!config.apiBaseUrl && (!config.apiTransport || config.apiTransport==='http'),
      '현재 서버의 HTTP API를 사용하는 프로젝트에서만 이 연결을 지원합니다.');
    const matches=[];
    for (const c of controllers) for(const r of c.routes) {
      const full=(c.basePath+'/'+r.path).replace(/\/+/g,'/').replace(/\/$/,'');
      if (full===path && r.method.toUpperCase()===method && !!r.sse===sse) {
        matches.push({path,method,sse,guard:r.guard,controllerId:c.name,handlerName:r.handler});
      }
    }
    if (matches.length!==1) conflict('먼저 '+method+' '+path+(sse?' 실시간 알림':'')+' API 하나를 등록합니다.');
    const target=matches[0];
    check([target.controllerId,target.handlerName].every(v=>typeof v==='string' && /^[A-Za-z_]\w*$/.test(v)),
      '등록된 컨트롤러와 함수 이름을 확인합니다.');
    const roles=target.guard?.roles??[];
    if(admin&&(target.guard?.type!=='auth'||!Array.isArray(roles)||roles.some(role=>role!=='admin'))){
      conflict('업로드, 목록과 원본 다운로드에는 로그인 인증이 필요합니다.');
    }
    const adminOnly=admin&&roles.includes('admin');
    if (target.guard?.type==='auth') warnings.add(en?
      (adminOnly?'Sign in as an app administrator to upload and view files.':'Sign in to the app to call this API.'):
      (adminOnly?'파일 업로드와 조회에는 앱 관리자 로그인이 필요합니다.':'로그인이 필요한 API입니다. 앱에서 로그인한 후 확인합니다.'));
    bindings.set(method+' '+path,target);
    return target;
  };
  const defaultApi=()=>{
    const paths=new Set((selected?widgets(selected):[]).filter(({w})=>lists.includes(w.kind)).map(({w})=>w.source?.path).filter(Boolean));
    if (!paths.size) for(const s of screens) for(const {w} of widgets(s)) if(lists.includes(w.kind)&&w.source?.path) paths.add(w.source.path);
    if(paths.size!==1) fail('연결할 업무 API 주소를 지정합니다. 예를 들어 GET /api/snack을 사용합니다.');
    return [...paths][0];
  };
  const connect=(w,path)=>{
    check(allowedEndpoints.includes(w.kind),'이 위젯은 조회 API를 지원하지 않습니다.');
    fixedPath(path);
    check(!/\/(?:files|events)(?:\/|$)/.test(path),'목록에는 일반 조회 API를 연결합니다.');
    const route=endpoint(path);
    const wasPaged=w.kind==='listPaged' && w.source?.path?.endsWith('/paged');
    if(w.kind==='list' && path.endsWith('/paged')) {
      w.kind='listPaged';
      w.config={...w.config,perPage:w.config.maxRows||10};
      delete w.config.maxRows;
    }else if(wasPaged&&!path.endsWith('/paged')){
      w.kind='list';
      w.config={...w.config,maxRows:w.config.perPage||10};
      delete w.config.perPage;
    }
    const changed = w.source?.path!==path || w.source?.method!=='GET';
    // Keep the auto-generated subtitle in sync without overwriting an edited caption.
    if(changed && w.source?.path && selected?.header?.subtitle==='GET '+w.source.path &&
        widgets(selected).find(({w})=>lists.includes(w.kind))?.w===w){
      selected.header.subtitle='GET '+path;
    }
    if(changed && w.source?.realtime)warnings.add(en?
      'Changing the data source disconnects the previous event stream. Check live updates for the new API.':
      '데이터 소스가 바뀌어 이전 실시간 알림 연결을 해제합니다. 새 API의 알림 설정을 확인합니다.');
    w.source={...(!changed?w.source:{}),type:'endpoint',method:'GET',path,resultKey:'data',
      controllerId:route.controllerId,handlerName:route.handlerName};
    operations.push(en?w.title+' calls GET '+path+(w.kind==='button'?' on click.':' when the screen opens.'):
      w.title+' 위젯은 '+(w.kind==='button'?'버튼을 누르면':'화면을 열면')+' GET '+path+'에 요청합니다.');
  };
  const transfer=(w,path,options)=>{
    check(typeof path==='string'&&/^\/api\/[a-zA-Z][a-zA-Z0-9_-]{0,47}\/files$/.test(path),'파일 위젯에는 /api/업무명/files를 연결합니다.');
    filePolicy({basePath:path.slice(0,-6),fileNamespace:'0'.repeat(24)});
    endpoint(path+'/multipart','POST',false,true);
    endpoint(path,'GET',false,true);
    endpoint(path+'/:fileName','GET',false,true);
    if(options.profile!==undefined){
      check(['file','image'].includes(options.profile),'일반 파일 또는 이미지 모드를 선택합니다.');
      w.config.profile=options.profile;
      w.config.maxMB=options.profile==='file'?20:5;
      w.config.chooseLabel=options.profile==='file'?(en?'Choose a file':'파일 선택'):(en?'Choose an image':'이미지 선택');
    }
    if(options.showPublicLinks!==undefined){
      check(typeof options.showPublicLinks==='boolean','선택한 공개 링크 설정을 확인합니다.');
      w.config.showPublicLinks=options.showPublicLinks;
      if(options.showPublicLinks){
        endpoint(path+'/access','GET',false,true);
        endpoint(path+'/publish/:fileName','POST',false,true);
        endpoint(path+'/unpublish/:fileName','POST',false,true);
        warnings.add(en?'The public link option appears only when the server allows it. Each file starts unchecked.':
          '서버에서 허용한 계정에만 공개 옵션이 보입니다. 새 파일마다 체크가 해제됩니다.');
      }
    }
    w.config.api=path;
    w.config.showList=true;
    w.source=null;
    operations.push(en?'Upload via POST '+path+'/multipart and load the file list via GET '+path+'.':
      '파일을 POST '+path+'/multipart로 전송하고 GET '+path+'에서 목록을 조회합니다.');
  };
  check(Array.isArray(actions)&&inRange(actions.length,36),'한 번에 편집할 작업은 1개부터 36개까지 지정합니다.');
  for(const a of actions) {
    if (a.op==='selectScreen' || a.screen) {
      selected=selectPage(project,a.screen);
      operations.push(en?'Select '+selected.title+'.':selected.title+' 화면을 선택합니다.');
      if(a.op==='selectScreen') continue;
    }
    if (a.op==='framework') {
      check(['vue3','react'].includes(a.framework),'Vue 3 또는 React를 선택합니다.');
      config.clientFramework=a.framework==='vue3'?'vue':'react';
      const framework=a.framework==='vue3'?'Vue 3':'React';
      operations.push(en?'Export as '+framework+'.':'내보내기 형식을 '+framework+'로 설정합니다.');
      continue;
    }
    if (a.op==='addScreen') {
      const title=label(a.title);
      const path=a.path||'/page-'+(screens.length+1);
      check(typeof path==='string' && /^\/[a-z][a-z0-9-]{0,49}(?:\/[a-z][a-z0-9-]{0,49})?$/.test(path) &&
        !/^\/(?:api|admin|auth|login)(?:\/|$)/.test(path),'새 화면 경로는 /summary처럼 지정합니다.');
      if(screens.some(s=>s.path===path||s.title===title)) conflict('이미 있는 화면의 제목 또는 경로입니다.');
      selected={id:id('composite'),kind:'composite',screenKind:'empty',title,path,
        header:{kind:'page-title',title,subtitle:''},rows:[],params:[],customVars:[],customFns:[]};
      screens.push(selected);
      layout.sidebar??={};
      layout.sidebar.items??=[];
      layout.sidebar.items.push({id:id('menu'),label:title,path,icon:'bi-grid',screenId:selected.id});
      operations.push(en?'Add the '+title+' screen and menu item at '+path+'.':title+' 화면과 메뉴를 '+path+' 경로에 추가합니다.');
      continue;
    }
    if (a.op==='layout'&&a.layout) {
      check(['sidebar-left','sidebar-right','sidebar-both','sidebar-dark','top-nav','top-and-side'].includes(a.layout),'메뉴 위치를 확인합니다.');
      layout.kind=a.layout;
      operations.push(en?'Set the project menu layout to '+a.layout+'.':'프로젝트 메뉴를 '+a.layout+' 형식으로 변경합니다.');
      if(a.count==null) continue;
    }
    selected??=selectPage(project,screenId);
    const page=selected;
    if (a.op==='renameScreen') {
      const title=label(a.title);
      const originalTitle=page.title;
      if(screens.some(s=>s!==page&&s.title===title)) conflict('이미 사용 중인 화면 제목입니다.');
      page.title=title;
      page.header={kind:'page-title',...page.header,title};
      for (const item of layout.sidebar?.items||[]) if(item.screenId===page.id || !item.screenId&&item.path===page.path) item.label=title;
      for (const {w} of widgets(page)) if (w.title===originalTitle) w.title=title;
      operations.push(en?'Rename the screen and menu item from '+originalTitle+' to '+title+'.':'화면 제목과 메뉴를 '+originalTitle+'에서 '+title+'로 변경합니다.');
      continue;
    }
    if (a.op==='layout') {
      check([1,2,3,4].includes(a.count),'화면은 1~4열로 배치합니다.');
      const items=widgets(page).map(item=>item.w);
      check(items.length,'먼저 화면에 위젯을 추가합니다.');
      const rows=[];
      while(items.length) {
        const group=items.splice(0,a.count);
        while(group.length<a.count) {
          const space=newWidget('markdown');
          space.id=id('wdg_space');
          space.title='';
          space.style={...space.style,padding:0,border:false};
          group.push(space);
        }
        const row=newRow(group),prior=page.rows[rows.length];
        if(prior) {row.id=prior.id;row.style=prior.style||row.style;}
        rows.push(row);
      }
      page.rows=rows;
      operations.push(en?'Keep the widgets in order and arrange them in '+a.count+' column(s).':'위젯 순서를 유지하며 '+a.count+'열로 배치합니다. 빈 칸은 다음 위젯이 채웁니다.');
      continue;
    }
    if (a.op==='addWidget'||a.op==='editWidget') {
      const added=a.op==='addWidget';
      const w=added?newWidget(a.kind):selectWidget(page,a).w;
      if (a.title!=null) {
        w.title=label(a.title);
        if(w.kind==='button') w.config.label=w.title;
      }
      if (a.body!=null || added&&w.kind==='markdown') {
        check(w.kind==='markdown','안내 문구를 표시할 위젯을 선택합니다.');
        w.config.body=label(a.body,true);
      }
      if (a.limit!=null) {
        check(lists.includes(w.kind)&&inRange(a.limit,100),'목록 표시 개수는 1~100으로 지정합니다.');
        w.config[w.kind==='listPaged'?'perPage':'maxRows']=a.limit;
      }
      if(a.style) w.style={...w.style,...styleFor(a.style)};
      if(w.kind==='fileTransfer') transfer(w,a.path||w.config.api||fixedPath(defaultApi())+'/files',a);
      else if(a.path || added&&allowedEndpoints.includes(w.kind)) connect(w,a.path||defaultApi());
      if (added) position(page,w,a,newRow);
      operations.push((en?(added?'Add ':'Edit ')+(w.title||w.kind)+'.'+(a.body?' Text “'+a.body+'”.':'')+(a.limit?' Show '+a.limit+' rows.':''):
        (w.title||w.kind)+' 위젯을 '+(added?'추가':'수정')+'합니다.'+
        (a.body?' 문구는 “'+a.body+'”입니다.':'')+(a.limit?' 표시 개수는 '+a.limit+'개입니다.':''))+
        (a.style?' '+Object.entries(a.style).map(([k,v])=>k+'='+v).join(', '):''));
      continue;
    }
    const item=selectWidget(page,a);
    const {w}=item;
    if(a.op==='moveWidget'||a.op==='deleteWidget') {
      const moving=a.op==='moveWidget';
      check(!moving || a.row!=null || a.column!=null,'옮길 행과 열 번호를 지정합니다.');
      detach(page,item,!moving);
      if (moving) position(page,w,a,newRow);
      operations.push(en?(moving?'Move '+(w.title||w.kind)+' to row '+(a.row||1)+', column '+(a.column||1)+'.':'Remove '+(w.title||w.kind)+'.'):
        (w.title||w.kind)+' 위젯을 '+(moving?
        (a.row==='last'?'마지막':a.row||1)+'행 '+(a.column||1)+'열로 이동합니다.':'삭제합니다.'));
    } else if(['columns','label','hideColumn','addColumn'].includes(a.op)) {
      const columns=updateColumns(w,a);
      operations.push(en?'Show '+columns+' in '+(w.title||w.kind)+'.':(w.title||w.kind)+' 목록에 '+columns+' 열을 표시합니다.');
    } else if(a.op==='connect') {
      connect(w,a.path||w.source?.path||defaultApi());
    } else if(a.op==='subscribe') {
      check(lists.includes(w.kind)&&w.source?.type==='endpoint'&&w.source.method==='GET','실시간 알림을 받을 GET 목록 위젯을 선택합니다.');
      if (a.enabled===false) {
        delete w.source.realtime;
        delete w.source.streamPath;
        operations.push(en?'Turn off live updates for '+w.title+'.':w.title+' 위젯의 실시간 알림을 해제합니다.');
      } else {
        const stream=fixedPath(w.source.path)+'/events';
        check(!a.path || a.path===stream,'목록과 같은 업무의 알림 API를 연결합니다.');
        endpoint(w.source.path);
        endpoint(stream,'GET',true);
        w.source.realtime=true;
        w.source.streamPath=stream;
        operations.push(en?'Reload GET '+w.source.path+' when an event arrives from GET '+stream+'.':
          'GET '+stream+' 알림을 받으면 GET '+w.source.path+' 목록을 다시 조회합니다.');
      }
    } else fail('지원하지 않는 화면 편집 작업입니다.');
  }
  return {project,selected:selected||screens.find(s=>s.id===screenId)||screens[0],
    operations,warnings:[...warnings],bindings:[...bindings.values()]};
}
