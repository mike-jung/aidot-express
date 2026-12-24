import { consoleApiFetch, sameOriginApiUrl } from './apiUrl.js';

const imageTypes = /^(?:image\/(?:png|jpeg|webp))$/i;
const safeId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.[a-z0-9]{1,12}$/;
const shareId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const noteBase = '/api/note-files';
const pathPattern = /^\/api\/(?!(?:admin|auth|internal|system)(?:\/|$))[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/i;
const businessBase = /^\/api\/([A-Za-z][A-Za-z0-9_-]{0,47})\/files$/;
const reserved = /^(?:admin|aidot|auth|oauth|internal|system|config|health|metrics|workspace|api|mci|eai|uploads?|events|users?|security|secure|session|backup|license|lab|sse|ai_studio|constructor|prototype)(?:[-_]|$)/i;

export function isManagedFileBase(value) {
  const slug = typeof value === 'string' && businessBase.exec(value)?.[1];
  return !!slug && !reserved.test(slug) && !/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(slug);
}

// Match complete routes from a single controller. An old image-only
// controller has no /access route and must never receive a public upload.
function policyTarget(target) {
  if (!target?.access || target.shared || target.outdated || !target.list ||
      target.upload !== target.base + '/multipart') return false;
  if (target.note) return target.base === noteBase && target.download === noteBase + '/download/:fileName';
  return !!target.managed && isManagedFileBase(target.base) && target.download === target.base + '/:fileName';
}
export const IMAGE_LIMIT = 5 * 1024 * 1024;
export const FILE_LIMIT = 20 * 1024 * 1024;

export function transferRoutes(controllers) {
  const found = new Map();
  for (const c of controllers || []) {
    if (c.isAdmin || !Array.isArray(c.routes)) continue;
    const get = c.routes.filter(r => r.method === 'GET' && typeof r.fullPath === 'string').map(r => r.fullPath.replace(/\/$/, ''));
    for (const r of c.routes) {
      if (r.method !== 'POST' || typeof r.fullPath !== 'string' || !r.fullPath.endsWith('/multipart')) continue;
      const base = r.fullPath.slice(0,-10);
      if (!pathPattern.test(base)) continue;
      const note = base === noteBase, shared = base === '/api/uploads';
      if (base.endsWith('/files') && !isManagedFileBase(base)) continue;
      const privatePath = note ? base + '/download/' : base + '/';
      const download = get.find(p => p === privatePath + ':fileName');
      const list = get.includes(base);
      const policy = list && !!download && get.includes(base+'/access');
      const managed = policy && isManagedFileBase(base);
      const access = policy && (note || managed);
      const links = access && get.includes(base+'/public/:shareId/:fileName') &&
        ['publish','unpublish'].every(action => c.routes.some(r =>
          r.method==='POST' && r.fullPath===base+'/'+action+'/:fileName'));
      found.set(base, {
        name: c.controllerName, base, note, shared, privatePath, access, links, managed,
        list, upload: r.fullPath, download,
        imageOnly: !managed && base.endsWith('/files'),
        outdated: note && !download,
      });
    }
  }
  return [...found.values()].sort((a,b) => Number(b.note)-Number(a.note) || Number(a.shared)-Number(b.shared) || a.base.localeCompare(b.base));
}

export function fileIssue(file, image) {
  if (!file || !file.size) return 'empty';
  if (file.size > (image ? IMAGE_LIMIT : FILE_LIMIT)) return 'limit';
  return image && !imageTypes.test(file.type) ? 'type' : '';
}

// The server cannot redirect an administrator token via a filename, a list URL
// or a redirect. Public assets are read anonymously, never with the API token.
export function validFile(row, target) {
  if (!row || typeof row.fileName !== 'string' || !Number.isSafeInteger(row.size) ||
      row.size < 1 || row.fileName.length > 220 || !pathPattern.test(target?.base)) return false;
  const name = row.fileName;
  if (target.shared && target.base === '/api/uploads') {
    if (/^\./.test(name) || /[^a-zA-Z0-9_\-. 가-힣]/.test(name)) return false;
    return row.url === '/uploads/'+encodeURIComponent(name) ||
      (safeId.test(name) && row.url === '/uploads/images/'+name);
  }
  if (!target.download || !safeId.test(name)) return false;
  return row.url === target.base + (target.note ? '/download/' : '/') + name;
}

function fail(code, status=0) {
  throw Object.assign(new Error(code),{code,status});
}

function validPolicy(value) {
  const scopes=['admin','owner','members'];
  return scopes.includes(value?.scope) && scopes.includes(value.access) &&
    ['off','admin','owner'].includes(value.publicLinks) && typeof value.canPublish==='boolean';
}

// Public download links are capabilities. Never use a server-supplied URL as a
// request target, put it in a JSON receipt or copy a different file's link.
function validPublicUrl(target,path,fileName) {
  if(typeof path!=='string' || !safeId.test(fileName)) return false;
  const prefix=target.base+'/public/';
  const id=path.slice(prefix.length).split('/')[0];
  return shareId.test(id) && path===prefix+id+'/'+fileName;
}

export function canShare(target,policy,row) {
  if(!target?.links || !policyTarget(target) || !validPolicy(policy) ||
     !policy.canPublish || policy.publicLinks==='off') return false;
  return !row || (validFile(row,target) && row.canPublish===true);
}

export function shareAddress(target,policy,row,origin) {
  if(!row || !canShare(target,policy,row)) fail('denied');
  if(!validPublicUrl(target,row.publicUrl,row.fileName)) fail('path');
  return sameOriginApiUrl(row.publicUrl,origin);
}
async function readLimited(response, limit) {
  if (!response.body || Number(response.headers.get('content-length')) > limit) fail('size',response.status);
  const reader = response.body.getReader(), chunks = [];
  let size = 0;
  for (;;) {
    const {value,done} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); fail('size',response.status); }
    chunks.push(value);
  }
  return new Blob(chunks);
}

