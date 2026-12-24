// This shared list identifies requests that must stop before client-local
// inspection, LLM fallback or tool selection. It does not grant permission.
const enterprise=[
  /이\s*중\s*화|고가용성|장애\s*(?:전환|조치)|주\s*서버.{0,8}대기|대기\s*서버|(?:DB|데이터베이스|마리아DB|MariaDB)\s*복제|복제\s*(?:방향|지연|상태|연결)|액티브\s*[/·-]?\s*(?:액티브|스탠바이)|\b(?:ha|fail[- ]?over|fail[- ]?back|standby|replication|high availability|active[- /]active|aidot-l4|aidot-gateway)\b|TCP\s*게이트웨이/i,
  /EAI|MCI|BXP|\.xlsx?\b|(?:엠\s*씨\s*아이|이\s*에이\s*아이)|외부\s*(?:미들웨어|인터페이스)|전문\s*(?:파일|엑셀|컨트롤러|콘트롤러|파라미터|양식|정의|템플릿|필드|연동)|약어\s*사전|external middleware|interface workbook/i,
  /백업|(?:업무|DB|데이터|파일).{0,12}복원|\b(?:back[\s-]?ups?|restore (?:[a-z_]\w* )?(?:database|business|workspace|app|table|data)|snapshots?)\b/i,
  /보안\s*성\s*(?:검토|점검)|보안\s*검토|검토본|개인정보\s*후보|민감\s*컬럼|(?:컬럼|칼럼|DB|데이터베이스)\s*(?:암호화|보호)|보호\s*키|암호화\s*키|검색용\s*색인|\b(?:security[\s-]*review|review storage|sensitive columns?|column encryption|blind index|encryption key|kms)\b/i,
  /\b(?:[PMK]\d+\.\d+(?:\.\d+)?(?:-Q2)?|(?:AM|UA|AC|SS|LM|PM)01-\d+|V-[A-Z]{1,2})\b.*(?:항목|검토|증적|보안|증빙|조치|evidence|review)/i,
  /원격\s*(?:[a-zA-Z0-9_-]+\s*)?(?:지원|서버|접속|제어|PC|운영|점검)|다른\s*(?:서버|PC)|관리자\s*지원\s*세션|(?:서버|로컬|이)\s*(?:PC|컴퓨터)\s*(?:에서|의|명령|진단|점검)|(?:서버|로컬)\s*명령|배포(?:해|하|를|\s*요청)|\b(?:remote (?:server|support|host|control|pc)|local (?:pc|command)|deploy(?:ment)?|support session)\b/i,
  /운영\s*설정|(?:로그\s*(?:수준|레벨)|서버\s*언어).{0,32}(?:설정해|바꿔|변경해)|\b(?:operational settings|set (?:the )?(?:log level|server language))\b/i,
  /라이선스.{0,36}(?:만료|검증|갱신|등록|전환|변경|상태)|\b(?:product licen[cs]e (?:expiry|file|status)|(?:switch|register|renew|validate) (?:the )?product licen[cs]e)\b/i,
  /\b(?:manage\.[a-z]+|eai_controller|enterprise_ops|remote_pc|local_pc|secureColumns|mciGenerator|remoteSupport)\b/i,
];
export function requiresEnterprise(text){
  if(typeof text!=='string')return false;
  const s=text.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ').trim();
  return enterprise.some(re=>re.test(s));
}
export const notice=(text='')=>/[가-힣]/.test(text)?
  'Enterprise 전용 기능입니다. 현재 설치본은 Public이므로 해당 기능을 조회하거나 실행하지 않습니다.':
  'This is an Enterprise-only feature. AI Studio does not inspect or run it in Public.';
