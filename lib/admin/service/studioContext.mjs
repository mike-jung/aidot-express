// Private references for the current owner and task. No model output, rows,
// prompts, credentials, source, approvals or old plans are carried forward.
const fields = new Set(['table','controller','route','sql','service']);
const family = ref=>fields.has(ref?.kind)?'data':ref?.kind;
const expires=15*60*1000;
const max=12;
const scalar=/^[\p{L}\p{N} _./\[\]-]{1,200}$/u;
const simple=v=>typeof v==='string'&&scalar.test(v)||typeof v==='boolean'||Number.isSafeInteger(v);
function snapshot(ref,now){
  if(!ref||!['data','observe','screen','eai'].includes(family(ref)))return;
  const out={at:now,kind:ref.kind};
  for(const k of ['target','field','direction','topic','id','screenId','workspace','scope','subject','range',
      'verb','getType','output','auth','project','screen','page','button']){
    if(simple(ref[k]))out[k]=ref[k];
  }
  for(const k of ['verbs','fields','choices']){
    if(Array.isArray(ref[k])&&ref[k].length&&ref[k].every(simple))out[k]=ref[k].slice(0,50);
  }
  if((family(ref)==='data'&&!out.target)||(out.kind==='screen'&&!out.id&&!out.choices)||
    (out.kind==='eai'&&!out.target&&!out.choices))return;
  return out;
}
function reference(p){
  if(p.status!=='done'||p.action==='intent.clarify')return;
  if(p.kind==='screen_edit'&&p.result?.rows&&!p.action&&p.result.rows.length){
    const choices=p.result.rows.slice(0,50).map(r=>Number.isSafeInteger(r.projectId)&&/^[a-z0-9_-]{1,100}$/i.test(r.screenId)?r.projectId+'/'+r.screenId:null);
    if(choices.every(Boolean))return {kind:'screen',choices};
  }
  if(p.action==='observe.controllerCount'&&(p.result?.rows?.[0]?.Number||p.result?.rows?.[0]?.번호)){
    const choices=p.result.rows.slice(0,50).map(r=>r.Controller||r.컨트롤러);
    if(choices.every(simple))return {...p.inquiry,choices};
  }
  if(p.inquiry)return p.inquiry;
  if(p.question)return p.question;
  if(p.spec?.eai)return {kind:'eai',target:p.spec.controllerName};
  if(['screen_designer','screen_edit'].includes(p.kind)&&p.lastScreen?.projectId)
    return {kind:'screen',id:p.lastScreen.projectId,screenId:p.lastScreen.screenId};
  if(p.spec?.table)return {kind:p.kind==='crud'&&p.spec.actions?.length?'controller':'table',target:p.spec.table};
}
export function remember(p,allowEai,now=Date.now()){
  if(!p)return [];
  const current=snapshot(reference(p),now);
  const seen=new Set(),result=[];
  for(const ref of [current,...(p.references||[])]){
    if(!ref||ref.at+expires<=now||ref.kind==='eai'&&!allowEai)continue;
    const key=JSON.stringify([ref.kind,ref.target,ref.id,ref.screenId,ref.topic,!!ref.choices]);
    if(seen.has(key))continue;
    seen.add(key);result.push(ref);
    if(result.length>=max)break;
  }
  return result;
}
const back=/^(?:아까(?:의|전에)?|앞서|앞에서|이전(?:에|의)?|좀\s*전(?:에)?|다시|방금|back to|return(?:ing)? to|earlier\b|previously\b)[, ]*/i;
const readCue=/[?？]|보여|알려|확인|어떤|몇\s*개|뭔지|뭐야|인지|필수|길이|주소는|제목은|뭘|무엇|있어|없어|\b(?:who|what|does|which|is|are|show|list|where|check|how|tell)\b/i;
const command=/삭제|지워|생성|만들|복원|복구|전송|호출해|테스트해|보내|수정해|작성해|설정해|변경해|배포|바꾸|바꿔|진행해|승인|적용해|실행해|등록해|\b(?:create|apply|restore|undo|call|edit|change|delete|post to|generate|approve|execute|send|test it|set|make|deploy)\b/i;
const pointer=/그런|그\s*(?:화면|테이블|필드|컬럼|컨트롤러|콘트롤러|요청|전문|항목|목록|API|설정|파라미터)|같은\s*(?:화면|컨트롤러|전문)|그중|\b(?:that|earlier|previous|prior|same|those)\b/i;
const positions=[['첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'],['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth']];
function ordinal(term) {
  if(/\d/.test(term))return Number(term.replace(/\D/g,''));
  const name=term.toLowerCase().replace(/\s*번째/,'').replace(/\s*번/,'').trim();
  return 1+Math.max(...positions.map(words=>words.indexOf(name)));
}
const numbered=/(?:(?:첫|두|세|네|다섯|여섯|일곱|여덟|아홉|열|\d+)\s*번(?:\s*째)?|#\d+|\b(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b)/i;
export function recall(history,raw){
  if(!history.length||raw.length>340||!readCue.test(raw)||command.test(raw.replace(/새로 만들 때 쓰던 주소/g,'등록 주소'))||/[{}=;\\\r\n]/.test(raw))return;
  const previous=back.test(raw);
  const isNumber=numbered.test(raw);
  if(!previous&&!pointer.test(raw)&&!isNumber)return;
  let text=raw.replace(back,'').trim();
  text=text.replace(/새로 만들 때 쓰던 주소/g,'등록 주소');
  const explicit=/EAI|MCI|전문|외부\s*(?:미들웨어|인터페이스)/i.test(text)?'eai':
    /화면|스크린|데이터\s*소스|\b(?:screen|data source)\b/i.test(text)?'screen':
    /테이블|컬럼|칼럼|디비|서비스|\b(?:DB|SQL|table|column|service)\b/i.test(text)?'data':
    /메모리|서버\s*부하|최근|CPU|요청\s*수|오류율|memory|traffic|workload/i.test(text)?'observe':null;
  const domain=ref=>!explicit||family(ref)===explicit;
  let candidates=history.filter(domain);
  const exact=/테이블|\btable\b/i.test(text)?'table':!explicit&&/[컨콘]트롤러|\bcontroller\b/i.test(text)?'controller':null;
  if(exact&&!isNumber){
    const same=candidates.filter(r=>r.kind===exact);
    if(same.length)candidates=same;
  }
  if(isNumber){
    const listed=candidates.filter(r=>r.choices);
    if(listed.length)candidates=listed;
    else if(explicit==='eai')return {clarify:true};
    else return;
  }else if(!explicit||explicit==='data'||explicit==='eai'){
    candidates=candidates.filter(r=>!!r.target);
    if(/필드|길이|파라미터|필수|컬럼|항목|field|parameter|column|required/i.test(text)){
      const named=candidates.filter(r=>r.field);
      if(named.length)candidates=named;
    }
  }
  if(!candidates.length)return;
  let ref=candidates[0];
  if(isNumber&&ref.choices){
    const term=text.match(numbered)[0],row=ref.choices[ordinal(term)-1];
    if(!row&&ref.kind!=='eai')return {clarify:true};
    if(ref.kind==='screen'||ref.kind==='observe'){
      // A list selection is an identifier, never an array index in a new query.
      const suffix=text.replace(numbered,' ').replace(/^(?:그\s*중(?:에서)?|목록에서|the|what is the|show me the|list|show)?\s*(?:것|거|행|항목|one)?(?:의|은|는|도)?\s*/i,'').trim();
      const ko=/[가-힣]/.test(raw);
      if(ref.kind==='screen'){
        const [id,screenId]=row.split('/');
        ref={kind:'screen',id:Number(id),screenId};
        text=ko?'그 화면의 '+suffix.replace(/^(?:화면|스크린)(?:의)?\s*/,''):'What is the '+suffix.replace(/^screen /i,'')+' of this screen?';
      }else{
        if(!/^[a-z_]\w*Controller$/i.test(row))return {clarify:true};
        ref={kind:'controller',target:row};
        text=ko?row+' 컨트롤러의 '+suffix.replace(/^등록\s*/,''): 'Show '+row+' controller '+suffix;
      }
    }
  }
  if(!explicit&&previous&&!isNumber&&candidates.some(r=>family(r)!==family(ref)&&r.field&&ref.field))return {clarify:true};
  if(previous&&/^(?:the )?(?:previous|earlier|prior) field[, ]+/i.test(text))
    text=text.replace(/^(?:the )?(?:previous|earlier|prior) field[, ]+/i,'');
  if(isNumber&&ref.kind==='eai'&&!/필드|요청|응답|매핑|파라미터|주소|매개|fields?|parameters?|request|response|path/i.test(text))
    text+=/[가-힣]/.test(raw)?' 상세 정보 보여 줘':' show details';
  // The caller limits resolution to reads. Never turn a remembered reference
  // into an implicit target for a mutation or the general text planner.
  return {ref,text};
}