export function previewMime(bytes) {
  const prefix = (...v) => v.every((x,i) => x === bytes[i]);
  if (prefix(137,80,78,71,13,10,26,10)) return 'image/png';
  if (prefix(255,216,255)) return 'image/jpeg';
  if (prefix(82,73,70,70) && [87,69,66,80].every((x,i) => x === bytes[i+8])) return 'image/webp';
  return '';
}

export function uploadPath(target,image,visibility='private') {
  const query=new URLSearchParams();
  if(image)query.set('profile','image');
  else if(target.managed)query.set('profile','file');
  if(visibility==='public')query.set('visibility','public');
  return target.upload+(query.size?'?'+query.toString():'');
}

export function listPath(target,image) {
  if(target.managed) return target.base+(image?'?profile=image':'?profile=file');
  return target.base+'/'+(image?'?profile=image':'');
}

export function matchesFileRoute(target,route) {
  const path=route.fullPath.replace(/\/$/, '');
  if (route.method==='POST' && path===target.upload || route.method==='GET' && path===target.download) return true;
  if (!policyTarget(target)) return false;
  const suffixes=route.method==='GET'?['','/access','/public/:shareId/:fileName']:
    route.method==='POST'?['/publish/:fileName','/unpublish/:fileName']:[];
  return suffixes.some(s=>path===target.base+s);
}

