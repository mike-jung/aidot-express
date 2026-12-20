// Policy metadata is fixed by the server. No client-supplied environment keys.
import {identityPolicy} from '../security/policy.js';

const rule=(field,env,lower,upper,direction)=>Object.freeze({field,env,lower,upper,direction});
const standard=Object.freeze({
  length:rule('minPasswordLength','AUTH_MIN_PASSWORD_LENGTH',15,32,1),
  failures:rule('maxFailedLogins','AUTH_MAX_FAILED_LOGINS',3,5,-1),
  lock:rule('lockMinutes','AUTH_LOCK_MINUTES',15,60,1),
});
const enhanced=Object.freeze({
  length:rule('minPasswordLength','AUTH_ADMIN_MIN_LENGTH',15,32,1),
  failures:rule('maxFailures','AUTH_ADMIN_MAX_FAILURES',3,5,-1),
  history:rule('passwordHistory','AUTH_ADMIN_HISTORY',5,20,1),
  idle:rule('idleSeconds','AUTH_ADMIN_IDLE_SECONDS',300,1800,-1),
});
export function loginRule(key,strong) {
  const rules=strong?enhanced:standard;
  return Object.hasOwn(rules,key)?rules[key]:undefined;
}
export function stronger(rule,value,before) {
  return Number.isSafeInteger(value)&&value>=rule.lower&&value<=rule.upper&&
    Number.isSafeInteger(before)&&before>0&&(value-before)*rule.direction>0;
}
// Reapplying an older local override must never relax a stricter base policy.
export function adminLoginProfile(profile,env) {
  const base=identityPolicy('admin',profile),result={...base};
  for(const rule of Object.values(enhanced)){
    const raw=env[rule.env];
    if(raw===undefined)continue;
    if(!/^[1-9]\d{0,3}$/.test(raw)||Number(raw)<rule.lower||Number(raw)>rule.upper)
      throw new Error('Invalid administrator login policy: '+rule.env);
    if(stronger(rule,Number(raw),base[rule.field]))result[rule.field]=Number(raw);
  }
  return identityPolicy('admin',result);
}
