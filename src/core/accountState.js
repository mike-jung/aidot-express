import db from '../database/db.js';
import { accountSources } from '../config/index.js';
import {identityRuntime} from '../security/runtime.js';

/** Check persistent state so revocations survive restarts and cross process boundaries. */
export async function assertCurrentAccount(user, { executor = db,activity=false,recentMfa=false } = {}) {
  const realm = user?.realm;
  if (!['admin', 'user'].includes(realm)) throw Object.assign(new Error('Invalid account realm'), { status: 401 });
  const id = Number(user.id ?? user.sub);
  if (!Number.isSafeInteger(id) || id <= 0) throw Object.assign(new Error('Invalid account'), { status: 401 });
  if (!accountSources.allows(realm,id)) throw Object.assign(new Error('Access denied'), { status: 403 });
  const table = realm === 'admin' ? 'admin_users' : 'users';
  let rows;
  try {
    ({ rows } = await executor.execute(`SELECT id, role, status, token_version${realm === 'admin' ? ', must_change_password' : ''} FROM ${table} WHERE id = :id`, { id }));
  } catch {
    throw Object.assign(new Error('Account verification unavailable'), { status: 503 });
  }
  const account = rows?.[0];
  if (!account || account.status !== 'active' || account.role !== user.role
    || Number(account.token_version) !== Number(user.ver ?? user.token_version ?? 0)) {
    throw Object.assign(new Error('Session revoked. Please sign in again.'), { status: 401, code: 'ACCOUNT_REVOKED' });
  }
  const runtime=identityRuntime();
  if(recentMfa&&!runtime)throw Object.assign(new Error('MFA security profile is required'),{status:503,code:'MFA_PROFILE_REQUIRED'});
  if(runtime)await runtime.run(core=>core.assertSession(realm,String(id),user,{activity,recentMfa}));
  return account;
}
