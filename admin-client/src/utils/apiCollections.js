// Collections deliberately contain no executable scripts, responses or environment values.
import {parseTemplate} from './apiRequestDraft.js';
export const FORMAT = 'aidot-api-collection/1';
export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const secret = /password|passwd|pwd|authorization|token|api[-_]?key|cookie|secret|credential|session[-_]?id|private[-_]?key|주민번호|비밀번호|인증번호/i;
// Public download URLs grant access to one file. Keep the route template
// usable without persisting or redisplaying the random share ID.
const linkId = /^(?:[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i;
const fileLink = /(\/api\/(?:note-files|[a-z][a-z0-9_-]{0,47}\/files)\/public\/)[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}(?=\/|[?#\s"']|$)/gi;
export function maskFileLinks(value,key='') {
  if(typeof value!=='string')return value;
  if(/^share[-_]?id$/i.test(key) && linkId.test(value))return '';
  return value.replace(fileLink,'$1:shareId');
}
const unsafe = /^(?:__proto__|constructor|prototype)$/;
export const varName = k => /^[A-Za-z_]\w{0,63}$/.test(k) && !unsafe.test(k);
const dotPath = s => s && s.length <= 200 && s.split('.').every(k => varName(k) || /^\d+$/.test(k));
export const isTestPath = s => typeof s === 'string' && /^\/api\/[A-Za-z0-9_:/.-]+$/.test(s) && s.length <= 512 &&
  !s.includes('//') && s.split('/').every(k => !['.', '..'].includes(k) && !unsafe.test(k.replace(/^:/, '')));
export function newKey() {
  return Array.from(crypto.getRandomValues(new Uint32Array(3)), n => n.toString(36)).join('-');
}
function check(ok, reason = 'invalid') {
  if (!ok) throw Error(reason);
}
function str(v, max = 255) {
  check(typeof v === 'string' && v.length <= max && !/[\0\r\n]/.test(v));
  check(maskFileLinks(v)===v, 'secret');
  return v.trim();
}
function publicValue(k, value, header = false) {
  check(!unsafe.test(k));
  check(maskFileLinks(k)===k && maskFileLinks(value,k)===value,'secret');
  if (value === '' || value == null) return;
  if ((header && !/^(accept|content-type|accept-language|cache-control|x-request-id)$/i.test(k)) ||
      secret.test(k.normalize('NFKC').replace(/[\s_.-]/g,'')) ||
      /^(?:pin|otp|jwt|passcode|passphrase|accesskey|auth|session|비번|주민등록번호)$/i.test(k) ||
      typeof value === 'string' && /\b(?:Bearer |Basic |eyJ[\w-]+\.[\w-]+\.[\w-]+)|-----BEGIN [\w ]*PRIVATE KEY-----/i.test(value)) {
    check(typeof value === 'string' && /^(?:Bearer |Basic )?\{\{[A-Za-z_]\w*\}\}$/i.test(value), 'secret');
  }
}
function checkBody(obj, depth = 0) {
  check(depth < 30);
  if (typeof obj === 'string') {
    publicValue('',obj);
    if (/^\s*[\[{]/.test(obj) && !/^\s*\{\{/.test(obj)) {
      let nested;
      try {nested=JSON.parse(obj)} catch {return}
      checkBody(nested,depth+1);
    }
    return;
  }
  if (!obj || typeof obj !== 'object') return;
  for (const [k,v] of Object.entries(obj)) {
    publicValue(k,v);
    checkBody(v,depth+1);
  }
}
function safePairs(items = [], header = false) {
  check(Array.isArray(items) && items.length <= 100);
  return items.map(p => {
    const key = str(p.key), value = String(p.value ?? '');
    check(value.length <= 8192 && !/[\0\r\n]/.test(value));
    publicValue(key,value,header);
    return {key,value,enabled:p.enabled !== false};
  }).filter(p => p.key);
}
export function safeRule(r = {}) {
  const status = str(String(r.status || ''), 3);
  const path = str(r.path || ''), expected = str(String(r.expected ?? ''), 512);
  const from = str(r.from || ''), as = str(r.as || '',64);
  check(!status || /^[1-5]\d\d$/.test(status), 'rule');
  check(path ? dotPath(path) : !expected, 'rule');
  check(!from && !as || dotPath(from) && varName(as), 'rule');
  if (path) publicValue(path, expected);
  // Optional extra comparisons use the same path and storage guards as the first.
  const checks = r.checks ?? [];
  check(Array.isArray(checks) && checks.length <= 8, 'rule');
  const extra = checks.map(item => {
    const path = str(item?.path || '');
    const expected = str(String(item?.expected ?? ''), 512);
    check(dotPath(path), 'rule');
    publicValue(path, expected);
    return {path,expected};
  });
  return {status,path,expected,from,as,...(extra.length && {checks:extra})};
}
export function safeEntry(input) {
  const { method, fullPath } = input;
  check(METHODS.includes(method) && isTestPath(fullPath), 'path');
  check(maskFileLinks(fullPath)===fullPath,'secret');
  const name = str(input.name,80);
  check(name);
  const draft = input.draft || {};
  const pathParams = {};
  for (const [k,v] of Object.entries(draft.pathParams || {})) {
    check(varName(k)); publicValue(k,v); pathParams[k]=str(String(v),2048);
  }
  const body = draft.body ?? '';
  check(typeof body === 'string' && body.length < 131072);
  check(!draft.bodyFields?.length || body.trim(), 'json');
  if (body.trim()) {
    let parsed;
    try {parsed = parseTemplate(body)} catch {throw Error('json')}
    checkBody(parsed);
  }
  return {
    name,method,fullPath,rule:safeRule(input.rule),
    draft:{pathParams,queryParams:safePairs(draft.queryParams),headers:safePairs(draft.headers,true),
      body,bodyMode:draft.bodyMode === 'json'?'json':'fields', useAdminToken:false}
  };
}
export function safeGroup(group) {
  check(group?.format === FORMAT && Array.isArray(group.requests) && group.requests.length <= 50);
  const name = str(group.name,60);
  check(name && group.requests.length);
  return {format:FORMAT,name,requests:group.requests.map(safeEntry)};
}
export function readPath(obj, path) {
  if (!dotPath(path)) return undefined;
  for (const part of path.split('.')) {
    if (obj == null || !own(obj,part)) return undefined;
    obj = obj[part];
  }
  return obj;
}
// An intentional GET after DELETE may expect 404. Never treat a network failure as a passed assertion.
export function evaluateResult(rule, call) {
  if (!call?.status || call.error || call.cancelled) return {ok:false,reason:'network'};
  if (rule.status ? Number(rule.status) !== call.status : call.status < 200 || call.status >= 300)
    return {ok:false,reason:'status'};
  let data;
  if (rule.path || rule.from || rule.checks?.length) {
    try {data=JSON.parse(call.responseBody)} catch {return {ok:false,reason:'body'}}
  }
  if (rule.path) {
    const val = readPath(data,rule.path);
    if (val === undefined || (rule.expected !== '' && String(val) !== rule.expected)) return {ok:false,reason:'body'};
  }
  for (const {path,expected} of rule.checks ?? []) {
    const val = readPath(data,path);
    if (val === undefined || (expected !== '' && String(val) !== expected)) return {ok:false,reason:'body',path};
  }
  if (rule.from) {
    const val = readPath(data,rule.from);
    if (!varName(rule.as) || !['string','number','boolean'].includes(typeof val) || !String(val).trim())
      return {ok:false,reason:'capture'};
    return {ok:true,capture:{[rule.as]:String(val)}};
  }
  return {ok:true};
}
export function snackSample(ko) {
  const titles = ko ? ['두유 등록','목록 조회','한 건 조회','가격 수정','가격 확인','두유 삭제','삭제 확인']
    : ['Create','List','Read','Update','Check price','Delete','Confirm removal'];
  const operations = ['POST','GET','GET','PUT','GET','DELETE','GET'];
  return safeGroup({format:FORMAT,name:ko?'간식 API 실습':'Snack API tutorial',
    requests:operations.map((method,i) => ({
      name:titles[i],method,fullPath:'/api/snack'+(i>1?'/:id':''),
      draft:{body:i===0?JSON.stringify({name:'두유',price:1500,memo:'오후 간식'},null,2)
        :i===3?JSON.stringify({price:1700},null,2):'',
        pathParams:i>1?{id:'{{snackId}}'}:{}},
      rule:{status:[201,200,200,200,200,200,404][i],...[
        {from:'data.insertId',as:'snackId',path:'data.rowsAffected',expected:'1'},
        {path:'data'},{path:'data.price',expected:'1500'},{path:'data.rowsAffected',expected:'1'},
        {path:'data.price',expected:'1700',checks:[{path:'data.name',expected:'두유'},{path:'data.memo',expected:'오후 간식'}]},
        {path:'data.rowsAffected',expected:'1'},{path:'code',expected:'404'}
      ][i]}
    }))});
}
