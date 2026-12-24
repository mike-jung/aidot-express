// The model proposes a small vocabulary of edits. It never supplies a document,
// code, expressions, authentication headers, HTML or an approval decision.
import { fail } from './studioCrudSchema.mjs';

const string = {type:'string'};
const index = {type:'integer',minimum:1};
const operations = ['selectScreen','addScreen','renameScreen','layout','framework','addWidget',
  'editWidget','moveWidget','deleteWidget','columns','label','hideColumn','addColumn','connect','subscribe','restore'];
const kinds = ['list','listPaged','chart','stat','detail','timeline','calendar','markdown','button','fileTransfer'];
const layouts = ['sidebar-left','sidebar-right','sidebar-dark','sidebar-both','top-nav','top-and-side'];
const properties = {
  op:{type:'string',enum:operations}, kind:{type:'string',enum:kinds},
  screen:{...string,description:'Existing screen ID, path or exact title'},
  widget:{...string,description:'Existing widget ID or exact title'}, number:index,
  title:string, body:string, path:{...string,description:'Literal local /api/... or new page path'},
  row:index,column:index,limit:index,count:index,style:{type:'object',properties:{bgColor:string,height:index,padding:{type:'integer'},border:{type:'boolean'},shadow:string},additionalProperties:false},layout:{type:'string',enum:layouts},
  framework:{type:'string',enum:['vue3','react']},enabled:{type:'boolean'},
  profile:{type:'string',enum:['image','file']},showPublicLinks:{type:'boolean'},
  columns:{type:'array',items:{type:'object',properties:{name:string,label:string},required:['name'],additionalProperties:false}},
  field:string,label:string,
};
export const screenEditTool = {type:'function',function:{
  name:'screen_edit',
  description:'Propose ordered changes to a saved designer project only. Use the last project unless specified. Rows, widget numbers and columns start at 1. connect binds a local GET on mount. subscribe refreshes via SSE. Only delete or restore when explicitly requested.',
  parameters:{type:'object',additionalProperties:false,required:['actions'],properties:{
    projectId:index,projectName:string,
    actions:{type:'array',maxItems:24,items:{type:'object',additionalProperties:false,properties,required:['op']}},
  }},
}};

