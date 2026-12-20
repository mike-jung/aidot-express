// Identity adapters only prepare a browser workflow. No model-provided arguments,
// account records or step-up material enter the planner, audit channel or transcript.
import config from '../../../src/config/index.js';
import {assertAdminOperation} from '../../../src/security/operations.js';
import {commands,visible,parseIdentityCommand,mfaRemoval} from './studioIdentityCommands.mjs';

const secure=()=>config.identity?.enabled===true;
const refuse=(message,status=403)=>{throw Object.assign(Error(message),{status,studio:true});};
function guard(req){
  if(req?.user?.realm!=='admin'||req.user.role!=='admin'||req.user.consoleMode==='operations'||
    req.viaTicket||req.user.viaTicket)refuse('로그인한 개발 콘솔 관리자만 이 요청을 사용할 수 있습니다.');
  assertAdminOperation('AiStudioController','stream');
}
export const actions=commands.map(command=>({
  id:'identity.'+command.action,label:command.label,example:command.example,exampleEn:command.exampleEn,
  workflowKind:'identity',
  available:()=>visible(command,secure()),
  match:text=>parseIdentityCommand(text)?.action===command.action,
  async run({req,text,signal}){
    guard(req);
    signal?.throwIfAborted();
    const value=parseIdentityCommand(text);
    if(!visible(command,secure())||value?.action!==command.action)
      refuse('현재 계정에서 가능한 작업과 대상 번호를 확인합니다.',400);
    const en=/^[A-Za-z ]+/.test(text.trim())&&!/[가-힣]/.test(text);
    return {
      message:en?'Continue in the private account form. Nothing has changed. Never put secrets in chat.':
        '계정 전용 입력창에서 계속합니다. 아직 변경된 내용은 없습니다. 암호와 인증 코드는 대화에 입력하지 않습니다.',
      workflow:{kind:'identity',secure:secure(),...value},
    };
  }
}));
// A logout, session revocation or replacement does not disable MFA. In particular,
// never transform a "disable" instruction into a different destructive action.
actions.push({
  id:'identity.policy',label:'MFA 해제 정책',example:'MFA 해제 정책을 확인해 줘',exampleEn:'Check the policy to disable MFA',
  match:mfaRemoval,
  async run({req,text}){
    guard(req);
    const message=/[가-힣]/.test(text)?
      'MFA는 계정 정책에 따라 유지됩니다. 세션 회수로 MFA가 해제되지는 않습니다. 기기를 분실한 본인은 복구 코드로 로그인한 뒤 ‘내 MFA 기기를 교체해 줘’를 요청합니다. 새 인증을 확인하기 전까지 기존 인증이 유지됩니다.':
      'The MFA policy stays in effect. Revoking sessions does not turn it off. To replace a lost authenticator, sign in with a recovery code and request “Replace my authenticator”. The old factor remains until you verify the new one.';
    return {message};
  }
});
