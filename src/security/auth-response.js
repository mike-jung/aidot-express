import {z} from 'zod';
import {REFRESH_COOKIE_NAME,refreshCookieOptions} from '../core/tokens.js';
import {clearInitialCredential} from '../core/bootstrapCredential.cjs';
import {reject} from './policy.js';
export const continueSchema=z.object({
  requestCode:z.string().max(100).optional(),challengeToken:z.string().max(512).regex(/^I1\.(admin|user|superapp)\.[A-Za-z0-9_-]{2,172}\.[A-Za-z0-9_-]{43}$/),
  action:z.enum(['begin_enrollment','confirm_mfa','verify_mfa','change_password']),
  otp:z.string().regex(/^\d{6}$/).optional(),recoveryCode:z.string().max(64).optional(),
  enrollmentTicket:z.string().max(128).optional(),newPassword:z.string().max(512).optional(),
}).strict().refine(x=>!(x.otp&&x.recoveryCode),'Use one MFA method');
export function guardAuthOrigin(req){
  const origin=req.get?.('origin'),site=req.get?.('sec-fetch-site');
  if(!origin){if(site&&site!=='same-origin'&&site!=='none')reject('CROSS_ORIGIN_AUTH_DENIED',403);return;}
  let expected;try{expected=new URL((req.protocol||'https')+'://'+req.get('host')).origin;}catch{reject('INVALID_AUTH_ORIGIN',403);}
  if(origin!==expected)reject('CROSS_ORIGIN_AUTH_DENIED',403);
}
export function replyAuthentication(res,pair,path,header){
  res.set('Cache-Control','no-store');res.set('Pragma','no-cache');
  if(pair.refreshToken)res.cookie(REFRESH_COOKIE_NAME,pair.refreshToken,refreshCookieOptions(path));
  const fields=['accessToken','accessExpiresIn','user','nextAction','challengeToken','expiresIn','secret','otpauthUri','recoveryCodes','passwordPolicy','passwordChanged','consoleMode'];
  const data=Object.fromEntries(fields.filter(k=>pair[k]!==undefined).map(k=>[k,pair[k]]));
  if(pair.passwordChanged&&path.includes('/admin/')){try{clearInitialCredential(pair.user?.username);}catch{/* Never return local credential contents. */}}
  res.json({code:200,message:'OK',header,data});
}
