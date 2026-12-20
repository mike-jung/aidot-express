// Shared by the HA middleware and AI controller. Incoming JSON cannot set a read permit.
// The permit holds only a canonical diagnostic choice and is bound to that exact request.
const standby=new WeakMap();
const phrases=[
  [/^(?:이중화|고가용성|HA)\s*(?:상태|현황)(?:를|을)?\s*(?:확인해|점검해|보여|알려)\s*(?:줘|주세요)[.!]?$/i,'이중화 상태를 확인해 줘'],
  [/^(?:이중화|HA)\s*사전\s*점검(?:을)?\s*(?:해|실행해)\s*(?:줘|주세요)[.!]?$/i,'이중화 사전 점검을 해 줘'],
  [/^(?:이중화\s*)?장애\s*전환(?:을)?\s*모의\s*시험해\s*(?:줘|주세요)[.!]?$/i,'이중화 장애 전환을 모의 시험해 줘'],
  [/^check HA status[.!]?$/i,'이중화 상태를 확인해 줘'],
  [/^run HA preflight checks[.!]?$/i,'이중화 사전 점검을 해 줘'],
  [/^simulate HA failover[.!]?$/i,'이중화 장애 전환을 모의 시험해 줘']
];
export function allowStandbyInspection(req){
  if(req.method!=='POST'||req.path!=='/api/admin/ai-studio/chat'||req.body?.file||req.body?.upload)return false;
  const messages=req.body?.messages;
  const last=Array.isArray(messages)?messages.at(-1):null;
  if(last?.role!=='user'||typeof last.content!=='string'||last.content.length>90)return false;
  const item=phrases.find(([re])=>re.test(last.content.trim()));
  if(!item)return false;
  standby.set(req,item[1]);
  return true;
}
export const standbyInspection=req=>standby.get(req);
