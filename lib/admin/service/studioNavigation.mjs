// Every link here is a fixed Vue route name or a settings section. Never consume a URL from a model.
import config from '../../../src/config/index.js';
import {isFeatureEnabled} from '../../../src/core/featureSwitches.mjs';
import {licensedStudio} from './studioAccess.mjs';

const pages=[
  ['home','홈','Home','시작 화면'],
  ['ai-studio','AI 작업실','AI Studio'],
  ['dashboard','대시보드','Dashboard','대쉬보드'],
  ['monitoring','서버 모니터링','Monitoring','모니터링'],
  ['controllers','컨트롤러','Controllers','콘트롤러'],
  ['services','서비스','Services'],
  ['sqls','SQL','SQL files','쿼리 관리'],
  ['api-tester','API 테스트','API tester','API 테스터|컬렉션|API 시험'],
  ['access-stats','접속 통계','Access statistics','접속 현황'],
  ['logFiles','로그 파일','Log files'],
  ['logs','로그 검색','Log search','로그 조회'],
  ['trace','요청 추적','Trace explorer','트레이스'],
  ['users','관리자 계정','Admin users','관리자 관리|관리자 사용자|사용자 관리'],
  ['api-users','API 사용자','API users','API 계정'],
  ['scenarios','시나리오','Scenarios','시나리오 편집|시나리오 실행'],
  ['openapi','OpenAPI 문서','OpenAPI','API 문서|스웨거|Swagger'],
  ['screen-projects','화면 디자이너','Screen designer','화면 디자인|화면 프로젝트'],
  ['security','보안 콘솔','Security console','패스키 관리|다중 인증|MFA'],
  ['integration-assistant','EAI 연동 도우미','EAI assistant','외부 미들웨어 연동|외부 인터페이스 연동','full'],
  ['mci-controller-new','EAI 컨트롤러 만들기','New EAI controller','EAI 생성기','mciGenerator'],
  ['mci-templates','EAI 전문 템플릿','EAI templates','전문 양식','mciGenerator'],
  ['mci-abbreviations','EAI 약어 사전','EAI abbreviations','약어 사전','mciGenerator'],
  ['ha','이중화','High availability','HA|장애 전환','ha'],
  ['backup','백업 및 복원','Backup and restore','백업|복원','backup'],
  ['secure-columns','컬럼 암호화','Column encryption','DB 암호화|칼럼 암호화','secureColumns'],
  ['security-review','보안성 검토','Security review','보안 점검','full'],
  ['remote-support','원격 지원','Remote support','원격지원','remoteSupport'],
];
const tabs=[
  ['account','내 계정','My account','내 정보|비밀번호 변경|패스키 설정'],
  ['display','화면 표시','Appearance','테마|화면 테마|표시 설정|언어 설정'],
  ['features','기능 관리','Feature settings','기능 설정|AI 설정|설정'],
  ['license','제품 라이선스','Product license','라이센스|라이선스'],
  ['workspace','작업 폴더','Workspace','워크스페이스'],
  ['https','HTTPS 인증서','HTTPS settings','인증서 설정|TLS 인증서'],
  ['server','서버 정보','Server information','서버 설정'],
];
const normalize=s=>s.toLowerCase().replace(/[\s._-]/g,'');
function page([key,label,en,extra='',flag],setting=false){
  const words=new Set([label,en,...extra.split('|')].filter(Boolean).map(normalize));
  const link=Object.freeze(setting?{settings:key}:{route:key});
  return {
    id:'open.'+(setting?'tab-':'')+key,mode:'open',label,link,enterpriseOnly:Boolean(flag&&!['logs','logFiles'].includes(key)),
    available:()=>!(['logs','logFiles'].includes(key)&&Array.isArray(config.logView?.roles)&&config.logView.roles.length>0&&!config.logView.roles.includes('admin'))&&
      (!flag||licensedStudio()&&(flag==='full'||isFeatureEnabled(flag))),
    example:label+' '+(setting?'설정':'메뉴')+' 열어 줘',exampleEn:'Open '+en,
    match(text){
      const m=text.trim().replace(/[!.。]+$/,'').match(/^(?:open|navigate to|go to|show me the)\s+(.+?)(?:\s+(?:page|menu))?$|^(.+?)\s*(?:으로|로|을|를|에)?\s*(?:열어|이동해|보여|띄워|열기|이동)(?:\s*(?:줘|주세요|주십시오|봐|줄래|주세요))?$/i);
      if(!m)return false;
      const choice=normalize(m[1]||m[2]);
      return words.has(choice)||words.has(choice.replace(/(?:메뉴|페이지|탭|화면|설정)$/,''));
    },
    async run(){return {link,message:label+'에서 현재 상태를 확인합니다. 입력하거나 저장한 항목은 없습니다.'};}
  };
}
export const actions=Object.freeze([...pages.map(p=>page(p)),...tabs.map(p=>page(p,true))]);
