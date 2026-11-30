import config from '../../../src/config/index.js';
import {prepareAction,verifyAction} from '../../../src/security/action-authorization.js';
import {guardAuthOrigin} from '../../../src/security/auth-response.js';
import {Controller,GetMapping,PostMapping,Autowired,Auth,Validate} from '../../../src/core/decorators.js';
import {z} from 'zod';
import db from '../../../src/database/db.js';
import {identityRuntime} from '../../../src/security/runtime.js';
import {reject} from '../../../src/security/policy.js';
import {validateIdentityState} from '../../../src/security/state-store.js';
const target=z.object({realm:z.enum(['admin','user']),accountId:z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),reason:z.string().trim().min(5).max(200)}).strict();
function runtime(){const value=identityRuntime();if(!value)reject('IDENTITY_SECURITY_REQUIRED',503);return value;}
@Controller('/api/admin/security')
export default class IdentitySecurityController{
  @Autowired('AdminAuthService') auth;
  @GetMapping('/status') @Auth({realm:'admin'})
  async status(){const r=runtime();return{data:{enabled:true,mfa:'totp',policies:r.core.policies,consoleMode:config.identity.adminConsole}};}
  @GetMapping('/accounts') @Auth({realm:'admin',roles:['admin']})
  async accounts(params){
    const limit=Number(params.limit||50);if(!Number.isSafeInteger(limit)||limit<1||limit>100)reject('INVALID_LIMIT',400);
    const cursor=String(params.after||'');if(cursor&&!/^[A-Za-z0-9_:-]{1,160}$/.test(cursor))reject('INVALID_CURSOR',400);
    const rows=(await db.execute('SELECT realm,account_id,state,updated_at_ms FROM aidot_sec_identity_state WHERE CONCAT(realm,\':\',account_id)>:cursor ORDER BY realm,account_id LIMIT :limit',{cursor,limit})).rows;
    return{data:{accounts:rows.map(row=>{const s=validateIdentityState(JSON.parse(row.state));return{realm:row.realm,accountId:row.account_id,mfaEnrolled:!!s.mfa,locked:s.manualLock||!!s.lockedUntil,mustChange:s.mustChange,lastAuthAt:s.lastAuthAt,updatedAt:Number(row.updated_at_ms)};}),next:rows.length===limit?rows.at(-1).realm+':'+rows.at(-1).account_id:null}};
  }
  @PostMapping('/accounts') @Auth({realm:'admin',roles:['admin'],recentMfa:true})
  @Validate(z.object({name:z.string().min(1).max(50),username:z.string().regex(/^[A-Za-z0-9_-]{3,50}$/),email:z.string().email().max(200),password:z.string().max(512)}).strict())
  async create(params){runtime();return{data:await this.auth.signup(params)};}
  @PostMapping('/enrollment') @Auth({realm:'admin',roles:['admin'],recentMfa:true}) @Validate(target)
  async enrollment(params,req,res){res.set('Cache-Control','no-store');const r=runtime();return{data:await r.run(core=>core.issueEnrollment(params.realm,params.accountId,'admin:'+req.user.id,params.reason))};}
  @PostMapping('/unlock') @Auth({realm:'admin',roles:['admin'],recentMfa:true}) @Validate(target)
  async unlock(params,req){const r=runtime();return{data:await r.run(core=>core.unlock(params.realm,params.accountId,'admin:'+req.user.id,params.reason))};}
  @PostMapping('/revoke') @Auth({realm:'admin',roles:['admin'],recentMfa:true}) @Validate(target)
  async revoke(params,req){const r=runtime();return{data:await r.run(core=>core.revokeAll(params.realm,params.accountId,'admin:'+req.user.id,params.reason))};}
  @PostMapping('/action/prepare') @Auth({realm:'admin',roles:['admin'],activity:true})
  async prepare(params,req,res){guardAuthOrigin(req);res.set('Cache-Control','no-store');return{data:await prepareAction(req,req.body)};}
  @PostMapping('/action/verify') @Auth({realm:'admin',roles:['admin'],activity:true})
  async verify(params,req,res){guardAuthOrigin(req);res.set('Cache-Control','no-store');return{data:await verifyAction(req,req.body)};}
  @PostMapping('/password') @Auth({realm:'admin',recentMfa:true})
  @Validate(z.object({currentPassword:z.string().max(512),newPassword:z.string().max(512)}).strict())
  async password(params,req){const r=runtime();return{data:await r.run(core=>core.changePassword('admin',String(req.user.id),req.user,params))};}
}
