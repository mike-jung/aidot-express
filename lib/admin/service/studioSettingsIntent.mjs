// Only the administrator's complete instruction can select a setting and value.
// Do not match an imperative quoted in a question, a negative, or a longer task.
const settingTopics={
  features:/기능\s*(?:관리|설정|목록|상태|표시)|(?:활성화된|현재)\s*기능|\bfeature(?:s|\s+(?:flags?|settings?))\b/i,
  workspace:/작업\s*(?:폴더|공간|디렉터리)|워크스페이스|\bworkspace(?:\s+(?:folders?|location|settings))?\b/i,
  schema:/업무\s*(?:DB|데이터베이스)?\s*스키마|\b(?:app(?:lication)?|business)\s+(?:(?:db|database)\s+)?schema\b/i,
  https:/\b(?:https|tls)\b|(?:웹\s*서버|서버|HTTPS)\s*인증서|인증서\s*(?:만료|유효|상태)/i,
  models:/모델\s*(?:목록|리스트|설정|상태)|설치(?:한|된)?\s*(?:AI|ollama)?\s*모델|(?:현재|사용 중인)\s*(?:AI|ollama)?\s*모델|(?:AI|ollama)\s*모델|\b(?:installed|ollama|current|available|ai)\s+models?\b|\blist\s+models?\b/i,
  operations:/운영\s*설정|서버\s*(?:언어|표시\s*언어)|\b(?:operational settings|server (?:language|locale))\b/i,
  log:/로그\s*(?:수준|레벨|등급)|\blog\s*level\b/i,
};
const reading=/(?:상태|목록|만료|유효|뭐|무엇|어디|어떤|알려|보여|조회|확인|점검|사용\s*중|현재|어때|읽어|[?？]|\b(?:list|inspect|show|get|which|what|where|status|current|check|review|read|expiry)\b)/i;
const changing=/(?:바꿔|변경|수정|만들|추가|삭제|초기화|조정|발급|등록|설치해|켜|꺼|비활성화|활성화|설정해|저장|\b(?:set|enable|disable|switch|change|install|delete|update|add|generate|create|save|turn)\b)/i;
export function readTopic(text) {
  if (typeof text!=='string'||text.length>280||changing.test(text)||!reading.test(text)||
      /\/api\/|https?:\/\/|원격|다른\s*서버|비밀|토큰|암호|\b(?:remote|password|secret|token)\b/i.test(text)) return;
  const topics=Object.keys(settingTopics).filter(key=>settingTopics[key].test(text));
  if(topics.length!==1)return;
  if(topics[0]==='workspace'&&/(?:파일|소스|미등록|등록되지|컨트롤러|콘트롤러|서비스|백업|복구|복원|\b(?:controllers?|services?|sql|files?|inventory|backup|restore|unloaded|unregistered)\b)/i.test(text))return;
  return topics[0];
}

const flags=[
  ['logScanWorker',/^(?:로그\s*검색\s*(?:분리|워커)|log\s*(?:search|scan)\s*worker)$/i],
  ['trace',/^(?:(?:API\s*)?요청\s*추적|request\s+tracing)$/i],
  ['watchdog',/^(?:서버\s*응답\s*감시|(?:server\s+)?watchdog)$/i],
  ['restartOnExit',/^(?:비정상\s*종료\s*시\s*재시작|restart\s+on\s+exit)$/i],
];
function toggle(s){
  const ko=s.match(/^(.{1,40}?)(?:\s*(?:기능|옵션))?(?:을|를)?\s*(켜|꺼|활성화|비활성화)(?:\s*해)?(?:\s*(?:줘|주세요|주십시오|기|요))?$/);
  const en=s.match(/^(enable|disable|turn on|turn off)\s+(?:the\s+)?(.{1,40})$/i);
  if(!ko&&!en)return;
  const name=(ko?.[1]??en[2]).trim();
  const key=flags.find(([,pattern])=>pattern.test(name))?.[0];
  if(!key)return;
  const value=/^(?:켜|활성화|enable|turn on)$/i.test(ko?.[2]??en[1]);
  if(!value && key!=='logScanWorker')return;
  return {topic:'feature',key,value};
}

const values={
  logLevel:{name:/^(?:로그\s*(?:레벨|수준|등급)|log\s*level)$/i,values:{오류:'error',경고:'warn',정보:'info',디버그:'debug',debug:'debug',info:'info',warn:'warn',error:'error'}},
  locale:{name:/^(?:서버\s*(?:표시\s*)?언어|server\s+(?:language|locale))$/i,values:{'한국어':'ko','한글':'ko','영어':'en',korean:'ko',english:'en',ko:'ko',en:'en'}},
};
export function settingCommand(text) {
  if(typeof text!=='string'||text.length>280||/[\x00-\x1f]/.test(text))return;
  const s=text.trim().replace(/[.!。]$/,'').replace(/(?:[,.\s]+)(?:계획만(?:\s*보여\s*줘)?|plan only)$/i,'')
    .replace(/^please\s+/i,'').replace(/\s+/g,' ');
  const flag=toggle(s);
  if(flag)return flag;
  const cmd=s.match(/^(.{1,35}?)(?:을|를)?\s+([^\s]{1,160}?)(?:으?로)\s*(?:변경|설정|지정|전환|바꿔|바꾸어)(?:해|하자|합니다)?(?:\s*(?:줘|주세요|주십시오|요))?$/) ??
    s.match(/^(?:set|switch|change)\s+(?:the\s+)?(.{1,35}?)\s+to\s+([^\s]{1,160})$/i);
  if(!cmd)return;
  const [,name,raw]=cmd;
  if(/^(?:(?:(?:AI(?:\s*작업실)?|Ollama)\s*)?모델|(?:(?:AI|Ollama)\s+)?model)$/i.test(name) &&
     /^[a-z0-9][a-z0-9_.-]*(?:\/[a-z0-9][a-z0-9_.-]*)*(?::[a-z0-9][a-z0-9_.-]*)?$/i.test(raw) &&
     !/(?:-cloud|:cloud)$|\.\./i.test(raw)) return {topic:'model',key:'model',value:raw};
  for(const [key,def] of Object.entries(values)){
    if(def.name.test(name)&&Object.hasOwn(def.values,raw.toLowerCase()))
      return {topic:'operation',key,value:def.values[raw.toLowerCase()]};
  }
}
