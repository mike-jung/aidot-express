import fs from 'node:fs';
import path from 'node:path';
import { createPublicKey, createHash, verify, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const anchor = fileURLToPath(new URL('./issuer-public.txt', import.meta.url));
const invalid = (code = 'INVALID') => {
  throw Object.assign(Error('LICENSE_' + code), { status: 400 });
};
const shape = (v, keys) =>
  v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join(',') === keys;
function bytes(value) {
  if (typeof value !== 'string' || !value || value.length > 22000 || !/^[A-Za-z0-9_-]+$/.test(value))
    invalid();
  const b = Buffer.from(value, 'base64url');
  if (b.toString('base64url') !== value) invalid();
  return b;
}
export function monthEnd(start, count) {
  const d = new Date(start);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + count);
  const end = new Date(d);
  end.setUTCMonth(d.getUTCMonth() + 1, 0);
  d.setUTCDate(Math.min(day, end.getUTCDate()));
  return d.toISOString();
}
// No public key, key URL or policy from a license is trusted. The package
// supplies the minimum policy and trust anchor; the OS administrator can tighten it.
const policies = ['compatible', 'strict', 'dual', 'ml-dsa-only'];
export function licenseSignaturePolicy(env = process.env) {
  const floor = product.aidotLicense === undefined ? 'compatible' : product.aidotLicense?.policy;
  const policy = env.AIDOT_LICENSE_SIGNATURE_POLICY?.trim() || floor;
  if (!policies.includes(floor) || !policies.includes(policy) ||
      (floor !== 'compatible' && policy !== floor && !(floor === 'strict' && policy !== 'compatible')))
    invalid('SIGNATURE_POLICY');
  return policy;
}
export function licenseKeyId(key) {
  if (key?.type !== 'public') invalid('PUBLIC_KEY');
  return createHash('sha256').update(key.export({format:'der',type:'spki'})).digest('base64url');
}
// Only a normalized public SPKI is included in a release, never its source file.
export function licenseTrust(pem, policy = 'strict') {
  if (!policies.includes(policy) || typeof pem !== 'string' || pem.length > 4096 ||
      !/^-----BEGIN PUBLIC KEY-----\r?\n[A-Za-z0-9+/=\r\n]+\r?\n-----END PUBLIC KEY-----\s*$/.test(pem))
    invalid('PUBLIC_KEY');
  const key = createPublicKey(pem);
  if (key.asymmetricKeyType !== 'ml-dsa-65') invalid('PUBLIC_KEY');
  return {policy, keyId:licenseKeyId(key), publicKey:key.export({format:'pem',type:'spki'})};
}
function packagePublicKey() {
  const cfg = product.aidotLicense;
  if (!cfg || licenseTrust(cfg.publicKey, cfg.policy).keyId !== cfg.keyId) invalid('PUBLIC_KEY');
  return createPublicKey(cfg.publicKey);
}
function checkedKey(value, type) {
  const input = typeof value === 'function' ? value() : value;
  if (!input) invalid('PUBLIC_KEY');
  const key = input.type === 'public' ? input : createPublicKey(input);
  if (key.asymmetricKeyType !== type) invalid('SIGNATURE');
  return key;
}
export const licenseV2Message = body => Buffer.concat([Buffer.from('aidot-express/license/v2\0'), body]);
export function readLicense(raw, key, now = Date.now(), options = {}) {
  const policy = licenseSignaturePolicy(options.policy === undefined ? process.env :
    {AIDOT_LICENSE_SIGNATURE_POLICY:options.policy});
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > 16384) invalid();
  let l;
  try { l = JSON.parse(raw); } catch { invalid(); }
  const dual = shape(l, 'ed25519Signature,payload,signature');
  if (!dual && !shape(l, 'payload,signature')) invalid();
  const body = bytes(l.payload), sig = bytes(l.signature);
  const legacy = !dual && sig.length === 64;
  const fields = 'expiresAt,issuedAt,licenseId,months,product,schema,site,type';
  if (legacy) {
    if (policy !== 'compatible') invalid('SIGNATURE_POLICY');
    if (!verify(null, body, checkedKey(key, 'ed25519'), sig)) invalid('SIGNATURE');
  } else {
    if ((policy === 'dual' && !dual) || (policy === 'ml-dsa-only' && dual)) invalid('SIGNATURE_POLICY');
    if (sig.length !== 3309) invalid('SIGNATURE');
  }
  let d;
  try { d = JSON.parse(body.toString('utf8')); } catch { invalid(); }
  if (legacy) {
    if (!shape(d, fields) || d.schema !== 1) invalid();
  } else {
    // Algorithm, both key IDs, terms and schema are covered by every signature.
    if (!shape(d, (dual ? 'alg,edKeyId,' : 'alg,') + fields.replace('issuedAt,', 'issuedAt,keyId,')) ||
        d.schema !== 2 || d.alg !== (dual ? 'ML-DSA-65+Ed25519' : 'ML-DSA-65')) invalid();
    const pq = checkedKey(options.mlDsaPublicKey ?? packagePublicKey, 'ml-dsa-65');
    const message = licenseV2Message(body);
    if ((product.aidotLicense && d.keyId !== product.aidotLicense.keyId) ||
        d.keyId !== licenseKeyId(pq) || !verify(null, message, pq, sig)) invalid('SIGNATURE');
    if (dual) {
      const ed = checkedKey(key, 'ed25519'), second = bytes(l.ed25519Signature);
      if (d.edKeyId !== licenseKeyId(ed) || second.length !== 64 || !verify(null, message, ed, second))
        invalid('SIGNATURE');
    }
  }
  if (
    typeof d.site !== 'string' ||
    !d.site.trim() ||
    [...d.site].length > 120 ||
    /[\u0000-\u001f\u007f-\u009f]/.test(d.site) ||
    typeof d.licenseId !== 'string' ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(d.licenseId)
  )
    invalid();
  if (d.product !== 'aidot-express') invalid('PRODUCT');
  const start = Date.parse(d.issuedAt);
  if (!Number.isFinite(start) || new Date(start).toISOString() !== d.issuedAt) invalid();
  if (d.type === 'site') {
    if (d.months !== null || d.expiresAt !== null) invalid();
  } else if (
    !['trial', 'renewal'].includes(d.type) ||
    !Number.isInteger(d.months) ||
    d.months < 1 ||
    d.months > 120 ||
    (d.type === 'trial' && d.months !== 3) ||
    d.expiresAt !== monthEnd(start, d.months)
  )
    invalid();
  return {
    license: d,
    state: start > now ? 'future' : d.expiresAt && Date.parse(d.expiresAt) <= now ? 'expired' : 'active',
  };
}
const root = path.resolve(path.dirname(anchor),'../../..');
const product = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
export const fullInstalled = (product.aidotEdition || 'full') === 'full';

