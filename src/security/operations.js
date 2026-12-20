import config from '../config/index.js';
import {enterpriseEnabled} from '../core/license/license.js';
import {reject} from './policy.js';
const allowed={
  AdminAuthController:new Set(['login','continueLogin','refresh','logout','logoutAll','me','activity',
    'passkeyStatus','passkeyOptions','passkeyLogin','passkeys','passkeyRegistration','passkeyConfirm','passkeyRemove','replaceAuthenticator']),
  IdentitySecurityController:new Set(['status','accounts','create','enrollment','unlock','revoke','prepare','verify','password']),

  UiFlagsController:new Set(['list','get','getAll','getFlags','myFlags']),
  SystemInfoController:new Set(['health','uiFlags']),
  SecureColumnController:new Set(['discovery','storedSamples']),
  SecurityReviewController:new Set(['catalog','collect','check','download','save','saved','reuse','probe','setProtection','approvals']),
  ProductLicenseController:new Set(['status','check','apply','mode']),
};
/** Production business operators do not receive the development console's code/SQL/file tools. */
export function assertAdminOperation(controller,handler){
  if(config.identity?.enabled!==true)return;
  if(config.env!=='production'&&config.identity.adminConsole==='development')return;
  if (controller === 'RemoteSupportController' && enterpriseEnabled()) {
    if (handler === 'status' || (handler === 'action' && process.env.AIDOT_BOARD_ADDON_DIR)) return;
  }
  if(!allowed[controller]?.has(handler))reject('DEVELOPMENT_CONSOLE_DISABLED',403);
}
