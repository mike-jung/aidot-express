import {REFRESH_COOKIE_NAME} from '../../../src/core/tokens.js';
import {getAgent} from '../../../src/core/ha/index.js';
import {ownerOf} from './studioAccess.mjs';
import {digest,conflict,fail} from './studioCrudSchema.mjs';
import {service} from './studioObserveShared.mjs';
import {check,parseText} from './studioOperationalCommon.mjs';

const target=['AdminAuthController','logoutAll'];
const match=text=>/^(?:내\s*(?:관리자\s*)?(?:계정의?\s*)?(?:모든|전체)\s*(?:기기에서\s*로그아웃|세션(?:을)?\s*종료)해\s*(?:줘|주세요)?|(?:sign|log) me out (?:on|from) all devices|end all (?:of )?my (?:admin )?sessions)$/i.test(parseText(text));
function account(ctx) {
  check(ctx,target);
  const id=Number(ctx.req.user.id);
  if(!Number.isSafeInteger(id)||id<1||!match(ctx.text))fail('본인 관리자 계정의 전체 로그아웃만 요청할 수 있습니다.',403);
  if(!getAgent().isActive())conflict('현재 요청을 처리하는 서버에서 다시 확인합니다.');
  return id;
}
async function inspect(ctx) {
  account(ctx);
  return {spec:{scope:'self-all'},fingerprint:digest([ownerOf(ctx.req),'self-all']),
    message:'승인하면 현재 기기를 포함해 본인 관리자 계정으로 로그인한 모든 기기의 세션을 종료합니다. 이후 다시 로그인합니다.',
    rows:[{대상:'현재 관리자 본인',범위:'모든 기기',진행:'승인 후 로그아웃'}]};
}
async function apply(ctx,approved) {
  const id=account(ctx);
  if(approved.fingerprint!==digest([ownerOf(ctx.req),'self-all'])||approved.spec.scope!=='self-all')
    conflict('로그인 세션이 달라졌습니다. 다시 확인합니다.');
  try{
    await service(ctx,'AdminAuthService').logoutAll(id);
    ctx.req.app?.get?.('aidotDesktopGateway')?.revoke(ctx.req.user.id);
    // Streaming chat responses can already have sent headers. The server-side
    // revocation above invalidates both access and refresh credentials.
    if(!ctx.req.res?.headersSent)ctx.req.res?.clearCookie?.(REFRESH_COOKIE_NAME,{path:'/api/admin/auth'});
  }catch{
    fail('전체 로그아웃 결과를 확인하지 못했습니다. 다시 로그인하여 계정 상태를 확인합니다.',503);
  }
  return {message:'본인 관리자 계정의 전체 로그아웃 요청을 처리했습니다. 다시 로그인합니다.'};
}
export const logout=Object.freeze({
  id:'operational.logout',label:'본인 계정 전체 로그아웃',reviewRequired:true,
  example:'내 모든 기기에서 로그아웃해 줘',exampleEn:'Log me out on all devices',match,inspect,apply
});
