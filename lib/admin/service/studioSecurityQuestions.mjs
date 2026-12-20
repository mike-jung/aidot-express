import config from '../../../src/config/index.js';
import {identityRuntime,identityEnabled} from '../../../src/security/runtime.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {guard,transport} from './studioSettingsState.mjs';
import {fail} from './studioCrudSchema.mjs';

function topic(raw){
  if(typeof raw!=='string'||raw.length>180||/[\r\n;:=]|\/api\/|개인 *키|비밀|인증 *코드|원격|외부|다른 *서버|사용자|회원|등록|해제|보안성 *검토|보고서|프로젝트|컨트롤러|백업|EAI|BXP|설정해|켜 *줘|꺼 *줘|바꿔|교체|재발급|운영 *전환|적용해|저장해|변경해|수정해|발급해|갱신해|열어|실행해|삭제|방법|하지 *마|\b(?:secret|credential|token|private key|user|remote|report|enroll|remove|disable|enable|turn|update|change|issue|rotate|install|renew|set|open|how to)\b/i.test(raw))return;
  const text=raw.trim().replace(/\s+/g,' ');
  if(!/[?？]|확인|알려|요약|보여|점검|어때|남았|필수|필요|어떤|뭐야|\b(?:what|is|are|how many|show|check|summari[sz]e|when|does)\b/i.test(text))return;
  if(/보안 *(?:설정|현황|상태|정책)|\bsecurity (?:posture|settings|summary|status)\b/i.test(text))return 'summary';
  if(/(?:관리자|로그인)? *인증 *(?:모드|방식|정책)|\bauthentication (?:mode|method|policy)\b/i.test(text)||
    /(?:MFA|2차 *인증|다중 *인증|이중 *인증|multi.factor authentication)/i.test(text)&&/필수|의무|필요|강제|요구|정책|적용돼|required?|mandatory|enforced|policy/i.test(text))return 'auth';
  if(/인증서|HTTPS|TLS|\bcertificates?\b/i.test(text)&&
    /만료|며칠|남은|남았|유효|재시작 *필요|저장한|실행 *중|현재 *적용|expir|days left|valid|restart required|configured|in effect/i.test(text))return 'tls';
}

function auth(ctx,say,add){
  assertAdminOperation('IdentitySecurityController','status');
  const secure=identityEnabled()||config.identity?.enabled===true;
  let required;
  if(secure){
    try{required=(ctx.services?.identityRuntime??identityRuntime)()?.core?.policies?.admin?.mfaRequired;}
    catch{ /* Do not substitute configured policy for an unavailable live runtime. */ }
  }
  add('인증 방식','Authentication',secure?say('보안 인증','Secure'):say('일반 인증','Standard'));
  add('관리자 MFA','Admin MFA',!secure?say('보안 인증 정책 미적용','Secure policy inactive'):
    required===true?say('필수','Required'):say('확인 필요','Unknown'));
  if(!secure)return say('현재 일반 인증 모드입니다. 이 서버의 보안 인증 정책으로 관리자 MFA를 강제하지 않습니다.',
    'Standard authentication is active. This server does not enforce the secure admin MFA policy.');
  if(required!==true)return say('보안 인증이 설정되어 있지만 실행 중인 관리자 MFA 정책을 확인할 수 없습니다.',
    'Secure authentication is configured, but the active admin MFA policy could not be verified.');
  return say('현재 관리자 로그인에는 MFA가 필수입니다. 계정별 등록 여부는 별도로 확인합니다.',
    'Admin sign-in requires MFA. This policy does not confirm enrollment for any account.');
}

const date=value=>typeof value==='string'&&value.length<=40&&/^\d{4}-\d\d-\d\dT/.test(value)?Date.parse(value):NaN;
function tls(ctx,say,add){
  assertAdminOperation('ConfigController','https');
  let active,settings;
  try{
    const service=transport(ctx);
    active=service.metadata();
    settings=service.getSettings();
  }catch{ /* Saved settings may be unavailable even when the active listener works. */ }
  const state=value=>value===true?say('사용','On'):value===false?say('사용 안 함','Off'):say('확인 필요','Unknown');
  add('현재 HTTPS','Active HTTPS',state(active?.enabled));
  add('저장된 HTTPS','Saved HTTPS',state(settings?.configured?.enabled));
  const invalid=!!settings?.validationError;
  const pending=settings?.restartRequired;
  add('저장 설정 반영','Saved settings',invalid?say('설정 점검 필요','Check settings'):
    pending===true?say('재시작 필요','Restart required'):pending===false?say('적용됨','Applied'):say('확인 필요','Unknown'));
  const note=invalid?say(' 저장된 HTTPS 설정의 검증에 실패했습니다.',' Saved HTTPS settings failed validation.'):
    pending?say(' 저장한 변경 사항은 서버를 다시 시작한 뒤 적용됩니다.',' Restart the server to apply the saved changes.'):'';
  if(active?.enabled===false)return say('현재 이 서버의 HTTPS가 꺼져 있어 적용 중인 서버 인증서가 없습니다.',
    'HTTPS is off on this server. No server certificate is active.')+note;
  const until=date(active?.certificate?.validTo);
  if(active?.enabled!==true||!Number.isFinite(until))return say('현재 적용 중인 서버 인증서의 만료일을 확인할 수 없습니다.',
    'The active certificate expiry date could not be verified.')+note;
  const now=Date.now(),ms=until-now,days=Math.floor(ms/86400000);
  const from=date(active.certificate.validFrom);
  add('현재 인증서 만료(UTC)','Active certificate expiry (UTC)',new Date(until).toISOString());
  add('남은 기간','Time left',ms<=0?say('만료됨','Expired'):days===0?say('24시간 미만','Under 24 hours'):
    say(days+'일',days+' full day'+(days===1?'':'s')));
  const validity=from>now?say('현재 인증서의 유효기간이 시작되지 않았습니다. ','The certificate is not yet valid. '):'';
  return validity+(ms<=0?say('현재 적용 중인 서버 인증서가 만료되었습니다.','The active server certificate has expired.'):
    days===0?say('현재 서버 인증서 만료까지 24시간이 채 남지 않았습니다.','The active certificate expires in less than 24 hours.'):
    say('현재 서버 인증서 만료까지 '+days+'일 남았습니다.','The active certificate expires in '+days+' full day'+(days===1?'':'s')+'.'))+note;
}

export const actions=[{
  id:'inspect.security',label:'인증 정책과 서버 인증서 확인',
  example:'현재 보안 설정을 요약해 줘',exampleEn:'Summarize the current security settings',
  match:text=>!!topic(text),
  async run(ctx){
    guard(ctx);
    const selected=topic(ctx.text);
    if(!selected)fail('현재 인증 방식, 관리자 MFA 정책 또는 인증서 만료일을 지정합니다.',400);
    const en=ctx.req?.body?.locale==='en'||!/[가-힣]/.test(ctx.text),say=(ko,english)=>en?english:ko;
    const rows=[],messages=[];
    const add=(ko,english,value)=>rows.push(en?{Item:english,Value:value}:{항목:ko,값:value});
    if(selected!=='tls')messages.push(auth(ctx,say,add));
    if(selected!=='auth')messages.push(tls(ctx,say,add));
    guard(ctx);
    return {message:messages.join(' '),rows};
  },
}];
