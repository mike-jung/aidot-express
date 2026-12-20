// The server, never a planner output, owns the effective capability list.
import {aiAssistantEnabled,isFeatureEnabled} from '../../../src/core/featureSwitches.mjs';
import config from '../../../src/config/index.js';
import {enterpriseEnabled} from '../../../src/core/license/license.js';

export const licensedStudio=()=>config.edition==='full'&&enterpriseEnabled();
export const studioFlags={deploy:'AIDOT_STUDIO_DEPLOY_ENABLED',local_pc:'AIDOT_STUDIO_LOCAL_ENABLED',remote_pc:'AIDOT_STUDIO_REMOTE_ENABLED',enterprise_ops:'AIDOT_STUDIO_OPS_ENABLED'};
export function studioCapabilities(){
  if(!licensedStudio())return {};
  return Object.fromEntries(Object.entries(studioFlags).map(([tool,key])=>[tool,process.env[key]==='true']));
}
function advancedTools(req){
  const enabled=studioCapabilities();
  const direct=/^(?:(?:::ffff:)?127\.0\.0\.1|::1)$/.test(req.socket?.remoteAddress||'') &&
    !Object.keys(req.headers||{}).some(k=>/^(?:forwarded$|x-forwarded-|x-real-ip)/i.test(k));
  return Object.keys(enabled).filter(k=>enabled[k] && (k!=='local_pc'||direct) && (k!=='deploy'||enabled.remote_pc));
}
export const changes={
  deploy:['inspectDeploy','applyDeploy','업무 API 배포'],
  local_pc:['inspectLocal','applyLocal','로컬 PC 작업'],
  enterprise_ops:['inspectOps','applyOps','Enterprise 운영'],
  remote_pc:['inspectRemote','applyRemote','원격 서버 작업'],
  transfer:['inspectTransfer','applyTransfer','파일 전송과 실시간 알림'],
  source_edit:['inspectSourceEdit','applySourceEdit','업무 소스 변경'],
  screen_edit:['inspectScreenEdit','applyScreenEdit','화면 편집'],
  transfer_test:['inspectTransferTest','runTransferTest','전송 시험'],
};
export const granting = req=>req?.user?.consoleMode!=='operations'&&req?.user?.role==='admin'&&req.user.realm==='admin'&&!req.viaTicket&&!req.user.viaTicket &&
  (req.user.id!=null || Boolean(req.user.username));
export const ownerOf=req=>JSON.stringify([req.user.realm,req.user.id,req.user.username,req.user.sid,req.user.adminFamily]);
export function studioTools(req){
  return aiAssistantEnabled()&&granting(req)?['db','controller','api_test','screen_designer','console',...Object.keys(changes).filter(k=>!Object.hasOwn(studioFlags,k)),...advancedTools(req),...(licensedStudio()&&isFeatureEnabled('mciGenerator')?['eai_controller']:[])]:[];
}