export async function testFileRequest({target,action,token,image,file,row,signal,policy,visibility='private'},send=consoleApiFetch) {
  if (!token) fail('auth');
  if (!target || target.outdated || !pathPattern.test(target.base) || target.upload !== target.base+'/multipart') fail('route');
  if (target.imageOnly && !image) fail('type');
  const upload=action==='upload', listing=action==='list';
  if(visibility!=='private' && (visibility!=='public' || !upload || !canShare(target,policy))) fail('denied');
  const binary=action==='preview' || action==='download';
  const access=action==='access', sharing=action==='publish'||action==='unpublish';
  if (!upload && !listing && !binary && !access && !sharing) fail('route');
  if((target.managed || access || sharing) && !policyTarget(target)) fail('route');
  if(sharing) {
    if(!row || !canShare(target,policy,row)) fail('denied');
    if(action==='publish' ? row.publicUrl!==null : !validPublicUrl(target,row.publicUrl,row.fileName)) fail('path');
  }
  if (listing && !target.list) fail('route');
  if (binary && !validFile(row,target)) fail('path');
  const method=upload||sharing?'POST':'GET';
  const path=access ? target.base+'/access' : sharing ? target.base+'/'+action+'/'+row.fileName :
    binary ? row.url : upload ? uploadPath(target,image,visibility) : listPath(target,image);
  const headers=new Headers();
  if (!binary || !target.shared) headers.set('Authorization','Bearer '+token);
  const options={method,headers,signal,redirect:'error',credentials:'omit',cache:'no-store'};
  if (upload) {
    const issue=fileIssue(file,image);
    if (issue) fail(issue);
    const form=new FormData();
    form.append('file',file,file.name);
    // Serialize once using the browser's own multipart boundary. Console
    // transports accept bytes, including when BXP is required for this route.
    const data=new Response(form);
    headers.set('Content-Type',data.headers.get('content-type'));
    options.body=await data.arrayBuffer();
  }
  signal?.throwIfAborted();
  if (upload && target.managed) {
    // Recheck the submitted controller before sending a file. A policy
    // change, stale catalog or superseded route may require fresh consent.
    const fresh=await testFileRequest({target,action:'access',token,signal},send);
    if(visibility==='public' && !canShare(target,fresh.policy))fail('denied');
    if(policy && ['scope','access','publicLinks'].some(key=>fresh.policy[key]!==policy[key]))fail('outdated');
  } else if (upload && target.note) {
    // A stale catalog can survive a server downgrade. Verify the storage
    // policy before sending bytes, with no fallback to a public upload.
    const check=await send(target.base+'/?profile=image',{method:'GET',headers:{Authorization:'Bearer '+token},credentials:'omit',redirect:'error',cache:'no-store',signal});
    await check.body?.cancel();
    if (!check.ok || check.headers.get('X-Aidot-File-Access')!=='private') {
      fail(check.status===401?'auth':check.status===403?'denied':'outdated',check.status);
    }
  }
  const start=performance.now();
  const response=await send(path,options);
  const status=response.status;
  if (!response.ok) {
    await response.body?.cancel();
    fail(({401:'auth',403:'denied',404:'missing',413:'limit',415:'type'})[status]||'request',status);
  }
  if ((target.note || target.managed) && response.headers.get('X-Aidot-File-Access')!=='private') {
    await response.body?.cancel();
    fail('outdated',status);
  }
  const blob=await readLimited(response,binary ? FILE_LIMIT : 2*1024*1024);
  const result={method,path,status,ms:Math.round(performance.now()-start)};
  if (binary) {
    if (blob.size !== row.size) fail('mismatch',status);
    const bytes=new Uint8Array(await blob.arrayBuffer());
    if (file) {
      const original=new Uint8Array(await file.arrayBuffer());
      if (original.length!==bytes.length || bytes.some((v,i)=>v!==original[i])) fail('mismatch',status);
      result.match=true;
    }
    const mime=previewMime(bytes);
    if (action==='preview' && !mime) fail('noPreview',status);
    result.blob=blob.slice(0,blob.size,action==='preview'?mime:'application/octet-stream');
  } else {
    let json;
    try {json=JSON.parse(await blob.text());} catch {fail('response',status);}
    const data=json?.data;
    if (access) {
      if (!validPolicy(data)) fail('response',status);
      const {access,scope,publicLinks,canPublish}=data;
      result.policy={access,scope,publicLinks,canPublish};
    } else if (sharing) {
      if(data?.fileName!==row.fileName || (action==='publish'
        ? !validPublicUrl(target,data.publicUrl,row.fileName) : data.publicUrl!==null)) fail('path',status);
      result.publicUrl=data.publicUrl;
    } else if (listing) {
      if (!Array.isArray(data)) fail('response',status);
      result.rows=data.filter(r => !image || !target.shared || String(r?.url).startsWith('/uploads/images/'));
      if (result.rows.some(r=>!validFile(r,target))) fail('path',status);
      if(target.note || target.managed) result.rows=result.rows.map(r=>{
        if(r.publicUrl!=null && !validPublicUrl(target,r.publicUrl,r.fileName)) fail('path',status);
        if(r.publicUrl && !canShare(target,policy,r)) {
          const {publicUrl,...rest}=r;
          return rest;
        }
        return r;
      });
    } else {
      if (target.download || target.shared) {
        if (!validFile(data,target)) fail('path',status);
        if (data.size!==file.size) fail('mismatch',status);
        if((target.note || target.managed) && (visibility==='public'
          ? !validPublicUrl(target,data.publicUrl,data.fileName) || ('canPublish' in data && data.canPublish!==true)
          : data.publicUrl!=null)) fail('path',status);
        // A public upload response may omit the list-only per-row flag.
        result.saved=visibility==='public'?{...data,canPublish:true}:data;
      }
    }
    if(!access && !sharing) result.json=JSON.stringify(json,(key,value)=>
      (key==='publicUrl' && value!=null || typeof value==='string' && value.includes(target.base+'/public/')) ? '[…]' : value,2);
  }
  return result;
}

