// Pagination uses the existing /paged convention, the registered controller
// and db.executeList. No endpoint, SQL fragment or operator comes from a model.
import {fail} from './studioCrudSchema.mjs';

const feature=/\blistPaged\b|\/paged\b|페이지\s*(?:네이션|별|조회|나누기|단위)|페이징|\b(?:pagination|paginated|paged)\b/i;
const pageWords=/(?:다음|이전|앞|첫|마지막|\d+\s*번?(?:째)?)\s*페이지|페이지\s*(?:당|번호|크기|\d)|한\s*페이지|\d+\s*(?:건|개|행)씩|\b(?:next|previous|first|last|per)\s+page\b|\b(?:page|perPage|pageSize)\s*[:=]?\s*\d+/i;
const metadata=/요청\s*(?:주소|항목|인자)|주소|파라미터|매개변수|입력\s*(?:값|항목)|필수|경로|지원|있(?:어|나요|니|습니까)|설명|가능|\b(?:parameters?|fields?|endpoint|path|url|support|available|require[ds]?|explain)\b/i;
const change=/추가(?:해|하|해줘|\s*부탁|\s*$)|생성|만들|만드|붙여|넣어|구현|포함시켜|구성해|켜\s*줘|수\s*있게\s*해\s*줘|\b(?:generate|create|build|implement|add|enable|include|extend)\b/i;
const query=/조회|보여|목록|가져|불러|읽어|확인|요청해|호출|시험|테스트|넘겨|이동|\b(?:get|fetch|show|load|test|call|list|read|display)\b/i;
const counts=['한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
const cardinal='one two three four five six seven eight nine ten'.split(' ');
const ordinal='first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ');
const countKo=new RegExp('(?<![가-힣])('+counts.join('|')+')(?=\\s*(?:건|개|행)\\s*씩)','g');
const orderKo=new RegExp('(?<![가-힣])('+counts.join('|')+')\\s*번\\s*째\\s*페이지','g');
const countEn=new RegExp('\\b('+cardinal.join('|')+')(?=\\s+(?:(?:items?|rows?|records?)\\s+)?per page\\b)','gi');
const orderEn=new RegExp('\\b('+ordinal.join('|')+')\\s+page\\b','gi');
function pageNumbers(text){
  return text.replace(countKo,(_,n)=>String(counts.indexOf(n)+1))
    .replace(orderKo,(_,n)=>String(counts.indexOf(n)+1)+'페이지')
    .replace(countEn,(_,n)=>String(cardinal.indexOf(n.toLowerCase())+1))
    .replace(orderEn,(_,n)=>'page '+(ordinal.indexOf(n.toLowerCase())+1))
    .replace(/\b(\d+)(?:st|nd|rd|th)\s+page\b/gi,'page $1')
    .replace(/(건|개|행)\s+씩/g,'$1씩');
}
function expandNavigation(text,prior){
  if(!prior)return text;
  const m=/^(?:그럼\s*|그러면\s*)?(다음|이전|처음|마지막|맨\s*앞|맨\s*뒤|next|previous|first|last)(?:으로|은|는|도|요|\s*please)?[\s.!?？]*$/i.exec(text.trim());
  if(!m)return text;
  const word=m[1].replaceAll(' ','').toLowerCase();
  if(word==='맨뒤')return '마지막 페이지';
  if(word==='맨앞'||word==='처음')return '첫 페이지';
  return word+(/[가-힣]/.test(word)?' 페이지':' page');
}
export const pageWord=n=>ordinal.includes(n)||/^(?:next|previous|prev|last|per|paginated|paged|listpaged|paging|pagination|perpage|pagesize|pages)$/.test(n);
export function pageTarget(text){
  const s=pageNumbers(stripPagedQuery(text).toLowerCase());
  const named=s.match(/\b(?:page\s+\d+|(?:next|previous|last)\s+page)\s+of\s+(?:the\s+)?([a-z][a-z0-9_]*)\b/)?.[1]||
    s.match(/\b(?:listpaged|pagination|paging)(?:\s+api)?\s+(?:to|on|for|in)\s+(?:the\s+)?([a-z][a-z0-9_]*)\b/)?.[1]||
    s.match(/(?:^|\s)([a-z][a-z0-9_]*)\s*(?:의|에서|에)?\s*(?:목록|리스트|listpaged\b|페이징|페이지(?:별|네이션|당)|\d+\s*페이지)/)?.[1];
  return named&&!pageWord(named)&&!/^(?:does|has|is|what|where|about|call|run|test|fetch|explain|with|invoke|me|enable)$/.test(named)?named:undefined;
}

