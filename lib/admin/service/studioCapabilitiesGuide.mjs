// Answer questions about available tools from the same per-account catalog as the UI.
// Examples are data. Never dispatch a creation or a mutation when explaining a capability.
import {guard,summary} from './studioObserveShared.mjs';

const groups={
  read:/^(?:observe\.|inspect\.|tester\.|develop\.(?:db|screen_edit)-)/,
  create:/^develop\.(?:controller|screen_designer|eai_controller)-/,
  change:/^develop\.(?:source_edit|transfer|screen_edit)-/,
};
const subjects=[
  [/화면|디자이너|screen|designer/i,/screen/i],
  [/테이블|컬럼|칼럼|데이터베이스|\b(?:db|database|tables?)\b/i,/table|develop\.(?:db|controller)-/i],
  [/컨트롤러|콘트롤러|서비스|\b(?:api|controllers?|services?|sql)\b/i,/controller|service|sql|route|performance|api_test|transfer|source_edit/i],
  [/서버|지표|모니터링|부하|통계|server|metrics|monitoring/i,/^observe\./],
];
export function capabilityScope(text){
  if(typeof text!=='string'||text.length>200||/\/api\/|[{};=\r\n]|실행해|만들어\s*줘|생성해\s*줘|수정해\s*줘|적용해|등록해|해\s*주고|실행해서|바꿔\s*줘/i.test(text))return;
  if(/(?:필드|파라미터|접속자|지난|최근|몇\s*건|몇\s*개|\b(?:fields?|parameters?|last|how many)\b)/i.test(text))return;
  if(/(?:가능한|지원하는|사용 가능한)\s*(?:작업|도구|기능)\s*목록|^list (?:available )?(?:tools|actions)/i.test(text))return;
  const broad=/(?:뭘|무엇|뭐|어떤|무슨|어디까지|어떠한|가능한|할\s*수\s*있는).{0,24}(?:일|도와|도움|가능|작업|해\s*볼|할\s*수|기능|지원|할\s*줄)|(?:할\s*수\s*있는|도와줄\s*수\s*있는)\s*(?:일|작업|기능)|\bwhat (?:sorts? of things |things )?can (?:you|i|we) (?:do|help|try|use|ask)\b/i;
  const generic=/(?:^|AI\s*작업실|여기|너|지금|사용자|제가|내가|현재|어떤|무슨|기능).{0,18}(?:테이블|API|컨트롤러|서비스|화면).{0,16}(?:만들|생성|편집|수정|조회).{0,8}(?:수\s*있|가능)/i.test(text)&&
    !/\b(?!ai\b|api\b|db\b|sql\b|crud\b)[a-z][\w-]*/i.test(text)&&!/제품|간식|[0-9]/.test(text);
  const question=/(?:무엇|뭐|뭘|어떤|어디까지|어떠한|어느|무슨|어디서|가능한|지원하는|가능해|할\s*수\s*있|줄\s*수\s*있|수\s*있는)|\b(?:what (?:can|kinds?|types?|else)|which .{0,30}can|can (?:i|you)|available|supported)\b/i;
  const examples=/지원(?:되는|하는)|[가-힣]할\s*수|수\s*있|수\s*없|예시|예제|가능|물어보면|지원|어디까지|\b(?:can|available|supported|examples?)\b/i.test(text);
  if(!question.test(text)&&!broad.test(text)&&!examples)return;
  const types=[];
  if(/조회|알아볼|물어볼|확인할|검색할|찾아볼|알아낼|열람|물어보|볼\s*수|파악할|\b(?:inspect|read|look up|query|check|see|view|ask about)\b/i.test(text))types.push('read');
  if(/생성|만들|작성할|만드|\b(?:create|generate|build)\b/i.test(text))types.push('create');
  if(/수정|바꿀|변경할|편집|바꿔|변경|고칠|고쳐|\b(?:edit|change|modify|update)\b/i.test(text))types.push('change');
  if(!types.length&&broad.test(text)&&!/aidot[- ]?express|SQL|제공하는|대시보드|컨트롤러|서버|화면|로그|이중화|라이선스|DB|테이블|모니터링|\bapi\b/i.test(text)){
    return {types:['read','create','change'],listScreens:false};
  }
  if(!types.length||!examples&&!/(?:수\s*있|수\s*없|수\s*있을|수\s*있는|가능|지원|기능|작업|종류|예시|예제|무엇을|뭘)|\b(?:can|available|supported)\b/i.test(text))return;
  // Do not turn named resource questions ("Can I edit the invoice controller?") into generic help.
  if(!generic&&!/(?:무엇|뭐|뭘|어떤|어디까지|어떠한|어느|무슨|가능한|지원하는|지원되는|기능|예시|예제|종류)|\b(?:what|which|available|supported)\b/i.test(text))return;
  const listScreens=/(?:어떤|어느|무슨)\s*(?:저장된\s*)?화면(?:들)?(?:을|이|의)?\s*(?:수정|편집|바꿀|고칠|변경)|(?:수정|편집|변경)(?:할\s*수\s*있는|\s*가능한)\s*화면|\b(?:which|what) (?:saved )?screens? can (?:I|we|you) (?:edit|modify|change)\b/i.test(text);
  return {types,listScreens,subject:subjects.find(([test])=>test.test(text))?.[1]};
}
export function withCapabilityQuestions(guide,catalog){
  return {...guide,match:text=>Boolean(capabilityScope(text))||guide.match(text),async run(ctx){
    const scopeInfo=capabilityScope(ctx.text);
    if(!scopeInfo)return guide.run(ctx);
    guard(ctx,'guide');
    const {types,subject}=scopeInfo,items=await catalog(ctx.req);
    guard(ctx,'guide');
    const en=!/[가-힣]/.test(ctx.text);
    if(scopeInfo.listScreens && items.some(it=>it.id.startsWith('develop.screen_edit-'))){
      const {listScreenProjects}=await import('./studioScreenEdit.mjs');
      const projects=await listScreenProjects(ctx);
      const rows=projects.flatMap(project=>project.screens.map(screen=>en?
        {Project:project.projectId,Name:project.name,Screen:screen.title,Path:screen.path}:
        {프로젝트:project.projectId,이름:project.name,화면:screen.title,경로:screen.path}));
      guard(ctx,'guide');
      return summary(en?
        (rows.length?'Choose a saved screen by project number and screen name. You can change the title, layout, displayed fields or data source.':'No editable screens were found. Create a list screen for a registered GET endpoint first.'):
        (rows.length?'저장된 화면입니다. 프로젝트 번호와 화면 이름을 지정해 제목, 배치, 표시할 열이나 데이터 소스를 바꿀 수 있습니다.':'수정할 화면이 없습니다. 등록한 GET 주소로 목록 화면을 먼저 만듭니다.'),rows);
    }
    const rows=[];
    for(const type of types){
      const examples=items.filter(it=>groups[type].test(it.id)&&(!subject||subject.test(it.id))&&
        (type!=='read'||it.mode==='read'||it.id.startsWith('develop.'))&&
        (!it.id.startsWith('develop.screen_edit-') || (type==='read')===/목록/.test(it.example))&&(!en||it.exampleEn));
      // Prioritize concrete, verifiable questions over generic feature summaries.
      const priority=['observe.health','observe.controllerCount','observe.access','observe.metrics','observe.performance',
        'inspect.controller','inspect.service','inspect.route','inspect.table','inspect.screen','observe.routes','observe.sessions'];
      const rank=it=>priority.includes(it.id)?priority.indexOf(it.id):priority.length;
      examples.sort((a,b)=>rank(a)-rank(b));
      for(const ex of examples.slice(0,13)){
        rows.push(en?{Task:type,Example:ex.exampleEn}:{구분:{read:'조회',create:'생성',change:'수정'}[type],작업:ex.label,요청예시:ex.example});
      }
    }
    if(!rows.length)return summary(en?'No matching examples for your account. Check Available actions.':'현재 계정에서 일치하는 예시를 찾지 못했습니다. 가능한 작업 목록을 확인합니다.',[]);
    const count=rows.length;
    return summary(en?`Here ${count===1?'is 1 example':'are '+count+' examples'} available to your account. Replace sample names with your own. No action was run.`:
      `현재 계정에서 사용할 수 있는 요청 예시 ${count}개입니다. 예시의 이름을 실제 대상에 맞춰 바꿔 질문합니다. 조회나 변경은 실행하지 않았습니다.`,rows);
  }};
}
