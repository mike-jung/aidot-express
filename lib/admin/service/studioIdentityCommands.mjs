// Shared with the operations-only console. Accept a task and an optional numeric
// account ID, never a password, authenticator code, recovery secret or raw URL.
const both = 'both', legacy = 'legacy', secured = 'secured';
const entry = (action,mode,label,labelEn,example,exampleEn,realm) =>
  Object.freeze({action,mode,label,labelEn,example,exampleEn,realm});
export const commands = Object.freeze([
  entry('adminCreate',both,'관리자 계정 추가','Create administrator','관리자 계정을 만들어 줘','Create an admin account'),
  entry('adminDetail',legacy,'관리자 계정 조회','View administrator','관리자 12번 계정을 조회해 줘','Show admin 12'),
  entry('adminEdit',legacy,'관리자 계정 수정','Edit administrator','관리자 12번 계정을 수정해 줘','Edit admin account 12'),
  entry('adminReset',legacy,'관리자 로그인 암호 재설정','Reset administrator login','관리자 12번 로그인 암호를 재설정해 줘','Reset admin 12 login'),
  entry('adminUnlock',both,'관리자 잠금 해제','Unlock administrator','관리자 12번 잠금을 해제해 줘','Unlock admin 12'),
  entry('adminDelete',legacy,'관리자 계정 삭제','Delete administrator','관리자 12번 계정을 삭제해 줘','Delete admin 12'),
  entry('apiCreate',legacy,'API 계정 발급','Create API account','API 계정을 발급해 줘','Create an API account'),
  entry('apiDetail',legacy,'API 계정 조회','View API account','API 사용자 12번 정보를 보여 줘','Show API user 12'),
  entry('apiEdit',legacy,'API 계정 수정','Edit API account','API 사용자 12번을 수정해 줘','Edit API account 12'),
  entry('apiReset',legacy,'API 로그인 암호 재설정','Reset API login','API 사용자 12번 로그인 암호를 재설정해 줘','Reset API user 12 login'),
  entry('apiUnlock',legacy,'API 계정 잠금 해제','Unlock API account','API 사용자 12번 잠금을 해제해 줘','Unlock API user 12'),
  entry('apiDelete',legacy,'API 계정 삭제','Delete API account','API 사용자 12번 계정을 삭제해 줘','Delete API account 12'),
  entry('apiGrants',legacy,'API 기관 권한 지정','Set API organization grants','API 계정 12번 기관 권한을 지정해 줘','Set organization grants for API user 12'),
  entry('apiRevoke',legacy,'API 토큰 일괄 폐기','Revoke API tokens','API 사용자 12번의 토큰을 폐기해 줘','Revoke tokens for API user 12'),
  entry('ownPassword',both,'내 로그인 암호 변경','Change my login','내 로그인 암호를 변경해 줘','Change my login secret'),
  entry('status',secured,'계정별 MFA 상태','MFA account status','MFA 등록 상태를 보여 줘','Show MFA status'),
  entry('enrollment',secured,'MFA 등록 코드 발급','Issue MFA enrollment code','관리자 12번 MFA 등록 코드를 발급해 줘','Issue an MFA enrollment code for admin 12'),
  entry('userUnlock',secured,'사용자 잠금 해제','Unlock user','사용자 12번 잠금을 해제해 줘','Unlock user 12','user'),
  entry('revoke',secured,'로그인 세션 전체 회수','Revoke sessions','관리자 12번의 모든 세션을 회수해 줘','Revoke all sessions for admin 12'),
  entry('replace',secured,'내 MFA 기기 교체','Replace my authenticator','내 MFA 기기를 교체해 줘','Replace my authenticator'),
  entry('passkeyList',secured,'내 패스키 목록','List my passkeys','내 패스키 목록을 보여 줘','List my passkeys'),
  entry('passkeyAdd',secured,'내 패스키 등록','Register my passkey','내 패스키를 등록해 줘','Register my passkey'),
  entry('passkeyRemove',secured,'내 패스키 삭제','Remove my passkey','내 패스키를 삭제해 줘','Remove my passkey'),
]);
export function visible(command, secure) {
  return command.mode===both || command.mode===(secure ? secured : legacy);
}
const self = [
  ['ownPassword',/^(?:(?:내|나의|본인)(?:\s*계정)?\s*(?:로그인\s*)?(?:암호|비밀번호)(?:를)?\s*(?:바꿔|변경|재설정)|change my (?:password|login secret))$/i],
  ['status',/^(?:(?:계정별\s*)?MFA\s*(?:등록\s*)?(?:목록|상태|현황)(?:를|을)?\s*(?:보여|알려|확인|조회)?|(?:show|check) MFA status)$/i],
  ['replace',/^(?:(?:내\s*)?(?:MFA|OTP|인증)\s*(?:기기|앱|수단)?(?:을|를)?\s*(?:교체|재등록|변경|바꿔)|replace my (?:authenticator|MFA device))$/i],
  ['passkeyList',/^(?:(?:내\s*)?패스키\s*(?:목록|현황)?(?:을|를)?\s*(?:보여|확인|조회)|(?:list|show) my passkeys)$/i],
  ['passkeyAdd',/^(?:(?:내\s*)?패스키(?:를)?\s*(?:등록|추가|만들어)|(?:register|add|create) (?:a |my )?passkey)$/i],
  ['passkeyRemove',/^(?:(?:내\s*)?패스키(?:를)?\s*(?:삭제|제거|해제)|(?:remove|delete) (?:a |my )?passkey)$/i],
];
const verbs = [
  ['Create',/^(?:신규\s*)?(?:생성|추가|발급|만들어|등록|create|add|issue)$/i],
  ['Detail',/^(?:정보|상세|상태)?(?:를|을)?\s*(?:보여|조회|확인|show|view)$/i],
  ['Edit',/^(?:(?:이름|상태|역할|권한|이메일)(?:을|를)?\s*)?(?:수정|변경|편집|edit|update)$/i],
  ['Reset',/^(?:(?:로그인\s*)?(?:암호|비밀번호)(?:를)?\s*(?:초기화|재설정|변경)|reset (?:login|password))$/i],
  ['Delete',/^(?:삭제|제거|delete|remove)$/i],
  ['Unlock',/^(?:잠금(?:을)?\s*(?:해제|풀어)|unlock)$/i],
  ['Grants',/^(?:기관\s*권한(?:을)?\s*(?:지정|변경|설정)|set organization grants)$/i],
  ['Revoke',/^(?:(?:모든\s*)?토큰(?:을)?\s*(?:일괄\s*)?(?:폐기|회수)|revoke (?:all )?tokens)$/i],
  ['enrollment',/^(?:MFA\s*등록\s*(?:코드|티켓)?(?:를|을)?\s*(?:발급|시작)|issue (?:an )?MFA enrollment code)$/i],
  ['revoke',/^(?:(?:모든\s*|전체\s*)?(?:로그인\s*)?세션(?:을)?\s*(?:회수|종료)|revoke (?:all )?sessions)$/i],
];
const targetKo=/^(관리자|운영자|API\s*(?:계정|사용자|업체)|사용자)\s*(?:계정|사용자)?\s*(?:(?:#|ID\s*)?([1-9]\d{0,14})\s*번?)?\s*(?:계정)?(?:의|을|를)?\s*(.+)$/i;
const targetEn=/^(.+?)\s+(?:for\s+)?(?:an?\s+)?(administrator|admin|api (?:user|account)|user)(?: account)?(?: #?([1-9]\d{0,14}))?(?: (login|password))?$/i;
export function parseIdentityCommand(text) {
  if(typeof text!=='string'||text.length>160||/[\n\r=:;{}@\\/]/.test(text))return null;
  const input=text.trim().replace(/\s+/g,' ').replace(/[.!?。]$/,'').trim()
    .replace(/^(?:please |새\s+)/i,'').replace(/(?:해\s*)?(?:주세요|줘요?|해요|해)?$/,'').trim();
  for(const [action,rx] of self)if(rx.test(input))return {action};
  const ko=targetKo.exec(input),en=!ko&&targetEn.exec(input);
  if(!ko&&!en)return null;
  const [,who,id,op]=ko||[null,en[2],en[3],en[1]+(en[4]?' '+en[4]:'')];
  const role=/^api/i.test(who)?'api':/^(?:사용자|user)$/i.test(who)?'user':'admin';
  const operation=verbs.find(([,rx])=>rx.test(op.trim()))?.[0];
  if(!operation)return null;
  if(operation==='Create'&&id)return null;
  if(operation==='enrollment'||operation==='revoke'){
    if(role==='api')return null;
    return {action:operation,realm:role,...(id?{id}:{})};
  }
  const action=role+operation;
  if(!commands.some(d=>d.action===action))return null;
  return {action,...(id?{id}:{})};
}
export const mfaRemoval = text=>typeof text==='string'&&text.length<130&&
  /(?:MFA|다중\s*인증|2차\s*인증|이중\s*인증)\s*(?:를|을)?\s*(?:꺼|해제|비활성|삭제)|(?:disable|turn off|remove)\s+(?:my )?MFA/i.test(text);

// Also checked server-side before any message history is forwarded to a model.
export function containsCredentials(text){
  return !parseIdentityCommand(text)&&
      /-----BEGIN [^-]+-----|(?:비밀번호|password\b|로그인\s*암호|인증\s*코드|인증번호|개인키|토큰|암호|비밀키|복구\s*코드|token|api[-_ ]?key|otp)\s*[:=]|(?:인증\s*코드|인증번호|otp)\s*\d{6}\b|(?:로그인\s*암호|비밀번호|password)\s+\S+|bearer\s+\S+/i.test(text)&&
      !/^비밀번호 변경 (?:메뉴|설정) 열어 줘[.!]?$/.test(text.trim());
}