export function pageIntent(text,prev){
  if(typeof text!=='string'||text.length>500)return;
  text=pageNumbers(expandNavigation(stripPagedQuery(text),prev?.pageCursor));
  if(/화면|위젯|디자이너|로그인\s*기록|모니터|통계|전문|컬렉션|파일|업로드|다운로드|실시간|\b(?:EAI|MCI|SSE|screen|widget|designer|logs?|collection|upload|download|vue3?|react)\b/i.test(text))return;
  if(prev?.pageCursor&&!change.test(text)&&!/(?:\/api\/|컨트롤러|콘트롤러|테이블|controller|table|page\s+\d|per page|페이지당|\d\s*페이지)/i.test(text)&&
    /^(?:이\s*상태에서\s*)?(?:지금|현재|방금|전체|총|몇|페이지\s*수|[?]?how many pages\b|what (?:is )?(?:the )?(?:current |total )?page\b|which page\b)/i.test(text)&&
    /페이지|\bpages?\b/i.test(text))return 'summary';
  const f=feature.test(text),unit=pageWords.test(text);
  const refine=prev?.pageCursor&&!change.test(text)&&!/(?:테이블|컨트롤러|콘트롤러|서비스|파라미터|컬럼|필드|서버|\/api\/|등록|저장|수정|삭제|\b(?:controller|table|server|service|parameter|field|column|post|put|delete|patch)\b)/i.test(text)&&
    /(?:조건\s*없이|(?:가격|이름|수량|재고|분류|메모|상품명|제품명).{0,32}(?:이상|이하|초과|미만|인\s)|\b(?:clear|without) filters?\b|[a-z_][a-z0-9_]*\s*(?:[=<>]| at (?:least|most) | between ))/i.test(text);
  if(!f&&!unit&&!refine)return;
  if(!f&&(!prev?.spec?.table||/^screen/.test(prev.kind))&&!pageTarget(text)&&!/(?:목록|조회|테이블|컨트롤러|콘트롤러|\/api\/|\b(?:api|controller|records?|list|table)\b)/i.test(text))return;
  if(/(?:수정|삭제|지워|덮어|보내지|생성하지|만들지|등록해|저장해|제거|제외|빼\s*줘|\b(?:POST|PATCH|PUT|DELETE|remove|replace|disable|write|update|drop|insert|alter|paged APIs)\b)/i.test(text))return 'invalid';
  if(/어떻게|방법|설명|\b(?:how (?:to|do|can|would)|explain)\b/i.test(text))return 'describe';
  if(change.test(text)&&!/(?:몇|어떻게|가능|예시|있나요|있어\?|방법|\b(?:how|what|if|could we|can we)\b)/i.test(text))return 'crud';
  if(f&&metadata.test(text)&&!change.test(text))return 'describe';
  if(!change.test(text)&&(query.test(text)||unit||refine||/\/paged\b/i.test(text)))return 'api_test';
}

const integer=(minimum,maximum)=>({type:'integer',minimum,maximum,coerce:true,in:'query',required:false});
const pageRules={page:integer(1,1000000),perPage:integer(1,100)};
export function paginationShape(spec){
  const rules={...pageRules},filters=[];
  const push=(key,column,op,rule)=>{
    if(Object.keys(rules).some(n=>n.toLowerCase()===key.toLowerCase()))fail('페이지 요청 이름과 컬럼 이름이 겹칩니다. '+key);
    rules[key]=rule;
    filters.push({key,column,op});
  };
  for(const f of spec.fields){
    const numeric=f.type==='int';
    const rule=numeric?integer(-2147483648,2147483647):
      {type:'string',in:'query',required:false,maxLength:Math.min(f.length??200,200)};
    push(f.name,f.name,'=',rule);
    if(numeric){
      const suffix=f.name[0].toUpperCase()+f.name.slice(1);
      push('min'+suffix,f.name,'>=',rule);
      push('max'+suffix,f.name,'<=',rule);
    }
  }
  return {rules,filters};
}

export function pagedSql(spec,table){
  const {filters}=paginationShape(spec);
  const columns=['id',...spec.fields.map(f=>f.name)].join(', ');
  const conditions=filters.map(({key,column,op})=>'(:'+key+' IS NULL OR '+column+' '+op+' :'+key+')');
  return '\n-- @name: findPaged\nSELECT '+columns+' FROM '+table+'\nWHERE '+conditions.join('\n  AND ')+'\nORDER BY id DESC;\n';
}
export function pagedCode(code,spec,service){
  if(!spec.pagination)return code;
  const {filters}=paginationShape(spec);
  const needle=service?'db.executeList(sql, {}, { page: opts.page, perPage: opts.perPage })':'.listPaged({ page: params.page, perPage: params.perPage })';
  if(!code.includes(needle))fail('페이지 조회 생성기와 모듈이 일치하지 않습니다.',500);
  const binding=filters.map(({key})=>'      '+key+': opts.'+key+' ?? null').join(',\n');
  return code.replace(needle,service?'db.executeList(sql, {\n'+binding+'\n    }, { page: opts.page, perPage: opts.perPage, maxPerPage: 100 })':'.listPaged(params)');
}