export function licenseDirectoryRoot() {
  return path.resolve(process.env.AIDOT_DATA_DIR || process.env.ELECTRON_USER_DATA_PATH ||
    process.env.ELECTRON_USER_DATA || path.join(root,'data'));
}
export function resolveLicenseFile(dataDir, env=process.env) {
  const configured = env.AIDOT_LICENSE_FILE?.trim() || 'license/aidot-express.license.json';
  if (/[\r\n\0]/.test(configured)) invalid('PATH');
  return path.resolve(dataDir,configured);
}
export function licenseMode(env=process.env) {
  const mode=(env.AIDOT_LICENSE_MODE ?? '').trim().toLowerCase();
  if (mode==='public'||mode==='enterprise')return mode;
  // Old Full deployments with no policy remain unmanaged. Never promote on a typo.
  if (!['','off'].includes(mode))return 'public';
  return licenseSignaturePolicy(env) !== 'compatible' || product.aidotLicense ||
    env.AIDOT_LICENSE_FILE?.trim() || env.AIDOT_ENTERPRISE_SIDECAR==='1' ? 'enterprise' : 'auto';
}
export function createLicenseStore({ directory, file, required = false, publicKey, mlDsaPublicKey,
  env = process.env, clock = Date.now }) {
  const policy = licenseSignaturePolicy(env);
  required = required || !!product.aidotLicense || policy !== 'compatible';
  file = file ? path.resolve(file) : path.join(directory,'aidot-express.license.json');
  directory=path.dirname(file);
  let key, pq, cache;
  const edKey = () => key ??= checkedKey(publicKey ?? fs.readFileSync(anchor), 'ed25519');
  const pqKey = () => pq ??= checkedKey(mlDsaPublicKey ?? packagePublicKey, 'ml-dsa-65');
  function inspect(text) {
    return readLicense(text, edKey, clock(), {policy, mlDsaPublicKey:pqKey});
  }
  function status(refresh = false) {
    const now=clock();
    if (!refresh && cache && now>=cache.at && now-cache.at<2500 &&
        !(cache.value.state==='active' && cache.value.license.expiresAt && Date.parse(cache.value.license.expiresAt)<=now))return cache.value;
    let state;
    try {
      const stat = fs.lstatSync(file, { throwIfNoEntry:false });
      if (!stat) state = { state: required ? 'missing' : 'off' };
      else if (!stat.isFile() || stat.size > 16384) state = {state:'invalid'};
      else state=inspect(fs.readFileSync(file,'utf8'));
    } catch {state={state:'invalid'};}
    cache={at:now,value:{required,signaturePolicy:policy,...state}};
    return cache.value;
  }
  function review(text,{renew=false,previousId}={}) {
    const info=inspect(text);
    const existing=status(true).license;
    if(existing?.schema===2 && info.license.schema===1)invalid('SIGNATURE_POLICY');
    if(previousId!==undefined && (existing?.licenseId??null)!==previousId)invalid('CHANGED');
    if(renew && (!existing || existing.site!==info.license.site ||
       existing.licenseId===info.license.licenseId || !existing.expiresAt ||
       (info.license.expiresAt && Date.parse(info.license.expiresAt)<=Date.parse(existing.expiresAt))))invalid('RENEWAL');
    return info;
  }
  function replace(raw) {
    const temp=path.join(directory,'.license-'+randomUUID());
    try {
      fs.writeFileSync(temp,raw,{flag:'wx',mode:0o600,flush:true});
      fs.renameSync(temp,file);
    } finally {fs.rmSync(temp,{force:true});}
  }
  function apply(text,options={}) {
    const info=review(text,options);
    if(info.state!=='active')invalid(info.state.toUpperCase());
    fs.mkdirSync(directory,{recursive:true,mode:0o700});
    if(!fs.lstatSync(directory).isDirectory())invalid('PATH');
    const stat=fs.lstatSync(file,{throwIfNoEntry:false});
    if(stat && (!stat.isFile()||stat.nlink!==1||stat.size>16384))invalid('PATH');
    const previous=stat?fs.readFileSync(file):null;
    replace(text);
    try {
      options.committed?.();
    } catch(e) {
      if(previous)replace(previous);else fs.unlinkSync(file);
      cache=undefined;
      throw e;
    }
    return status(true);
  }
  return {status,inspect,review,apply};
}
let current;
export function enterpriseStore() {
  const data=licenseDirectoryRoot();
  const file=resolveLicenseFile(data);
  const required=licenseMode()==='enterprise';
  const policy=licenseSignaturePolicy();
  if(!current || current.file!==file || current.required!==required || current.policy!==policy)
    current={file,required,policy,store:createLicenseStore({file,required})};
  return current.store;
}
export function enterpriseEnabled() {
  if(!fullInstalled || licenseMode()==='public') return false;
  const {state}=enterpriseStore().status();
  return state==='active' || (state==='off' && licenseMode()==='auto');
}
export function writableLicense() {
  // A path maintained by the OS administrator stays read-only to the browser.
  const dir=licenseDirectoryRoot(), file=resolveLicenseFile(dir);
  if (path.dirname(file)!==path.join(dir,'license') || !/\.(?:json|lic|license)$/i.test(file))return false;
  const stat=fs.lstatSync(path.dirname(file),{throwIfNoEntry:false});
  return !stat || stat.isDirectory();
}
