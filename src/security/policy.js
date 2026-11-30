export class IdentityError extends Error {
  constructor(code,status=401){super(code);this.name='IdentityError';this.code=code;this.status=status;}
}
export const reject=(code,status=401)=>{throw new IdentityError(code,status);};
export function identityPolicy(realm,overrides={}) {
  if(!['admin','user','superapp'].includes(realm))reject('INVALID_REALM',400);
  const defaults={profile:'hospital-review',minPasswordLength:15,maxPasswordLength:128,passwordHistory:5,
    passwordMaxAgeDays:90,maxFailures:5,lockSeconds:900,manualUnlock:realm==='admin',
    idleSeconds:1800,absoluteSeconds:28800,maxSessions:realm==='admin'?1:3,
    mfaRequired:realm==='admin',challengeSeconds:300,inactiveDays:realm==='admin'?90:0};
  const p={...defaults,...overrides,realm};
  if(p.profile==='modern'&&!Object.hasOwn(overrides,'passwordMaxAgeDays'))p.passwordMaxAgeDays=0;
  const ranges={minPasswordLength:[15,64],maxPasswordLength:[64,256],passwordHistory:[3,20],
    passwordMaxAgeDays:[0,90],maxFailures:[1,5],lockSeconds:[60,3600],idleSeconds:[60,1800],
    absoluteSeconds:[300,86400],maxSessions:[1,8],challengeSeconds:[60,300],inactiveDays:[0,90]};
  if(!['hospital-review','modern'].includes(p.profile))reject('INVALID_SECURITY_PROFILE',500);
  for(const [key,[min,max]]of Object.entries(ranges))if(!Number.isSafeInteger(p[key])||p[key]<min||p[key]>max)reject('INVALID_SECURITY_POLICY',500);
  if(p.minPasswordLength>p.maxPasswordLength||p.absoluteSeconds<p.idleSeconds||typeof p.manualUnlock!=='boolean'||typeof p.mfaRequired!=='boolean')reject('INVALID_SECURITY_POLICY',500);
  if(realm==='admin'&&(!p.mfaRequired||!p.manualUnlock||!p.inactiveDays))reject('ADMIN_SECURITY_FLOOR',500);
  if(p.profile==='hospital-review'&&!p.passwordMaxAgeDays)reject('HOSPITAL_PASSWORD_AGE_REQUIRED',500);
  return Object.freeze(p);
}
const weak=new Set(['password','password123','password123456','admin123','administrator','qwerty','qwerty123456','welcome','welcome123','letmein','changeme','123456789012345','000000000000000']);
export function passwordProblem(value,account,policy) {
  if(typeof value!=='string')return 'PASSWORD_REQUIRED';
  const length=[...value].length;
  if(length<policy.minPasswordLength)return 'PASSWORD_TOO_SHORT';
  if(length>policy.maxPasswordLength||Buffer.byteLength(value,'utf8')>1024)return 'PASSWORD_TOO_LONG';
  if(/[\u0000-\u001f\u007f-\u009f]/u.test(value))return 'PASSWORD_CONTROL_CHARACTER';
  const comparable=value.normalize('NFKC').toLowerCase();
  if(weak.has(comparable)||/^\s+$/u.test(value)||/^(.)\1{3,}$/u.test(value)||/^(.{1,4})\1{3,}$/u.test(value))return 'PASSWORD_GUESSABLE';
  for(const id of [account?.username,account?.email?.split('@')[0]])if(typeof id==='string'&&[...id].length>=4&&comparable.includes(id.normalize('NFKC').toLowerCase()))return 'PASSWORD_CONTAINS_ACCOUNT';
  // Institution review profile deliberately differs from NIST's no-composition policy.
  if(policy.profile==='hospital-review'){
    const categories=[/\p{L}/u,/\p{N}/u,/[^\p{L}\p{N}\s]/u,/\s/u].filter(r=>r.test(value)).length;
    if(categories<2)return 'PASSWORD_NEEDS_TWO_CATEGORIES';
    if(/(.)\1{3}/u.test(value)||/(?:012345|123456|234567|345678|456789|987654|qwerty|asdfgh|zxcvbn)/i.test(value))return 'PASSWORD_GUESSABLE';
  }
  return null;
}
