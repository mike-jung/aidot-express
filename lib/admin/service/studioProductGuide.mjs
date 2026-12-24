// Read guidance only. The registered catalog (not an LLM or a static permission
// table) supplies available examples. Never invoke an example to explain it.
import {summary,guard} from './studioObserveShared.mjs';
import {parseFieldQuestion} from './studioFieldQuestion.mjs';

const topics=[
  [/파일\s*(?:전송|업로드|첨부)|multipart|file (?:transfer|upload)/i,/^(develop\.transfer-|open\.api-tester)/,
    '파일과 일반 입력은 multipart로 함께 보냅니다. 업로드를 지원하는 업무 API를 준비하고 파일과 입력 필드를 지정한 뒤 반환된 파일 주소를 화면에 연결합니다.'],
  [/실시간\s*알림|SSE|서버\s*이벤트/i,/^(develop\.transfer-|inspect\.screen|open\.screen-projects)/,
    '서버에서 변경 알림을 받으면 화면이 연결된 목록을 다시 조회합니다. 먼저 API에 알림을 추가하고 화면 디자이너에서 구독할 목록을 선택합니다. 설정 확인과 실제 연결 시험을 구분합니다.'],
  [/화면\s*(?:디자이너|디자인|프로젝트|생성)|Vue|React|screen designer|onMounted/i,/^(inspect\.screen|operational\.screen|open\.screen-projects|develop\.screen)/,
    '화면 디자이너에서 등록된 서버의 조회 API와 표시할 열을 선택합니다. 기본은 Vue 3이고 React도 선택할 수 있습니다. 첫 조회와 버튼 동작을 구분해 연결한 다음 저장하고 미리보기로 확인합니다.'],
  [/API\s*(?:테스트|테스터|시험)|컬렉션|API test|collection/i,/^(tester\.|open\.api-tester|develop\.api_test)/,
    'API 테스트에서 주소와 요청 방식을 선택하고 경로, 쿼리, 본문을 채웁니다. 응답에서 추출할 경로와 변수 이름을 지정해 컬렉션에 저장하면 뒤 요청에서 {{변수명}}으로 사용할 수 있습니다.'],
  [/시나리오|scenario/i,/^(scenario\.|observe\.scenarios|operational\.rename|open\.scenarios)/,
    '시나리오에 시험할 요청을 순서대로 저장합니다. 단계를 확인한 뒤 실행하면 각 단계의 결과를 비교할 수 있습니다. 브라우저에 저장한 API 테스트 컬렉션과 별개입니다.'],
  [/OpenAPI|swagger|API\s*문서/i,/^(operational\.openApi|observe\.routes|open\.openapi|inspect\.route)/,
    '등록한 API의 주소와 요청 방식을 찾고 OpenAPI 문서에서 명세를 확인합니다. 입력 필드와 필수 여부는 해당 요청의 실제 정의와 함께 확인합니다.'],
  [/이중화|장애\s*전환|액티브|스탠바이|high availability|failover|\bHA\b/i,/^(open\.ha|manage\.(?:ha|replica|handoff)|develop\.enterprise_ops-(?:8|9|10)$)/,
    '서버 역할과 복제 상태를 먼저 확인합니다. 사전 점검과 모의 시험을 진행한 뒤 실제 전환은 별도로 검토합니다.'],
  [/EAI|MCI|외부\s*(?:인터페이스|미들웨어)|전문\s*정의/i,/^(open\.(?:mci-|integration-)|develop\.eai_|manage\.(?:eai|lab|abbreviation))/,
    '외부 미들웨어의 전문 정의서를 등록하고 요청과 응답 매핑을 확인합니다. 생성한 컨트롤러의 API 필드와 전문 필드를 비교한 뒤 시험 환경에서 호출합니다.'],
  [/백업|복원|backup|restore/i,/^(open\.backup|manage\.(?:backup|restore|dataBackup|dataRestore|snapshot))/,
    '업무 파일 ZIP과 DB 데이터 백업은 별도입니다. 복구할 대상을 확인하고 미리보기에서 충돌을 검토합니다. DB 행 복원은 지원하는 단독 MariaDB 환경으로 제한됩니다.'],
  [/인증서|https|TLS/i,/^(tls\.|settings\.https|open\.tab-https)/,
    '서버에 인증서와 키 파일을 준비하고 등록 화면에서 경로를 지정합니다. 개인키는 대화에 입력하지 않습니다. 재시작 후 브라우저에서 연결을 확인합니다.'],
  [/계정|패스키|다중\s*인증|MFA|passkey|account/i,/^(identity\.|open\.users|open\.security$|accounts\.)/,
    '콘솔 관리자와 API 사용자 계정을 구분합니다. 사용자 이름과 비밀번호, 본인 확인이 필요한 입력은 전용 양식에서 처리합니다.'],
  [/요청\s*추적|트레이스|\btrace\b/i,/^(observe\.trace|operational\.request|operational\.trace|open\.trace)/,
    '요청 추적을 사용 중이면 요청 번호로 서버가 거친 단계와 시간을 비교합니다. 추적이 비활성 상태이거나 보관 기간이 지난 요청은 상세 기록이 없을 수 있습니다.'],
  [/모니터링|대[시쉬]보드|임계|경보|monitoring|dashboard|alerts?/i,/^(observe\.(?:dashboard|controllerCount|metrics|health|performance|alerts|thresholds)|operational\.threshold|open\.(?:dashboard|monitoring))/,
    '대시보드에서는 서버 상태와 DB 연결을 확인합니다. 모니터링에서는 CPU, PC 메모리와 프로세스 메모리, 요청 수와 지연을 비교합니다. 조회 시각과 구간을 함께 확인합니다.'],
  [/로그|로그인\s*기록|접속\s*통계|logs?|access statistics/i,/^(observe\.(?:logs|access|sessions)|operational\.login|open\.(?:logs|logFiles|access-stats))/,
    '접속 통계는 요청 규모와 오류 추이를, 로그는 발생한 사건의 기록을 보여 줍니다. 계정 권한에 따라 볼 수 있는 범위가 다릅니다.'],
  [/컨트롤러|콘트롤러|서비스|테이블|\bSQL|controller|CRUD|database table/i,/^(develop\.(db-|controller-)|inspect\.(?:controller|service|table|sql|route)|observe\.controllerCount|open\.(?:controllers|services|sqls))/,
    '컨트롤러는 요청을 받고 서비스가 업무 처리를 맡으며 SQL은 DB를 읽거나 변경합니다. 테이블과 필드를 정하고 생성할 파일과 주소를 확인한 다음 API 테스트에서 요청합니다. DB 컬럼과 API 입력은 다를 수 있습니다.'],
  [/도구|사용법|작업실|기능|무엇|뭘|어떤|aidot|AI studio|capabilities|features|tools/i,/^(inspect\.|observe\.(?:dashboard|controllerCount)|tester\.|develop\.(?:db-|controller-|api_test-|screen_designer-)|open\.tab-features)/,
    'Aidot Express는 컨트롤러, 서비스, SQL을 나누어 만드는 웹 서버입니다. AI 작업실에서 개발과 점검을 요청할 수 있습니다. 기능별 예시는 가능한 작업에서 확인합니다.']
];
const labels={read:'조회',open:'화면 열기',write:'변경 검토',form:'전용 양식',develop:'개발·실행'};
const patterns=/사용법|어떻게\s*(?:해|하|만들|쓰|써|사용|등록|설정|연결|추가|실행|진행|확인|이용)|뭘\s*할|무엇을\s*할|뭐(?:야|예요|지)|무슨\s*(?:기능|역할)|어떤\s*(?:역할|작업|요청|일)|예시|예제|설명해|알려.*방법|방법|도움말|가이드|순서|how (?:do i|can i|to)|explain|what (?:is|can i)|tutorial|examples?/i;
function topic(text){
  if(/파라미터|요청\s*(?:필드|속성)|(?:응답|전문)\s*(?:필드|항목)|\b(?:parameter|field)s?\b/i.test(text))return;
  // A named endpoint or field has an answer in the live registry.
  const named=parseFieldQuestion(text);
  if(named&&(named.example||!/사용법|방법|예시|가이드|도움말|how (?:do i|can i|to)|examples?/i.test(text)))return;
  if(typeof text!=='string'||text.length>240||!patterns.test(text)||/해\s*주고|실행해서|적용해|보내\s*줘|진행해|배포해|재시작해|삭제해|지워\s*줘|수정해|만들어\s*줘|등록해\s*줘|계획만|예시로|예제로|개인키|requestCode|https?:\/\/|\/api\/|[{}=;\\\r\n]/i.test(text))return;
  return topics.find(([pattern])=>pattern.test(text));
}
export function guideAction(catalog){
  return {
    id:'help.guide',label:'기능별 사용법과 요청 예시',example:'화면 디자이너 사용법과 요청 예시를 알려 줘',exampleEn:'How do I use the screen designer?',
    match:text=>Boolean(topic(text)),
    async run(ctx){
      guard(ctx,'guide');
      const filter=topic(ctx.text);
      const items=filter?(await catalog(ctx.req)).filter(item=>filter[1].test(item.id)):[];
      guard(ctx,'guide');
      if(!items.length)return summary('이 설치본과 현재 권한에서 관련 작업을 찾지 못했습니다. 기능 관리와 가능한 작업 목록을 확인합니다.',[]);
      const en=!/[가-힣]/.test(ctx.text);
      const rows=items.slice(0,15).map(it=>en?{Mode:it.mode,Example:it.exampleEn||it.example}:
        {구분:labels[it.mode],작업:it.label,요청예시:it.example});
      const message=en?'Examples for your current account and server. Nothing was executed.':
        filter[2]+' 아래는 현재 계정의 예시입니다. 예시를 실행하지 않았습니다.';
      return summary(message,rows);
    }
  };
}
