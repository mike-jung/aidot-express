// Optional local journal for the four administrative account mutations. A
// request without a matching result needs reconciliation, not an automatic retry.
import {randomUUID} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import config from '../../../src/config/index.js';
import {projectRoot} from '../../../src/core/appPaths.js';

const actions = new Set(['create','update','delete','unlock']);
const roles = new Set(['admin','user','viewer','operator']);
const statuses = new Set(['active','disabled','locked','inactive','pending']);
const problem = (status,code,message) => Object.assign(new Error(message),{status,code});
const blocked = () => problem(503,'ACCESS_HISTORY_UNAVAILABLE','관리자 변경 이력을 기록할 수 없어 작업을 시작하지 않았습니다.');
const uncertain = () => problem(500,'ACCESS_HISTORY_INCOMPLETE','계정 변경 결과를 기록하거나 확인하지 못했습니다. 다시 요청하기 전에 계정 상태와 이력을 대조합니다.');
const idOf = value => {
  if (!['number','string','bigint'].includes(typeof value) || !/^[1-9]\d{0,15}$/.test(String(value))) return null;
  return Number.isSafeInteger(Number(value)) ? Number(value) : null;
};
const state = row => row ? {
  role:roles.has(row.role) ? row.role : 'unknown',
  status:statuses.has(row.status) ? row.status : 'unknown',
} : null;

function ticket(req) {
  const body = req.body?.approvalTicket;
  const header = req.headers?.['x-approval-ticket'];
  if (header === undefined && body === undefined) return null;
  const value = header === undefined ? body : header;
  if ((body !== undefined && body !== value) || typeof value !== 'string' || !/^[A-Z]{2,10}-[0-9]{1,12}$/.test(value))
    throw problem(400,'INVALID_APPROVAL_TICKET','승인 번호는 CHG-1234와 같은 형식으로 입력합니다.');
  return value;
}

async function checkPath(dir,allowMissing=false) {
  for (let current=dir;;current=path.dirname(current)) {
    const st=await fs.lstat(current).catch(error=>{
      if (allowMissing && error.code==='ENOENT') return null;
      throw error;
    });
    if (st && (!st.isDirectory() || st.isSymbolicLink())) throw blocked();
    if (path.dirname(current)===current) break;
  }
}

async function syncDirectory(dir) {
  if (process.platform==='win32') return; // Windows cannot fsync a directory handle via Node.
  const handle=await fs.open(dir,'r');
  try { await handle.sync(); } finally { await handle.close(); }
}

async function prepare(now) {
  const base=path.resolve(process.env.AIDOT_DATA_DIR || path.join(projectRoot,'data'));
  const root=path.join(base,'.admin-access-history');
  const month=path.join(root,now.slice(0,7));
  for (const folder of [config.paths?.publicDir || 'public','public','admin-client/dist','admin-client/dist-public']) {
    const rel=path.relative(path.join(projectRoot,folder),base);
    if (!path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep)) throw blocked();
  }
  await checkPath(month,true);
  await fs.mkdir(month,{recursive:true,mode:0o700});
  await checkPath(month);
  if (process.platform!=='win32') {
    for (const d of [root,month]) {
      const stat=await fs.lstat(d);
      if ((stat.mode & 0o077) || stat.uid!==process.getuid()) throw blocked();
    }
  }
  await syncDirectory(base);
  await syncDirectory(root);
  return month;
}

async function persist(dir,record) {
  await checkPath(dir);
  const file=path.join(dir,record.eventId+'.'+record.phase+'.json');
  // Never replace a prior record or follow a pre-existing link.
  const handle=await fs.open(file,'wx',0o600);
  try {
    await handle.writeFile(JSON.stringify(record)+'\n','utf8');
    await handle.sync();
  } finally { await handle.close(); }
  await syncDirectory(dir);
}

// Serialize operations against the same numeric ID in this process; this is
// not a database transaction or a distributed lock across servers.
const pending=new Map();
async function record(service,req,action,targetId,mutate) {
  const actorId=idOf(req?.user?.id ?? req?.user?.sub);
  if (!actorId) throw problem(401,'ADMIN_ID_REQUIRED','관리자 계정을 확인합니다.');
  let before=null, approvalTicket=null, failure;
  try {
    approvalTicket=ticket(req);
    if (action!=='create') {
      if (!targetId) throw problem(400,'INVALID_ACCOUNT_ID','계정 번호를 확인합니다.');
      before=state(await service.getById(targetId));
    }
  } catch (error) { failure=error; }

  const utc=new Date().toISOString();
  const event={eventId:randomUUID(),actorId,action,targetId,approvalTicket,before};
  let dir;
  try {
    dir=await prepare(utc);
    await persist(dir,{...event,utc,phase:'before',outcome:'pending'});
  } catch { throw blocked(); }

  let result, after=null, outcome='failed';
  if (!failure) {
    try {
      result=await mutate();
      outcome='applied_unverified';
      if (action==='create') targetId=idOf(result?.id);
      if (!targetId) throw uncertain();
      if (action!=='delete') {
        after=state(await service.getById(targetId));
        if (!after) throw uncertain();
      }
      outcome='success';
    } catch (error) { failure=outcome==='failed'?error:uncertain(); }
  }
  try {
    await persist(dir,{...event,targetId,after,phase:'result',outcome,utc:new Date().toISOString()});
  } catch { throw uncertain(); }
  if (failure) throw failure;
  return result;
}

export async function withAdminHistory(service,req,action,id,mutate) {
  const enabled=process.env.AUTH_ACCESS_HISTORY_ENABLED;
  if (!enabled || enabled==='false') return mutate();
  if (enabled!=='true' || !actions.has(action)) throw blocked();
  const targetId=idOf(id);
  if (action==='create' || !targetId) return record(service,req,action,targetId,mutate);
  const previous=pending.get(targetId) || Promise.resolve();
  const next=previous.catch(()=>{}).then(()=>record(service,req,action,targetId,mutate));
  pending.set(targetId,next);
  try { return await next; }
  finally { if (pending.get(targetId)===next) pending.delete(targetId); }
}