export function stripPagedQuery(text){
  return text.replace(/(\/api\/[a-z][a-z0-9_]*\/paged)\?[^\s]*/i,'$1');
}

const aliases={가격:'price',이름:'name',상품명:'name',제품명:'name',메모:'memo',수량:'quantity',재고:'stock',분류:'category'};
export function pagedQuery(text,spec,previous,en=false){
  const bad=()=>fail(en?'Specify one page (1 or higher), perPage (1–100) and registered filters only.':
    '페이지는 1 이상, perPage는 1~100입니다. 등록된 조건만 지정합니다. 예: /api/'+spec.table+'/paged?page=1&perPage=10');
  if(!spec.pagination)fail(en?'Add listPaged to this controller first.':'먼저 이 컨트롤러에 listPaged 페이지 조회를 추가합니다.',409);
  const {rules,filters}=paginationShape(spec);
  const values={},keys=Object.keys(rules);
  const assign=(raw,value)=>{
    const key=keys.find(k=>k.toLowerCase()===raw.toLowerCase());
    if(!key||Object.hasOwn(values,key)||!value||/[\x00-\x1f\x7f]/.test(value))bad();
    const rule=rules[key];
    if(rule.type==='integer'){
      if(!/^-?\d+$/.test(value)||Number(value)<rule.minimum||Number(value)>rule.maximum)bad();
      values[key]=Number(value);
    }else{
      if(value.length>rule.maxLength)bad();
      values[key]=value;
    }
  };
  const raw=/\/api\/[a-z][\w]*\/paged\?(\S+)/i.exec(text)?.[1]?.replace(/([?&]?(?:page|perPage|m(?:in|ax)\w+)=\d+)\.$/i,'$1');
  if(raw){
    if(/[#\\;]|%(?![0-9a-f]{2})/i.test(raw))bad();
    for(const entry of raw.split('&')){
      const pair=/^([a-z_]\w*)=([^=]+)$/i.exec(entry);
      if(!pair)bad();
      try{assign(pair[1],decodeURIComponent(pair[2].replace(/\+/g,' ')));}catch{bad();}
    }
  }
  let rest=pageNumbers(expandNavigation(stripPagedQuery(text),previous)).replace(/\/api\/\S+/gi,' ').replace(/[.!?？]+\s*$/,'')
    .replace(/\b\d{1,3}(?:,\d{3})+(?=\s*(?:원|이상|이하)|\b)/g,n=>n.replaceAll(',',''));
  if(/\d\.\d|페이지로\s*나눠|(?:다음|next)\s*(?:페이지|page).*(?:이전|previous|prev)\s*(?:페이지|page)/i.test(rest))bad();
  rest=rest.replace(/(?:페이지당|한\s*페이지(?:에|당)?|페이지\s*크기|\b(?:perPage|pageSize|page size|limit))\s*[:=]?\s*(-?\d+)(?![\d.])|(-?\d+)\s*(?:(?:개|건|행)씩|(?:items?|rows?|records?)?\s*per page\b)/gi,(_,a,b)=>{assign('perPage',a||b);return ' ';});
  rest=rest.replace(/(-?\d+)\s*(?:번(?:째)?\s*)?페이지(?!당)|(?:\bpage\b|페이지\s*번호)\s*[:=#]?\s*(-?\d+)(?![\d.])/gi,(_,a,b)=>{assign('page',a||b);return ' ';});
  const step=/(?:다음|next)\s*(?:페이지|page)/i.test(rest)?1:/(?:이전|앞|previous|prev)\s*(?:페이지|page)/i.test(rest)?-1:0;
  const first=/(?:첫|처음|first)\s*(?:번째\s*)?(?:페이지|page)/i.test(rest);
  const last=/(?:마지막|last)\s*(?:페이지|page)/i.test(rest);
  if(step&&!previous||last&&!previous?.totalPages)fail(en?'Fetch the first page before navigating.':'먼저 첫 페이지를 조회합니다.');
  if([step,first,last,values.page].filter(Boolean).length>1)bad();
  const filterName='([a-z_][a-z0-9_]*|'+Object.keys(aliases).join('|')+')';
  const add=(field,op,value)=>{
    const name=Object.hasOwn(aliases,field)?aliases[field]:field.toLowerCase();
    if(op==='>'||op==='<'){
      if(!/^-?\d+$/.test(value))bad();
      value=String(Number(value)+(op==='>'?1:-1));
      op+='=';
    }
    const item=filters.find(f=>f.column===name&&f.op===op);
    if(!item)bad();
    assign(item.key,value);
  };
  const koOp={이상:'>=',이하:'<=',초과:'>',미만:'<'};
  rest=rest.replace(new RegExp(filterName+'(?:이|가|은|는)?\\s*(-?\\d+)\\s*원?\\s*(이상|이하|초과|미만)(?:\\s*(?:,|이고|그리고)?\\s*(-?\\d+)\\s*원?\\s*(이상|이하|초과|미만))?','gi'),(_,n,v,c,v2,c2)=>{
    add(n,koOp[c],v);
    if(v2)add(n,koOp[c2],v2);
    return ' ';
  });
  rest=rest.replace(new RegExp(filterName+'(?:이|가|은|는)\\s*(?:"([^"]+)"|\\x27([^\\x27]+)\\x27|([a-z0-9_.-]+|[가-힣]+?))\\s*원?인(?=\\s|$)','gi'),(_,n,a,b,v)=>{
    add(n,'=',a||b||v);
    return ' ';
  });
  rest=rest.replace(new RegExp(filterName+'\\s+between\\s+(-?\\d+)\\s+and\\s+(-?\\d+)\\b','gi'),(_,n,low,high)=>{
    add(n,'>=',low);add(n,'<=',high);return ' ';
  });
  rest=rest.replace(new RegExp(filterName+'\\s*(>=|<=|>|<|=|:|is |at least |at most |greater than |less than )\\s*(?:"([^"]+)"|\\x27([^\\x27]+)\\x27|([a-z0-9_.-]+|[가-힣]+))','gi'),(_,n,c,a,b,v)=>{
    const op=({'is':'=','at least':'>=','at most':'<=','greater than':'>','less than':'<',':':'='})[c.trim().toLowerCase()]||c;
    if(/^m(?:in|ax)[a-z]/i.test(n)&&op==='=')assign(n,a||b||v);else add(n,op,a||b||v);
    return ' ';
  });
  const supplied=filters.some(({key})=>Object.hasOwn(values,key));
  if(/[=<>;{}#]|(?:이상|이하|초과|미만|포함|시작하는|정렬|카테고리|분류)|\b(?:like|contains?|sort|order by|between|or|greater|less)\b/i.test(rest)||
    !supplied&&/(?:조건|이름|상품명|제품명|가격|원|\b(?:where|filter|price|name)\b)/i.test(rest)&&!/(?:조건\s*없이|같은\s*조건|same filters?)/i.test(rest))bad();
  const fresh=pageTarget(text)===spec.table||new RegExp('\\b'+spec.table+'\\b','i').test(rest);
  const keep=previous&&!raw&&!/조건\s*없이|모든\s*항목|clear filters?|without filters?/i.test(rest)&&!supplied&&
    (!fresh||step||last||/같은\s*조건|same filters?/i.test(rest));
  const page=step?previous.page+step:last?previous.totalPages:values.page??1;
  const perPage=values.perPage??(!raw&&previous?.perPage||20);
  if(step&&(page<1||page>previous.totalPages))fail(en?'Already on the first or last page.':'첫 페이지 또는 마지막 페이지에 도달했습니다.');
  if(page<1||page>1000000)bad();
  const query={page,perPage};
  for(const {key} of filters){
    const value=values[key]??(keep?previous[key]:undefined);
    if(value!==undefined)query[key]=value;
  }
  for(const {name,type} of spec.fields){
    if(type!=='int')continue;
    const suffix=name[0].toUpperCase()+name.slice(1),low=query['min'+suffix],high=query['max'+suffix];
    if(low>high||query[name]<low||query[name]>high)bad();
  }
  return query;
}

export function pageSummary(result,en){
  const h=result.body?.header,rows=result.body?.data;
  if(result.statusCode!==200||!Array.isArray(rows)||![h?.page,h?.perPage,h?.total,h?.totalPages].every(Number.isSafeInteger))
    return en?'Check the HTTP response and the registered pagination settings.':'HTTP 응답과 등록된 페이지 조회 설정을 확인합니다.';
  if(h.page>h.totalPages)return en?'Page '+h.page+' is outside the range. Last page: '+h.totalPages+'.':
    '요청한 '+h.page+'페이지가 없습니다. 마지막은 '+h.totalPages+'페이지입니다.';
  return en?'Page '+h.page+' of '+h.totalPages+' · '+rows.length+' shown, '+h.total+' total · '+h.perPage+' per page.':
    '현재 '+h.page+'페이지 · 전체 '+h.totalPages+'페이지 · '+h.total+'건 중 '+rows.length+'건 표시 · 페이지당 '+h.perPage+'건입니다.';
}
