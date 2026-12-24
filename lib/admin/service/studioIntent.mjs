// Classify control language independently of the model. Never send simplified text
// to a writer. Names, code, URLs and quoted field values belong to the tool parser.
// Requests are often dictated. Punctuation is optional and cannot be the
// only indication that a speaker is asking a question or retracting an order.
const stopOrRetract=/(?:하지|주지|두지|보내지|시키지|말아|해주지|해\s*보지)\s*(?:는\s*)?(?:말|마)|잠시만|잠깐만|생각이\s*바뀌|(?:요청|작업|계획|방금|실행|변경|등록|그거)?\s*(?:취소(?:할|해|하|합|야|합니다)|그만해|보류|철회)|한\s*적\s*(?:이\s*)?없|\b(?:changed my mind|do nothing|not yet|not now|wait for|hold on|stop there|without (?:doing|taking|committing|executing|writing)|not asking (?:you )?to)\b/i;
const indirectKo=/(?:해|어|워|줘|쳐|춰|봐|켜|려|가|야|와|야만)\s*(?:야(?:만)?\s*(?:하|합|되|할|해|돼|맞|한|될|될지|했)|도\s*(?:좋|안전|문제|무방|탈|가능|될|되는|될지|어떨|맞|할|괜찮))|(?:하|해|되|돼|했|됐|맞|아닌|있는|보내|생성|사용|필요한|가능한|하는|맞는|건)(?:나|니|냐|죠|가|는가|ㄴ가|나요|습니까|합니까|는지|겠습니까|는\s*건가)(?:요|봐|싶어)?[.!\s]*$|(?:주|주게\s*되|한|한다|본다|해\s*보|면\s*되)(?:면|려면|다면|는다면)|(?:달라|라고|라는|한다고|해달라|달라고)\s*(?:는|고|한|말|요청|뜻|문장|얘기)|(?:무슨|어떤)\s*(?:뜻|의미)|(?:뜻|의미)(?:이|야|$)|(?:한지|할지|하는지|될지|되는지|필요한지)\s*(?:몰라|모르|모르겠|고민|알려|확인)/;
const indirectEn=/\b(?:would (?:that|this|it|there)|is (?:that|it|this)|do (?:i|we) (?:need|have to)|in theory|theoretically|do nothing|show (?:me )?(?:the |a )?(?:plan|example)|(?:ask|check with|notify|let) me (?:know|first|before)|(?:before|without) (?:approval|confirmation)|does (?:it|this|that)|is .{0,30} (?:allowed|possible|safe|necessary|valid|supported|correct)|is (?:just |only )?(?:a |an )?(?:test|question|sample|example))\b/i;
const preview=/(?:계획(?:만|을?\s*먼저)|미리\s*보[기여]|제안만|초안만|검토만|\b(?:plan only|preview|dry[ -]?run|draft only)\b)/i;
const prohibit=/(?:하|만들|바꾸|고치|진행시키|전송하|삭제하|시키|보내|건드리|넣|추가하|쓰|지우|실행하|열|돌리|누르|저장하|수정하|적용하|등록하|생성하|변경하|해\s*주|배포하|올리|내리|그리)지\s*(?:는\s*)?(?:마|말|않(?!아도))|(?:변경|생성|실행|수정|저장|등록|반영|전송|적용|삭제|배포)(?:은|는|을|를)?\s*(?:하지\s*(?:는\s*)?(?:마|말|않(?!아도))|없[이음]|안\s*(?:해|하|돼)|보류|금지)|안\s*돼|금지|취소해|그대로\s*두고|\b(?:never|do\s+not|don['’]?t|cancel|no\s+(?:writes?|changes?|updates?|execution)|without\s+(?:actually\s+)?(?:changing|running|making|writing|sending|applying|saving|editing|creating|modifying|executing)|hold off|refrain from)\b/i;
const hypothetical=/(?:어떻게\s*(?:하|되|동작)|방법(?:을|이|만|좀|\s*알)|설명(?:만|해|하|이|을(?!\s*["'“‘][^"'“‘”’\n]{1,300}["'”’]\s*(?:으)?로\s*(?:수정|설정|변경|바꿔))|해줘)|가정(?:해|하)|궁금|예시(?:로만|만)|예제만|했을\s*(?:때|경우)|(?:되|하|만들|바꾸|넣으|보내|고치|쓰|지우)(?:면|려면|려[고구]|는다면|더라도)|(?:해|어|워|셔|줘|아)도\s*(?:돼|되|괜찮)|(?:할|낼|들|줄|꿀|볼|칠|쓸)\s*수\s*(?:있|없)(?!게|도록|이|는\s*(?:API|기능|화면|컨트롤러))|실제로는|뭐가\s*달라|\b(?:what\s+(?:if|happens?|would|will)|how\s+(?:can|could|do|does|would|to|should)|why\s+(?:does|did|is|should)|whether|imagine|suppose|hypothetically|explain|is it (?:possible|safe|ok)|(?:an?\s+)?example\s+only|just an? (?:example|question)|i wonder|can i|could i|would it|show me how|if i|if we|before (?:i|we))\b)/i;
const question=/(?:[?？]|가능(?:한|해|하)|어떻게|방법|도움말|예를\s*들어|(?:인지|건가요|되나요|되니|일까요|맞나요|어떤가요|뭘까|할까|될까|까요|있나요|겠니|되죠|돼요|했나요|했어|했지)[.!\s]*$|\b(?:can|could|would|should|will|did|have)\s+(?:you|we)\b)/i;
// Descriptions and interrogatives often omit punctuation. Treat them as
// non-authorizing even when a planner extracts a valid write from the sentence.
const report=/(?:해도\s*될|지는?\s*궁금|될지|바뀌는지|동작하는지|했는지|하는지|가능할지|가능여부|말하는|요청한\s*적|요청한\s*게|하지는?\s*않|금물|말아\s*줘|말아\s*주세요|하지\s*않|실행은?\s*나중|하면\s*(?:뭐|어떤)|만약|가령|예시로|예제(?:로|일\s*뿐)|뜻이|물어보|질문(?:이|만)|대신\s*설명|\b(?:what|why|when|which|who|where|how)\s+(?:is|will|could|would|if|do|does|did|are|can|should|has|was|were|would|to|happens)\b|\b(?:if you|if someone|if the|would like to know|possible to|hypothetical|is there|should i|could someone|what about|just asking|merely|for illustration|as an? example|is this|can this|rather than|avoid|not to|must not|please refrain)\b)/i;
const explicitReview=/(?:먼저\s*(?:보여|확인)|검토하고|승인\s*후|적용\s*전|안\s*(?:해|바꿔|만들)|보류|나중에|일단\s*대기|잠깐만|아직은|계획\s*먼저|실행\s*전|\b(?:wait|not yet|later|only after|before applying|after approval)\b)/i;
export function explicitMutation(text){
  return /(?:만들어|생성해|추가해|설정해|수정해|등록해|바꿔|붙여|넣어|작성해|개발해|고쳐|제작해|구성해|연결해|제외해|반영해|갱신해|변경해|정의해|조정해|해\s*(?:줘|주|봐)|포함시켜|(?:생성|추가|수정|변경|등록|제작|작성|설정|정의)\s*(?:부탁|바람|요청)|(?:만들|바꾸|고치|생성하|수정하|추가하)자|(?:생성|추가|수정|변경|작성|등록)\s*[!.]?$|^(?:please\s+|now\s+)?(?:create|generate|add|build|make|update|modify|change|set|remove|turn|require|keep|enable|disable|use|allow|restrict|switch|write|include|extend)\b)/i.test(text.trim());
}
export function requestIntent(text){
  const input=text.normalize('NFC').replace(/[\u200B-\u200F\u2060\uFEFF]/g,'').replace(/\s+/gu,' ').trim();
  const plan=preview.test(input),negative=prohibit.test(input.replace(/(?:존재하지\s*않는|등록되지\s*않은)(?=\s*(?:EAI|MCI)\b)/gi,''))||stopOrRetract.test(input);
  const explain=hypothetical.test(input)||report.test(input)||indirectKo.test(input)||indirectEn.test(input);
  return {blocked:negative&&!plan,infoOnly:!plan&&(negative||explain),
    review:negative||plan||explain||question.test(input)||explicitReview.test(input)};
}

// A read-only exception covers explicit "don't change anything, just show …".
// Drop only a generic constraint, never a named target, condition or code fragment.
export function readClause(text){
  const screen=text.trim().match(/^(?:이\s*)?화면(?:의)?\s*제목(?:은|을|만)?\s*(?:바꾸|변경하|수정하)지\s*말고[,\s]*(?:현재\s*)?(?:제목|화면\s*제목)(?:만|을|이)?\s*(?:보여|알려|뭐|확인)/);
  if(screen)return '이 화면의 제목은 뭐야?';
  return text.trim().replace(/^(?:(?:(?:아무것도|아무\s*것도|데이터를?|설정을?|실제로는?|아직|절대로?|지금은?)\s*)?(?:(?:변경|실행|수정|저장|등록|생성|적용|삭제|반영|추가)(?:은|는|을|를)?\s*(?:하지\s*말고|없이)|(?:건드리|바꾸|고치|만들)지\s*말고)|(?:please\s+)?(?:do not|don['’]?t|without)\s+(?:change|changing|modify|modifying|edit|editing|update|updating)\s+anything|no changes)\s*[,.:;，、-]?\s*(?:그냥\s*|오직\s*|just\s+|only\s+)?/i,'');
}
export const liveQuestion=text=>/(?:현재|지금|오늘|이번|최근|지난|어제|실시간|현재까지|알려|측정|측정값|온도|\b(?:measure|temperature|forecast)\b|얼마|몇\s*(?:개|명|건|도|대|%|퍼센트)|\b(?:now|live|current(?:ly)?|last|this|today|yesterday|recent|how many|how much)\b)/i.test(text)&&
  /(?:서버|컨트롤러|콘트롤러|데이터베이스|메모리|사용량|사용률|부하|응답\s*시간|클라이언트|접속자|트래픽|요청\s*수|[CG]PU|온도|\b(?:server|controllers?|memory|load|traffic|requests?|latency|database|db|ram)\b)/i.test(text);

