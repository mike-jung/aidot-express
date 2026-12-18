import {METHODS, evaluateResult, isTestPath, safeEntry, newKey} from './apiCollections.js';
import {prepareRequest} from './apiRequestDraft.js';
import {parameterHints, requestFieldIssues, responseFields} from './apiParameterHints.js';

const bodyMethod = method => ['POST','PUT','PATCH'].includes(method);
const adminPath = path => /^\/api\/admin(?:\/|$)/i.test(path);
const routeKey = route => route.method+' '+route.fullPath.replace(/\/$/,'');
const slots = path => Array.from(path.matchAll(/:([A-Za-z_]\w*)/g), m=>m[1]);

export function catalogRoutes(controllers) {
  const seen=new Set(), catalog=[];
  for(const c of controllers) {
    if(c.isAdmin) continue;
    const routes=[];
    for(const r of c.routes||[]) {
      if(r.sse || !METHODS.includes(r.method) || !isTestPath(r.fullPath) || adminPath(r.fullPath)) continue;
      const key=routeKey(r);
      if(seen.has(key)) continue;
      seen.add(key);
      routes.push({...r, controllerName:c.controllerName});
    }
    if(routes.length) catalog.push({controllerName:c.controllerName,routes});
  }
  return catalog;
}

export function hasSnackExample(catalog) {
  return catalog.some(c=>{
    if(c.controllerName!=='SnackController')return false;
    const keys=new Set(c.routes.map(routeKey));
    return ['POST /api/snack','GET /api/snack','GET /api/snack/:id','PUT /api/snack/:id','DELETE /api/snack/:id'].every(k=>keys.has(k));
  });
}

// Deliberately allow repeating an API, for example to read before and after a change.
// Leave values empty for the user. SQL examples and generated IDs are not valid defaults.
export function appendEntries(previous, routes) {
  const names=new Set(previous.map(e=>e.name));
  return previous.concat(routes.map(r=>{
    const base=((r.controllerName||'').replace(/Controller$/,'')+' · '+(r.handler||routeKey(r))).slice(0,72).trim();
    let name=base,index=1;
    while(names.has(name)) name=base+' ('+(++index)+')';
    names.add(name);
    return safeEntry({...r,name,draft:{bodyMode:'fields'}});
  }));
}

// Display saved templates only. Never render a resolved variable, header or response.
export function entrySummary({method,draft,fullPath}) {
  const pairs=slots(fullPath).map(k=>k+'='+(draft.pathParams[k]||'…'));
  for(const p of draft.queryParams) if(p.enabled && p.key) pairs.push(p.key+'='+p.value);
  if(bodyMethod(method) && draft.body.trim() && !/^\s*\{\s*\}\s*$/.test(draft.body)) {
    pairs.push(draft.body.trim().replace(/[\r\n]+[ \t]*/g,' '));
  }
  const text=pairs.join(' · ');
  return text.length>180 ? text.slice(0,179)+'…' : text;
}

// Resolve concrete paths saved from the history as well as /:id templates.
// Never guess when more than one controller could match.
function matchRoute(entry, routes) {
  const exact=routes.find(r=>routeKey(r)===routeKey(entry));
  if(exact)return exact;
  const parts=entry.fullPath.replace(/\/$/,'').split('/');
  const possible=routes.filter(r=>{
    if(r.method!==entry.method)return false;
    const pattern=r.fullPath.replace(/\/$/,'').split('/');
    return pattern.length===parts.length && pattern.every((s,i)=>s===parts[i] || /^:[A-Za-z_]\w*$/.test(s));
  });
  return possible.length===1?possible[0]:entry;
}

// One schema fetch per method + route, bounded concurrency. No request values
// are included in the metadata query. Refresh on each run, including imported files.
export async function loadContracts(entries,catalog,fetchParams) {
  const routes=catalog.flatMap(c=>c.routes);
  const matched=entries.map(e=>matchRoute(e,routes));
  const queue=[...new Map(matched.map(r=>[routeKey(r),r])).values()];
  const cache=new Map();
  async function worker(){
    while(queue.length){
      const r=queue.shift();
      const {method,fullPath}=r;
      try{
        const items=adminPath(fullPath)?[]:await fetchParams({method,fullPath});
        if(!Array.isArray(items))throw Error('contract');
        cache.set(routeKey(r),{hints:parameterHints(items,slots(fullPath),bodyMethod(method))});
      }catch{cache.set(routeKey(r),{unavailable:true,hints:[]})}
    }
  }
  await Promise.all(Array.from({length:Math.min(4,queue.length)},worker));
  return matched.map(r=>({...cache.get(routeKey(r)),path:r.fullPath}));
}

export function initialVariables(entries,variables) {
  const local={...variables};
  for(const item of entries)if(item.rule.as)delete local[item.rule.as];
  return local;
}

export function checkEntry(entry,contract,vars,marker) {
  const {hints,path,unavailable}=contract;
  if(unavailable)return [{reason:'unavailable'}];
  const {draft,method,fullPath,rule}=entry;
  const requestDraft=bodyMethod(method)?draft:{...draft,body:''};
  let request;
  try{request=prepareRequest(entry,requestDraft,vars)}
  catch(e){return [{reason:e.key||'invalidRequest',name:e.field}]}
  // Only explicit negative tests may send invalid fields. Missing paths, broken
  // JSON and undefined variables above are never valid, even in a negative test.
  if(['400','422'].includes(rule.status))return [];
  if(path!==fullPath) {
    const segments=request.url.split('?')[0].split('/');
    path.split('/').forEach((p,i)=>{if(p.startsWith(':'))request.pathParams[p.slice(1)]=decodeURIComponent(segments[i])});
  }
  const pending=marker ? value=>typeof value==='string' && value.includes(marker) : null;
  return requestFieldIssues(hints,request,pending);
}

export function reviewEntries(entries,contracts,variables) {
  const local=initialVariables(entries,variables);
  const marker='__future_'+newKey();
  return entries.map((entry,i)=>{
    if(entry.rule.as)delete local[entry.rule.as];
    const issues=checkEntry(entry,contracts[i],local,marker);
    if(entry.rule.as)local[entry.rule.as]=marker;
    const hints=contracts[i].hints;
    return {entry,issues,partial:hints.filter(h=>h.partial).map(h=>h.name),
      negative:['400','422'].includes(entry.rule.status),
      unknown:hints.some(h=>h.unknown) || (!hints.length && (bodyMethod(entry.method)||!!entrySummary(entry)))};
  });
}

export function checkResponse(entry,call) {
  const result=evaluateResult(entry.rule,call);
  if(!result.ok){
    const fields=responseFields(call?.status,call?.responseBody||'');
    return fields.length?{...result,fields}:result;
  }
  const {rule,method}=entry;
  if(['POST','PUT','PATCH','DELETE'].includes(method) && call.status>=200 && call.status<300) {
    let payload;
    try{payload=JSON.parse(call.responseBody)}catch{/* Non-JSON response */}
    const zero=['data.rowsAffected','rowsAffected'].filter(key=>{
      const n=key.includes('.')?payload?.data?.rowsAffected:payload?.rowsAffected;
      return n===0||n==='0';
    });
    if(zero.length && ![rule,...(rule.checks||[])].some(c=>zero.includes(c.path)&&c.expected==='0'))
      return {ok:false,reason:'noChange'};
  }
  return {...result,httpOnly:!(rule.path||rule.from||rule.checks?.length)};
}
