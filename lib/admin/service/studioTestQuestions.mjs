// The API Tester owns these collections in the current browser. No draft,
// header or variable value is copied to the server, model, or chat history.
const english = ctx => ctx?.req?.body?.locale === 'en' ||
  (/[A-Za-z]/.test(ctx?.text || '') && !/[가-힣]/.test(ctx.text));
const asks=/[?？]|알려|찾아|확인|보여|어디|어떤|어떻게|몇|있어|있나|뭐|어느|무슨|나열|\b(?:why|where|which|what|does|is|list|show|how)\b/i;
const changing=/삭제\s*해|생성\s*해|변경\s*해|보내\s*줘|만들어(?!져|지|진)|실행\s*해|호출\s*해|수정\s*해|저장\s*해|\b(?:run|execute|create|modify|remove|send|edit|change|export)\b/i;
const ordinalStep=/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) (?:step|request)\b|(첫|두|세|네|다섯|여섯|일곱|여덟|아홉|열) *번 *째 *(?:요청|단계)/i;
const ordered=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열'];
const requestCode=/(?:\brequest[ _-]*code\b|요청 *코드)/i;
function collectionName(t){
  const quoted=t.match(/"([^"]{1,60})"\s*(?:컬렉션|\bcollections?\b)|(?:컬렉션|\bcollection\b)\s*"([^"]{1,60})"/i);
  if(quoted)return (quoted[1]||quoted[2]).trim();
  // Only infer a single word directly next to the noun. Multiword titles can be quoted.
  const before=t.match(/(?:^|\s)([가-힣a-z0-9_-]{1,60}) *(?:컬렉션|\bcollection\b)/i)?.[1];
  if(before&&!/^(?:api|show|list|saved|stored|my|our|these|this|what|which|the|a|an|your|all|current|previous|test|tester|in|of|from|by|나의|이|그|내|현재|모든|전체|저장된|저장한|테스트|테스터|브라우저|.*에서|.*의|.*에는|.*테스트|.*테스터)$/i.test(before))return before;
  const after=t.match(/(?:컬렉션|\bcollection\b)\s+([가-힣a-z0-9_-]{1,60})(?=\s|[?.!]|$)/i)?.[1];
  return after&&!/^(?:names?|requests?|steps?|variables?|saved|list|in|from|for|status|are|is|does|has|the|with|목록.*|몇|이름.*|요청.*|정보.*|저장.*|상세.*|변수.*|사용.*|어떻게|방법.*|예시.*|.*번째|\d+번.*)$/i.test(after)?after:null;
}
function requestNumber(t,prior){
  const digits=t.match(/(?:제 *)?(\d+) *(?:번(?: *째)?|단계)|\b(?:step|request) *#? *(\d+)\b|\b(\d+)(?:st|nd|rd|th) (?:request|step)\b/i);
  if(digits)return Number(digits[1]||digits[2]||digits[3]);
  const ordinal=ordinalStep.exec(t);
  if(ordinal)return ordered.indexOf((ordinal[1]||ordinal[2]).toLowerCase())%10+1;
  const cardinal=/\b(?:request|step) (one|two|three|four|five|six|seven|eight|nine|ten)\b/i.exec(t);
  if(cardinal)return ['one','two','three','four','five','six','seven','eight','nine','ten'].indexOf(cardinal[1].toLowerCase())+1;
  if(prior?.step!=null&&/(?:다음|이전) *(?:단계|요청)|\b(?:next|previous) (?:step|request)\b/i.test(t)){
    return prior.step+(/이전|\bprevious\b/i.test(t)?-1:1);
  }
  return null;
}
const otherTopic=/컨트롤러|콘트롤러|대시보드|모니터링|서버|인증서|메모리|프로젝트|기능|보안|테이블|화면|세션|접속자|부하|MCI|EAI|\b(?:db|cpu|sql|dashboard|monitoring|memory|controller|service|project|server|table|security|certificate|account|screen)\b/i;
export function collectionQuestion(text,prior){
  if(typeof text!=='string'||text.length>360||!asks.test(text)||/[\r\n\\]|https?:|원격|remote\b/i.test(text))return;
  const t=text.trim().replace(/\b(?:do not|don['’]t|never) (?:run|execute|send) /ig,'').replace(/[\u201c\u201d\u2018\u2019'`]/g,'"').replace(/\s+/g,' ').replace(/[컬콜] *렉 *션/g,'컬렉션');
  if(changing.test(t))return;
  const collection=/컬렉션|\bcollections?\b/i.test(t);
  const variable=/변수|\bvariables?\b|\{\{ *\w+ *\}\}/i.test(t);
  const title=collection?collectionName(t):null;
  if(collection&&!title&&!variable&&!/["{]|\d+ *번|저장된|내 *컬렉션|my collections?|\b(?:step|request) *#? *\d/i.test(t)&&
    /사용법|사용 *방법|어떻게 *(?:사용|쓰|써|만들|추가)|예시|설명해|how (?:do i|to|can i) (?:use|create)|what is/i.test(t))return;
  const ordinal=requestNumber(t.replace(/"[^"]*"/g,''),title&&title!==prior?.title?null:prior);
  const previous=!!prior&&(ordinal!==null||variable||/응답|검사|추출|필드|파라미터|입력 *값|\b(?:checks?|captures?|response|fields?|parameters?|status)\b/i.test(t));
  if(previous&&!collection&&(otherTopic.test(t)||requestCode.test(t)||/응답 *시간|응답 *속도|response time|latency/i.test(t)))return;
  const step=ordinal??(previous&&!collection&&!variable?prior.step??null:null);
  if(!collection&&!previous&&!(variable&&/API *(?:테스트|테스터|tester)|\{\{/i.test(t)))return;
  const reference=t.match(/\{\{ *([a-z_]\w{0,63}) *\}\}/i)?.[1]||
    t.match(/\b([a-z_]\w{0,63})"? *(?:변수|\bvariable\b)/i)?.[1];
  const field=t.match(/\b([a-z_]\w{0,63})"? *(?:필드|항목|속성|파라미터|매개변수|값이|가 *있|이 *있|\b(?:field|parameter)\b)/i)?.[1];
  const valid=v=>v&&!/^(?:the|a|an|which|my|what|is|this|use|any|are|input|request|does|check|query|body|path|include|have|has|contains?|in|on|used|for|of|from)$/i.test(v)?v:null;
  const name=valid(reference)||valid(t.match(/\bvariable +"?([a-z_]\w{0,63})/i)?.[1]);
  const column=valid(field)||valid(t.match(/\b(?:field|parameter) +"?([a-z_]\w{0,63})/i)?.[1]);
  return {title:title||(previous&&!collection?prior.title:null),step,
    field:name?null:column,variable:name||previous&&!collection&&!column&&step===null&&prior.variable||null,
    inventory:collection&&!title&&step===null&&!name&&!column&&/목록|저장된|어떤|몇|나열|which collections|list .*collections|how many|what collections/i.test(t)};
}
const code=text=>requestCode.test(text)&&asks.test(text)&&!changing.test(text)&&
  !/[컬콜] *렉 *션|collection|테이블|컨트롤러|콘트롤러|\bcontroller\b/i.test(text);

export const actions=[
  {id:'tester.collection',label:'이 브라우저의 API 테스트 컬렉션',example:'이 브라우저에 저장된 API 테스트 컬렉션 목록을 보여 줘',
    exampleEn:'List my saved API test collections',match:t=>!!collectionQuestion(t),run:async ctx=>({
      message:english(ctx)?'Open AI Studio in the browser where you saved the collection. Collections stay in that browser.':'이 브라우저의 AI 작업실에서 요청합니다. 저장된 컬렉션은 서버로 전송되지 않습니다.'})},
  {id:'tester.code',label:'requestCode의 위치와 역할',example:'API 테스트에서 requestCode는 어디에 넣고 어떻게 확인해?',
    exampleEn:'Where does requestCode go in the API tester?',match:code,run:async ctx=>english(ctx)?{
      message:'Use requestCode to match a response to a request. Enter it in the query string or JSON body, then check header.requestCode in the response. It does not authenticate the request or prevent duplicate submissions.',
      rows:[{Method:'GET · DELETE',Location:'Query string',Response:'header.requestCode'},
        {Method:'POST · PUT · PATCH',Location:'JSON body',Response:'header.requestCode'}]}:({
      message:'requestCode는 보낸 요청과 응답을 짝짓는 식별자입니다. 인증 수단이나 중복 실행 방지 키로 사용하지 않습니다.',
      rows:[{요청:'GET · DELETE',위치:'쿼리 항목',응답:'header.requestCode'},
        {요청:'POST · PUT · PATCH',위치:'JSON 본문',응답:'header.requestCode'}]})}
];