const undo = /되돌|원상\s*복|원래대로|원본\s*복|복원|마지막\s*(?:변경|편집|수정)\s*취소|\b(?:undo|restore|revert)\b/i;
const remove = /삭제|없애|지워|제거|빼\s*줘|숨겨|숨기|\b(?:delete|remove|hide)\b/i;
const edit = /추가|만들|생성|넣|붙|연결|매핑|설정|수정|편집|변경|바꿔|바꾸|바꿀|배치|표시|새로\s*고|구독|옮|이동|정렬|전환|보이|보여|자동|적용|고쳐|켜|끄|꺼|해제|열어|선택|\b(?:add|create|insert|set|move|arrange|edit|change|rename|switch|map|connect|show|select|enable|disable|subscribe)\b/i;
const design = /위젯|실시간\s*알림\s*위젯|사이드바|레이아웃|헤더|열\s*제목|라벨|컬럼명|한\s*페이지|페이지당|onMounted|\b(?:widget|layout|sidebar|label)\b/i;
const dataSource = /데이터\s*(?:소스|원본)|\bdata\s*source\b/i;
const project = /프로젝트|기존\s*화면|저장(?:된|한)?\s*화면|방금\s*(?:추가한|만든|저장한)?\s*화면|화면\s*(?:제목|편집|수정|경로)|화면(?:에|을|의)\s*(?:있는|새|파일|알림|실시간|SSE)|\b(?:project|existing screen)\b/i;
const realtime = /\bSSE\b|실시간\s*(?:알림|갱신|연동|구독|업데이트|새로|변경)|자동\s*갱신|이벤트\s*구독|서버에서\s*변경/i;
const transfer = /공개\s*링크\s*(?:체크|버튼|옵션)|일반\s*첨부|첨부\s*파일|attachment\s*widget|file\s*widget|파일\s*(?:전송|업로드|첨부|등록|조회|목록)|(?:사진|이미지)\s*(?:업로드|전송|첨부|등록)|업로드\s*(?:위젯|영역)|file\s*(?:upload|transfer)|multipart/i;
const quotes = /["“”‘’']/g;
const tidy = value => String(value || '').normalize('NFC').trim().toLowerCase();

// A screen number and a widget number are independent. Ignore words inside a
// quoted title and never silently turn an invalid ordinal into "all screens".
const pagePattern=/(?:(\d+)\s*번(?:\s*째)?|(첫|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*번\s*째)\s*화면|\b(?:screen\s*#?\s*(\d+)|(\d+)(?:st|nd|rd|th)\s+screen|(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+screen)\b/i;
const ordinalNames=['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function pageMatch(text) {
  return pagePattern.exec(text.replace(quotes,'"').replace(/"[^"]*"/g,m=>' '.repeat(m.length)));
}
export function screenOrdinal(text) {
  const match=pageMatch(text);
  if(!match)return;
  const digits=match[1]||match[3]||match[4];
  return digits?(Number(digits)||-1):ordinalNames.indexOf((match[2]||match[5]).toLowerCase())%10+1;
}
const readOnly=/(?:[가-힣]지\s*(?:마|말|않)|\b(?:never|do not|don['’]t|what if|how (?:do|can|to))\b|^(?:do (?:we|i)|should|would|could (?:we|i)|can (?:we|i)|what|why|how|is|are|does)\b|(?:알려|확인|설명)(?:해)?\s*(?:줘|주세요|줄래|줄까요)?[.!?？]*\s*$|(?:제목|이름|데이터\s*소스|주소|레이아웃|열\s*목록)(?:을|를|만)?\s*보여|\bshow (?!only\b).*\b(?:title|screen name|layout|data source)\b|(?:야\s*해|수\s*있|인가|맞아|인데|되는지|있나|있어|었어|[가-힣]나요|니)[^?？]{0,6}[?？]\s*$)/i;
// A supplied page name is a constraint, even if it does not exist. Never
// silently fall back to an unrelated screen selected earlier in the chat.
export function namedScreen(text) {
  const t=text.replace(quotes,'"').replace(/"[^"]*"/g,' ').replace(pagePattern,' ');
  const name=t.match(/(?:^|\s)([a-z][\w-]*|[가-힣]+)\s+(?:화면(?!\s*(?:프로젝트|디자이너))|screen\b(?!\s+project))/i)?.[1];
  if(!name||/^(?:이|그|이전|기존|방금|현재|저장한|저장된|작업한|해당|같은|선택한|지금|그럼|다음|만든|추가한|편집한|생성한|새|한|첫|번째|프로젝트|디자이너|.*에서|.*의|.*번|the|this|that|its|a|an|new|existing|current|selected|my|in|on|of|from|for|as|to|by|at|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|add|select|edit|change|rename|set|arrange|move|create|show|switch|use|connect)$/i.test(name))return;
  return name;
}
export function isScreenEdit(text, prev) {
  if (typeof text !== 'string' || readOnly.test(text) || /(?:설명해|무엇|뭐야|가능해|방법|어떻게).{0,10}\??\s*$/.test(text)) return false;
  if (/^(?:how|where|what|which|when|is|does|are)\b|(?:어떤|어디|뭐|무엇|어느).*[?？]$/i.test(text.trim())) return false;
  const active = Boolean(prev?.inquiry?.kind==='screen' || prev?.lastScreen?.projectId || prev?.result?.screen?.projectId || prev?.expected?.screen?.projectId ||
    prev?.spec?.projectId || prev?.screen?.projectId || prev?.projectId);
  if (undo.test(text)) return active || project.test(text) || /화면/.test(text);
  if (!(edit.test(text) || remove.test(text) || /해\s*줘|부탁|해\s*주세요|\bdisplay only\b/i.test(text) || dataSource.test(text)&&/\buse\b/i.test(text))) return false;
  if (!active && !/프로젝트|\bproject\b/i.test(text) && /화면(?:을|도)?\s*(?:만들|생성)|\bcreate\b.*\bscreen\b/i.test(text)) return false;
  if (design.test(text) || project.test(text)) return true;
  if (active && (dataSource.test(text)||/\b(?:menu|title|columns?|fields?)\b|\b(?:show|display) only\b/i.test(text)&&!/\b(?:database|table|controller|sql|db)\b/i.test(text))) return true;
  if (!active || !/화면|위젯/.test(text)&&/(?:목록|API|데이터|레코드).{0,16}(?:조회해|불러와|테스트|가져와|호출|확인해|요청해|보여\s*줘)/i.test(text) && !/열|라벨|만\s*보여/.test(text)) return false;
  if (/(테이블|컨트롤러|콘트롤러|API\s*(?:테스트|시험)|\b(?:SQL|DB|CRUD)\b)/i.test(text) && !/화면/.test(text)) return false;
  return /화면|메뉴|화면명|위치|제목|행|열|리액트|\b(?:vue3?|react|page|screen|chart|listPaged)\b|차트|카드|대시보드|컬럼|칼럼|필드|첫째|번째|그리드|글자|목록|페이지|버튼|\/api\//i.test(text) ||
    transfer.test(text) || realtime.test(text);
}

function plannerActions(input) {
  return (input.calls || []).filter(c=>c?.name==='screen_edit').flatMap(c=>c.args?.actions||[]);
}

export function targetProject(input, projects) {
  const text = input.text.replace(quotes,'"');
  const id = text.match(/(?:프로젝트|project)\s*(?:번호|ID|아이디)?\s*[:=#]?\s*(\d+)(?:번)?|(?:^|\s|#)(\d+)\s*번?\s*(?:프로젝트|project)|^#(\d+)\s/i);
  const quoted = text.match(/(?:프로젝트(?:명| 이름)?|project)\s*[:=]?\s*"([^"]+)"|"([^"]+)"\s*(?:프로젝트|project)/i);
  const named = quoted?.[1] || quoted?.[2];
  let candidates;
  if (named) candidates=projects.filter(p=>tidy(p.name)===tidy(named));
  else if (id) candidates=projects.filter(p=>Number(p.id)===Number(id[1]||id[2]||id[3]));
  else {
    const normalized=tidy(text);
    const matches=projects.filter(p=> {
      const name=tidy(p.name);
      return normalized.includes(name+' 프로젝트') || normalized.includes('프로젝트 '+name) ||
        normalized.startsWith(name+'에서') || normalized.startsWith(name+' 화면') ||
        normalized.includes('"'+name+'" 화면');
    }).sort((a,b)=>b.name.length-a.name.length);
    if (matches.length) candidates=matches.filter(p=>p.name.length===matches[0].name.length);
    else if (/(?:\S+\s+프로젝트|프로젝트\s+\S+)/.test(text) &&
      !/(?:현재|방금|기존|이|그|저장한|선택한|같은)\s*프로젝트/.test(text)) candidates=[];
    else {
      const inquiry=input.inquiry?.kind==='screen'?input.inquiry:null;
      const recent=inquiry?inquiry.id:input.previous?.projectId || input.screen?.projectId;
      candidates=recent ? projects.filter(p=>Number(p.id)===Number(recent)) :
        inquiry?.project?projects.filter(p=>tidy(p.name)===tidy(inquiry.project)):[];
    }
  }
  if (candidates.length!==1) {
    const hint=projects.slice(0,8).map(p=>p.id+'번 '+p.name).join(', ');
    fail(hint ? '편집할 화면 프로젝트 번호나 이름을 지정합니다. '+hint : '먼저 화면 디자이너에서 프로젝트를 저장합니다.');
  }
  return Number(candidates[0].id);
}

const widgetKinds = [
  ['fileTransfer',transfer], ['listPaged',/listPaged|페이지\s*(?:목록|조회|나누기)|페이지별\s*목록|페이징/i],
  ['chart',/차트|그래프|\bchart\b/i],['stat',/통계|지표|요약|카드|\bstat\b/i],
  ['calendar',/달력|캘린더|calendar/i],['timeline',/타임라인|timeline/i],
  ['markdown',/마크다운|안내문|설명\s*문(?:구)?|안내\s*문구|텍스트|markdown/i],
  ['button',/버튼|button/i],['detail',/상세|detail/i],['list',/목록|리스트|그리드|표\s*위젯|\blist\b/i],
];
const layoutKinds = [
  ['top-and-side',/top-and-side|상단과?\s*(?:왼쪽|사이드)|상단\s*및\s*사이드/i],
  ['sidebar-right',/sidebar-right|\bright(?:-hand)? (?:menu|sidebar)\b|\b(?:sidebar|menu) (?:to |on )?(?:the )?right\b|(?:오른쪽|우측|오른)\s*(?:메뉴|사이드바|레이아웃)|(?:사이드바|메뉴)(?:를|는)?\s*(?:오른쪽|우측)/i],
  ['sidebar-left',/sidebar-left|\bleft(?:-hand)? (?:menu|sidebar)\b|\b(?:sidebar|menu) (?:to |on )?(?:the )?left\b|(?:왼쪽|좌측|왼)\s*(?:메뉴|사이드바|레이아웃)|(?:사이드바|메뉴)(?:를|는)?\s*(?:왼쪽|좌측)/i],
  ['sidebar-dark',/sidebar-dark|(?:어두운|다크)\s*(?:메뉴|사이드바)/i],
  ['sidebar-both',/sidebar-both|양쪽\s*사이드바/i],
  ['top-nav',/top-nav|\btop (?:menu|navigation)\b|\b(?:sidebar|menu) to (?:the )?top\b|(?:상단|위쪽|위)\s*(?:메뉴|네비|내비)|(?:사이드바|메뉴)(?:를|는)?\s*(?:상단|위쪽|위로)/i],
];
const number = (text,re) => Number(text.match(re)?.[1]) || undefined;
const ordinal = text=>number(text,/(\d+)\s*(?:번(?:째)?\s*위젯|번째)|위젯\s*#?(\d+)/)||
  number(text,/위젯\s*#?(\d+)/)|| ['첫','두','세','네','다섯'].findIndex(w=>text.includes(w+' 번째')||text.includes(w+'번째'))+1 || undefined;
const quoted = text=>text.match(/"([^"]+)"/)?.[1];
const kindFor = text=>widgetKinds.find(([,pattern])=>pattern.test(text))?.[0];
const cap = text=>number(text,/(?:페이지당|페이지\s*크기|한\s*페이지(?:에|당)?|최대|한\s*번에|한\s*화면(?:에)?|limit|perPage)\s*[:=]?\s*(\d+)/i) ||
  number(text,/(\d+)\s*(?:개씩|건씩|줄씩)/);
const fieldNames={이름:'name',간식명:'name',상품명:'name',가격:'price',금액:'price',판매가:'price',비고:'memo',메모:'memo',수량:'quantity',번호:'id',설명:'description',재고:'stock',날짜:'date',제목:'title'};
export const columnFieldFor=word=>Object.hasOwn(fieldNames,word)?fieldNames[word]:word;
const fields = /\b([a-zA-Z_]\w*)\s*(?:\(?\s*(?:라벨|레이블|열\s*제목|컬럼명|열\s*이름|label)\s*)?(?:[은는을를:＝=]|=>|→|->|\()\s*"?([가-힣\w· -]+?)"?(?=\)|["，,;]|\s*(?:으?로\s*(?:변경|수정|바|표시|해|설정)|$))/gi;

function columnEdits(text) {
  const actions=[];
  const explicit=text.match(/\b(?:show|display|keep) only (?:the )?(?:(?:columns?|fields?) )?([a-z_]\w*(?:(?:\s*,\s*(?:and )?| and )[a-z_]\w*)*)(?: (?:columns?|fields?))?(?: (?:on|in) (?:this |the )?(?:screen|list|table))?$/i);
  const visible=text.match(/(?:^| )([a-z_]\w*(?:(?:\s*[,，]\s*|\s*(?:와|과|및)\s*)[a-z_]\w*)*)\s*(?:(?:열|컬럼|칼럼|필드)\s*)?만\s*(?:표시|보여|보이|남겨)/i);
  if(explicit||visible){
    const columns=(explicit||visible)[1].split(/\s*[,，]\s*(?:and )?| and |\s*(?:와|과|및)\s*/i).map(name=>({name,label:name}));
    return [{op:'columns',columns}];
  }
  const labels=text.match(/((?:(?:이름|간식명|상품명|가격|금액|판매가|비고|메모|수량|번호|설명|재고|날짜|제목)\s*(?:과|와|및|,|·)?\s*)+)(?:만|(?:으?로)\s*(?:보여|표시)|\s*(?:항목|열|컬럼)(?:을|만)?\s*(?:보여|표시|남겨))/);
  if (labels) {
    const columns=labels[1].trim().split(/\s*(?:과|와|및|,|·)\s*|\s+/).filter(Boolean).map(label=>({name:fieldNames[label],label}));
    if (columns.length) actions.push({op:'columns',columns});
  }
  const reserved = /^(?:title|widget|screen|project|label|api|sse|onMounted|react|vue3?|columns?|list|listPaged|framework)$/i;
  const raw=text.match(/(?:표시\s*열|목록\s*열|컬럼|열|columns?|fields?)\s*(?:은|는|을|를|:|=)?\s*((?:[a-zA-Z_]\w*(?:\s*\([^)]*\))?\s*[,，]\s*)+[a-zA-Z_]\w*(?:\s*\([^)]*\))?)/i)
    || text.match(/((?:[a-zA-Z_]\w*(?:\s*\([^)]*\))?\s*,\s*)+[a-zA-Z_]\w*(?:\s*\([^)]*\))?)\s*(?:열|컬럼|만|순서)/i);
  if (raw) {
    const columns=raw[1].split(/[,，]/).map(v=>{
      const [,name,label]=v.trim().match(/^(\w+)(?:\s*\((.+)\))?$/);
      return {name,label:label || name};
    });
    actions.push({op:'columns',columns});
  }
  if (!raw && /(?:열|라벨|레이블|컬럼|필드|label|:|=|→|->|[a-z]\s*[은는을를]\s*["가-힣])/i.test(text)) {
    for(const [,field,label] of text.matchAll(fields)) {
      if (!reserved.test(field) && !text.includes('/'+field) && !/^(추가|연결|삭제|실시간|표시|생성|목록|구독|꺼|켜|설정|새로|수정|변경|화면|처음)/.test(label) &&
          !label.includes('해줘') && !label.includes('바꿔') && !label.startsWith('로 ')) {
        actions.push({op:'label',field,label:label.trim().replace(/으?로$/,'')});
      }
    }
  }
  return actions;
}

// Split at command boundaries only. Keep the commas in field lists and the punctuation of a caption.
function phrases(text) {
  const body=text.match(/(?:내용|본문)\s*(?:은|는|:|=)\s*(.+)$/);
  const start=(body ? text.slice(0,body.index) : text)
    .replace(/((?:새|신규)\s*화면)(?:을|를)?\s*(?:추가하고|만들고|생성하고)\s*이름(?:은|을)?\s*("[^"]+")/g,'$1 $2 추가')
    .replace(/((?:파일\s*(?:전송|업로드)|업로드|차트|목록|버튼)\s*위젯)(?:과|와)\s*(?=설명\s*문구|차트|버튼|파일\s*(?:전송|업로드))/g,'$1 추가하고 ');
  const parts=start.split(/(?:[;\n。]|[.!?](?=\s|$)|(?:\s+그리고\s+)|(?<=추가하고|바꾸고|변경하고|연결하고|옮기고|삭제하고|배치하고|표시하고|전환하고|설정하고|만들고|넣고|보여주고|해주고|해\s주고|추가한\s뒤|추가한\s후|생성한\s후|한다음)\s*,?\s+|[,，]\s*(?=(?:화면|위젯|목록에|파일\s*(?:전송|업로드)|SSE|실시간|React|Vue|차트|메뉴|레이아웃|제목|버튼|\d+\s*열)))/i).map(x=>x.trim()).filter(Boolean);
  if (body) {
    const i=parts.findLastIndex(p=>kindFor(p)==='markdown');
    if(i>=0) parts[i]+=' 내용은 '+body[1];
    else parts.push('설명 문구 내용은 '+body[1]);
  }
  return parts;
}

function styleFor(text) {
  const style={};
  if (/배경(?:색)?|색상|background|color/i.test(text)) {
    const named={흰색:'#ffffff',하얀색:'#ffffff',검은색:'#000000',노란색:'#fff3cd',연노랑:'#fff3cd',연한파랑:'#eef6ff',하늘색:'#e0f2fe',파란색:'#0d6efd',초록색:'#198754'};
    style.bgColor=text.match(/#[a-f0-9]{6}\b/i)?.[0]||named[Object.keys(named).find(n=>text.replace(/\s/g,'').includes(n))];
    if (!style.bgColor) fail('배경색은 #eef6ff처럼 여섯 자리 색상 코드로 지정합니다.');
  }
  if (/높이|height/i.test(text)) style.height=number(text,/(?:높이|height)[^\d]{0,6}(\d+)/i);
  if (/패딩|안쪽\s*여백|padding/i.test(text)) style.padding=Number(text.match(/(?:패딩|안쪽\s*여백|padding)[^\d]{0,6}(\d+)/i)?.[1]);
  if (/테두리|border/i.test(text)) style.border=!/없이|없애|끄|꺼|제거|off|none/i.test(text);
  if (/그림자|shadow/i.test(text)) style.shadow=/없이|없애|끄|꺼|제거|off|none/i.test(text)?'none':/약|살짝|sm/.test(text)?'sm':'md';
  return Object.keys(style).length ? style : undefined;
}

function titleFor(text) {
  const english=text.match(/\b(?:rename (?:the |this )?(?:screen|page)|(?:screen |page )?title)\s+(?:to |as )?"?([^"]+?)"?$/i);
  if(english)return english[1].trim();
  const next=text.match(/(?:제목|명칭|화면명|(?:화면|위젯)(?:의)?\s*이름|타이틀|title)(?:을|를|은|는|:|=)?\s*(?:"([^"]+)"|([^"<>]+?)\s*(?=(?:으?로\s*(?:해|바|고|수정|변경|지정|설정|표시)|[,，]|$)))/i);
  return next?.[1]||next?.[2]?.trim();
}

function parseOne(value) {
  const actions=[];
  const text=value.split(/(?:내용|본문)\s*(?:은|는|:|=)/)[0];
  const body=value.slice(text.length).replace(/^(?:내용|본문)\s*(?:은|는|:|=)\s*/,'').replace(/^"(.+)"$/,'$1') || undefined;
  const paths=[...text.matchAll(/\/api\/[a-zA-Z0-9_/-]+/g)].map(m=>m[0].replace(/\/$/,''));
  const events=paths.find(p=>p.endsWith('/events'));
  const files=paths.find(p=>p.endsWith('/files')||p.endsWith('/files/multipart'))?.replace(/\/multipart$/,'');
  const path=paths.find(p=>p!==events && p!==files && !p.endsWith('/multipart'));
  if(!files&&dataSource.test(text)&&(!path||paths.length!==1)) fail('데이터 소스로 사용할 등록된 GET API 주소 하나를 지정합니다.');
  const screenPath=text.match(/(?:^|[\s"'])\/(?!api\/)([a-z][a-z0-9/-]*)/)?.[1];
  const titled=titleFor(text);
  const screenTitle=text.match(/"([^"]+)"\s*(?:화면|페이지|screen)/i)?.[1];
  const newScreen=/(?:화면|페이지|screen)(?:을|를|도)?\s*(?:추가|만들|생성)|(?:새|신규)\s*(?:화면|페이지)|(?:add|create)\s+(?:a\s+)?screen/i.test(text);
  if (newScreen) {
    const title=screenTitle||titled||quoted(text)||text.match(/(?:^|\s)([가-힣A-Za-z0-9]+)\s*화면(?:을)?\s*(?:추가|만들|생성)/)?.[1];
    actions.push({op:'addScreen',title,path:screenPath?'/'+screenPath:undefined});
  } else {
    const screen=screenTitle||text.match(/(?:화면|screen)\s*(?:ID|아이디)\s*[:=#]?\s*([\w-]+)/i)?.[1]||
      (screenPath?'/'+screenPath:undefined);
    if (screen) actions.push({op:'selectScreen',screen});
  }
  if (/\b(?:react|vue3?)\b|리액트|뷰\s*3/i.test(text)) {
    actions.push({op:'framework',framework:/react|리액트/i.test(text)?'react':'vue3'});
  }
  const layout=layoutKinds.find(([,pattern])=>pattern.test(text))?.[0];
  const grid=text.match(/(?:^|\s)(\d+|한|두|세|네)\s*(?:열|단|columns?)(?:로|씩|\s*(?:배치|구성|레이아웃|정렬|그리드))/i)
    ||text.match(/\b(?:layout (?:to |with )?|arrange (?:(?:this |the )?(?:widgets|screen|page) )?in )([1-4]|one|two|three|four)[ -]columns?\b/i);
  const count=grid ? Number(grid[1])||({한:1,두:2,세:3,네:4,one:1,two:2,three:3,four:4})[grid[1].toLowerCase()]:undefined;
  if (layout||grid&&!/옮겨|이동|옮기|\bmove\b/.test(text)) actions.push({op:'layout',layout,count});
  const kind=kindFor(text.replace(/"[^"]*"/g,''));
  const widget=text.match(/"([^"]+)"\s*위젯|(?:위젯|widget)\s*(?:ID|아이디)\s*[:=#]?\s*([\w-]+)/i);
  const numberInText=ordinal(text.split(/(?:위젯|차트|목록|카드|파일\s*전송|설명\s*문구)(?:을|를|은|는|의)/)[0].replace(/(?:\d+|첫|두|세|네)\s*번(?:째)?\s*(?:행|줄|열|프로젝트)/g,''));
  const selector={number:numberInText || number(text,/위젯\s*#?(\d+)/),widget:widget?.[1]||widget?.[2],kind};
  const widgetTitle=Boolean(/위젯|버튼|차트|카드|그리드|목록(?:의)?\s*제목|표\s*제목/.test(text));
  if (titled && !widgetTitle && !newScreen && !/라벨|열\s*제목|컬럼명/.test(text)) actions.push({op:'renameScreen',title:titled});
  const moving=/옮기|옮겨|이동|순서|\bmove\b/i.test(text)&&!layout;
  const row=number(text,/(\d+)\s*(?:번(?:째)?)?\s*(?:행|줄|row)/i) ||
    ['첫','두','세','네','다섯'].findIndex(n=>text.replace(/\s+/g,'').includes(n+'번째행'))+1 ||
    (/맨\s*(위|앞)|최상단/.test(text)?1:/맨\s*(아래|뒤)|최하단/.test(text)?'last':undefined);
  const column=number(text,/(\d+)\s*(?:번(?:째)?)?\s*열/);
  const limit=cap(text);
  const style=styleFor(text);
  const sse=realtime.test(text) || Boolean(events);
  const file=kind==='fileTransfer' || Boolean(files);
  const options={};
  if(file){
    if(/(?:일반\s*파일|첨부\s*파일|일반\s*첨부|문서\s*업로드|profile=file|general file|attachment)/i.test(text))options.profile='file';
    else if(/(?:이미지|사진|profile=image|\bimage\b)/i.test(text))options.profile='image';
    if(/(?:공개\s*링크|공개\s*여부|public\s*links?)/i.test(text)){
      options.showPublicLinks=!/(?:숨겨|숨기|표시하지|제외|끄기|꺼|감춰|\b(?:hide|disable|without)\b)/i.test(text);
    }
  }
  const extraColumn=text.match(/(?:^| )"?([a-z_]\w*|이름|가격|메모|간식명|상품명|판매가|비고|수량|금액)"?\s*(?:열|컬럼|칼럼|필드)(?:을|를|도)?\s*(?:추가|넣어|다시\s*(?:보여|표시))/i)
    ||text.match(/\b(?:add|show) (?:the )?"?([a-z_]\w*)"? (?:column|field)(?: again| to (?:the |this )?list)?$/i);
  if(extraColumn&&!newScreen&&!file&&!sse&&!path){
    const field=columnFieldFor(extraColumn[1]);
    actions.push({op:'addColumn',...selector,field,label:extraColumn[1]});
    return actions;
  }
  const add=/(?:추가|붙|넣|생성|만들|새\s*위젯|새로운|삽입|배치|\b(?:add|insert|create)\b)/i.test(text);
  const addWidget=(kind || file) && (add || newScreen) && !grid && !moving && !dataSource.test(text) &&
    (!sse || /(?:목록|차트|그리드)\s*위젯(?:을|도|를)?\s*추가/.test(text) || file);
  const deleting=remove.test(text)&&options.showPublicLinks!==false&&!sse&&!/테두리|그림자/.test(text);
  if (deleting) {
    const hidden=text.match(/(?:^|\s)([a-z][a-z0-9_]*|이름|가격|메모|간식명|상품명|판매가|비고|수량|금액)\s*(?:열|컬럼|칼럼|필드)?(?:을|를|은|는)?\s*(?:삭제|제거|지워|빼|숨겨|숨기)/i)
      || text.match(/\b(?:hide|remove) (?:the )?(?:(?:column|field) )?"?([a-z_]\w*)"? (?:column|field)\b/i);
    if(hidden&&!/^(?:widget|file|chart|list)$/i.test(hidden[1])) {
      actions.push({op:'hideColumn',...selector,field:columnFieldFor(hidden[1])});
      return actions;
    }
    if(/숨겨|숨기|\bhide\b|(?:열|컬럼|필드|행|레코드|데이터|내용|이미지|사진)(?:을|를|만)?\s*(?:삭제|제거|지워|빼)/i.test(text)||
       !/위젯|widget|차트|카드|버튼|설명\s*문구|안내문|그리드|타임라인|달력/i.test(text)) {
      fail('삭제할 위젯 또는 목록에서 숨길 열을 정확히 지정합니다. 저장된 데이터는 지우지 않습니다.');
    }
    if (!kind&&!selector.number&&!selector.widget) fail('삭제할 위젯의 이름 또는 번호를 지정합니다.');
    if (/프로젝트(?:를|을)?\s*삭제|화면(?:을|를)?\s*삭제|삭제하지/.test(text)) fail('위젯 삭제만 지원합니다. 삭제할 위젯을 다시 확인합니다.');
    actions.push({op:'deleteWidget',...selector});
    return actions;
  }
  if (addWidget) {
    const title=widgetTitle && titled || widget?.[1] || (!screenTitle && !body ? quoted(text) : undefined);
    actions.push({op:'addWidget',kind:file?'fileTransfer':kind,title,body,limit,path:file?files:path,style,row,column,...options});
  } else if (moving) actions.push({op:'moveWidget',...selector,row,column});
  else if ((widgetTitle && titled)||style||limit||body||file) {
    actions.push({op:'editWidget',...selector,kind:file?'fileTransfer':kind,
      title:widgetTitle?titled:undefined,limit,body,style,path:file?files:undefined,...options});
  }
  if (!file && (path&&!addWidget || /onMounted|화면(?:이|을)?\s*(?:처음\s*)?(?:열릴|보일|열리|띄울|시작)|자동\s*(?:조회|요청)/i.test(text))) {
    actions.push({op:'connect',...selector,path});
  }
  if (sse) {
    if (!events && paths.length===1 && !/목록|조회|onMounted/i.test(text)) fail('실시간 알림에는 등록된 /api/업무명/events 경로를 지정합니다.');
    actions.push({op:'subscribe',...selector,kind:file?undefined:kind,path:events,enabled:!/(?:끄|꺼|해제|중지|없애|삭제|제거|하지\s*않|사용\s*안|disable|\boff\b)/i.test(text)});
  }
  if (!file && !newScreen && !style && !widgetTitle && !titled || /라벨|레이블|컬럼|필드|표시\s*열|열\s*제목/.test(text)) {
    for(const action of columnEdits(text)) actions.push({...selector,...action});
  }
  return actions;
}

export function commands(input) {
  if(readOnly.test(input.text)) fail('조회나 변경 금지 요청으로 화면을 편집할 수 없습니다.');
  const page=pageMatch(input.text);
  let normalized=input.text;
  if(page){
    normalized=input.text.slice(0,page.index)+(/화면/.test(page[0])?'화면':'screen')+input.text.slice(page.index+page[0].length);
    if(pageMatch(normalized))fail('한 번에 하나의 화면 번호를 지정합니다.');
  }
  const text=normalized.replace(quotes,'"').replace(/(?:프로젝트|(?:\bin\s+|\bof\s+)?project)\s*(?:번호|ID|아이디)?\s*[:=#]?\s*(?:\d+번?|"[^"]+")|(?:\d+\s*번?|"[^"]+")\s*(?:프로젝트|project)/ig,'')
    .replace(/\btitle of (?:the |this )?screen\b/ig,'screen title').replace(/[ \t]+/g,' ').trim();
  if (undo.test(text)) return [{op:'restore'}];
  if (/비밀번호|인증정보|(?:access|refresh)[_-]?token|api[_-]?key|password|authorization|bearer\s/i.test(text)) fail('인증정보는 대화 또는 화면 문구로 입력하지 않습니다.');
  if (/(?:[a-z]+:)?\/\/|[<>§{}]|(?:\/api\/[a-z0-9_/-]*[?%#.\\:])|\b(?:POST|DELETE|PUT|PATCH)\s+\/api/i.test(text)) {
    fail('등록된 로컬 GET 경로와 일반 텍스트만 지정할 수 있습니다.');
  }
  if (/(?:위젯|차트|카드|설명\s*문구)\s*[2-9]\d*\s*개/.test(text)) fail('각 위젯의 유형과 제목을 한 개씩 나열합니다.');
  let actions=phrases(text).flatMap(parseOne);
  for (let i=1;i<actions.length;i++) {
    const a=actions[i],prev=actions[i-1];
    if(a.op==='editWidget'&&a.kind==='fileTransfer'&&a.showPublicLinks!==undefined&&
       prev.op==='addWidget'&&prev.kind==='fileTransfer'&&!a.widget&&!a.number&&!a.path&&!a.title&&!a.style){
      prev.showPublicLinks=a.showPublicLinks;
      actions.splice(i--,1);
      continue;
    }
    if(a.op==='editWidget'&&a.style&&!a.kind&&!a.number&&!a.widget&&prev.op==='editWidget') {
      Object.assign(a,{kind:prev.kind,number:prev.number,widget:prev.widget});
    }
  }
  if (!actions.length) {
    // Fallback for alternate wording. A model cannot request deletion/restoration, or invent paths and names.
    actions=plannerActions(input);
    for (const a of actions) {
      if (!a || !operations.includes(a.op) || ['deleteWidget','restore'].includes(a.op) ||
        Object.keys(a).some(key=>!Object.hasOwn(properties,key)) ||
        [a.path,a.title,a.body,a.label,a.field,a.widget,a.screen].some(v=>v!=null && (typeof v!=='string' || !text.includes(v)))) {
        fail('편집할 화면과 바꿀 내용을 명확히 지정합니다.');
      }
    }
  }
  if (!actions.length) fail('화면 제목, 위젯, 열, 레이아웃 또는 API 연결 중 바꿀 내용을 지정합니다.');
  return JSON.parse(JSON.stringify(actions));
}
