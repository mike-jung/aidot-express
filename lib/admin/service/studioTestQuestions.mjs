// The API Tester owns these collections in the current browser. No draft,
// header or variable value is copied to the server, model, or chat history.
const english = ctx => ctx?.req?.body?.locale === 'en' ||
  (/[A-Za-z]/.test(ctx?.text || '') && !/[가-힣]/.test(ctx.text));
const asks=/[?？]|알려|찾아|확인|보여|어디|어떤|어떻게|몇|있어|있나|뭐|어느|무슨|\b(?:why|where|which|what|does|is|list|show|how)\b/i;
const changing=/삭제해|생성해|변경해|보내\s*줘|만들어(?!져|지|진)|실행해|호출해|수정해|저장해|\b(?:run|execute|create|modify|remove|send|edit|change|export)\b/i;
export function collectionQuestion(text,prior){
  if(typeof text!=='string'||text.length>360||!asks.test(text)||changing.test(text)||/[\r\n\\]|https?:|원격|remote\b/i.test(text))return;
  const collection=/컬렉션|콜렉션|\bcollection[s]?\b/i.test(text);
  const variable=/변수|variable|\{\{\s*\w+\s*\}\}/i.test(text);
  if(collection&&!/["“'‘{]|\d+\s*번|저장된|내\s*컬렉션|my collections?|\bstep\s*\d/i.test(text)&&
    /사용법|사용\s*방법|어떻게\s*(?:사용|쓰|써|만들|추가)|예시|설명해|how (?:do i|to|can i) (?:use|create)|what is/i.test(text))return;
  const previous=!!prior&&/^(?:그럼|그러면|거기|그 |이어|이번|다음|몇|[0-9]+\s*번|what about|how about|and |where |which |step |request |does it )/i.test(text.trim());
  if(previous&&!collection&&!variable&&/컨트롤러|콘트롤러|대시보드|모니터링|서버|인증서|메모리|프로젝트|기능|보안|테이블|MCI|EAI|\b(?:dashboard|monitoring|memory|controller|service|project|server|table|security|certificate|account|screen)\b/i.test(text))return;
  if(!collection&&!previous&&!(variable&&/API\s*(?:테스트|테스터|tester)|\{\{/i.test(text)))return;
  const title=text.match(/["“'‘]([^"”'’]{1,60})["”'’]/)?.[1]?.trim();
  const step=text.match(/(?:제\s*)?(\d{1,3})\s*(?:번(?:째)?|단계)|(?:step|request)\s*#?\s*(\d{1,3})/i);
  const reference=text.match(/\{\{\s*([a-z_]\w{0,63})\s*\}\}/i)?.[1]||text.match(/([a-z_]\w{0,63})\s*변수|(?:variable)\s+([a-z_]\w{0,63})/i)?.slice(1).find(Boolean);
  const field=text.match(/([a-z_]\w{0,63})\s*(?:필드|항목|속성|파라미터|변수가 아닌|값이|가\s*있|이\s*있)|(?:field|parameter)\s+([a-z_]\w{0,63})/i)?.slice(1).find(Boolean);
  return {title:title||previous&&prior.title||null,step:step?Number(step[1]||step[2]):null,
    field:reference?null:field||null,variable:reference||previous&&!field&&!step&&prior.variable||null,
    inventory:collection&&!title&&!step&&!reference&&!field&&/목록|저장된|어떤|which collections|list .*collections/i.test(text)};
}
const code=text=>/\brequestCode\b/i.test(text)&&asks.test(text)&&!changing.test(text)&&
  !/컬렉션|collection|테이블|컨트롤러|콘트롤러|\bcontroller\b/i.test(text);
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
