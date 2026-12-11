import config from '../config/index.js';
import {reject} from './policy.js';
const allowed={
  AdminAuthController:new Set(['login','continueLogin','refresh','logout','logoutAll','me','activity']),
  IdentitySecurityController:new Set(['status','accounts','create','enrollment','unlock','revoke','prepare','verify','password']),

  UiFlagsController:new Set(['list','get','getAll','getFlags','myFlags']),
  SystemInfoController:new Set(['health','uiFlags']),
  ProductLicenseController:new Set(['status','check','apply']),
};
/** Production business operators do not receive the development console's code/SQL/file tools. */
export function assertAdminOperation(controller,handler){
  if(config.identity?.enabled!==true)return;
  if(config.env!=='production'&&config.identity.adminConsole==='development')return;
  if (controller === 'RemoteSupportController' && config.edition !== 'public') {
    if (handler === 'status' || (handler === 'action' && process.env.AIDOT_BOARD_ADDON_DIR)) return;
  }
  if(!allowed[controller]?.has(handler))reject('DEVELOPMENT_CONSOLE_DISABLED',403);
}
