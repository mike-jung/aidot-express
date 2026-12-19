/** Background jobs are execution roots, like HTTP requests, but never fake HTTP calls.
 * Registration is server-side code only. This module never accepts shell commands or
 * polls the business/Oracle database to determine status.
 */
import {randomUUID} from 'node:crypto';
import {AsyncLocalStorage} from 'node:async_hooks';
import {createContext,runWith,addStep} from './requestContext.js';
import traceStore from './traceStore.js';
import db from '../database/db.js';
import logger from '../util/logger.js';
import { isActive } from './ha/index.js';
const definitions=new Map(),active=new Map(),history=[],jobScope=new AsyncLocalStorage();
const MAX_HISTORY=1000,MAX_PENDING=200;
let persistence=false,pending=[],writing=null,dropped=0,storageError=null,writes=0;
const code=value=>String(value||'JOB_FAILED').replace(/[^A-Z0-9_]/g,'_').slice(0,64);
const stamp=()=>new Date().toISOString();
const number=value=>Number.isFinite(Number(value))?Number(value):null;
function safeSnapshot(raw={}){
 const result={};
 for(const k of ['state','kind','lastErrorCode'])if(raw[k]!=null)result[k]=String(raw[k]).slice(0,80);
 for(const k of ['running','polling','available'])if(raw[k]!=null)result[k]=!!raw[k];
 for(const k of ['intervalMs','minIntervalMs','nextAllowedAt','polls','fetched','stored','rejected','lastCompletedAt'])if(raw[k]!=null)result[k]=number(raw[k]);
 const snapshots=raw.snapshot?.sites||[raw.snapshot];
 result.views=snapshots.filter(Boolean).flatMap(s=>(s.views||[]).map(v=>({site:String(s.site||'').slice(0,80),table:String(v.table||'').slice(0,80),state:v.state,paused:!!v.paused,errorCode:v.errorCode||null,nextFrom:v.nextFrom||null,until:v.until||null,elapsedMs:number(v.elapsedMs),rows:number(v.rows)}))).slice(0,100);
 return result;
}
export function registerJob(definition){
 const {id,kind='scheduled'}=definition;
 if(!/^[a-zA-Z0-9_.-]{1,100}$/.test(id||''))throw Error('Job id must be a stable name');
 if(!['scheduled','worker','process'].includes(kind))throw Error('Invalid background job kind');
 if(!definitions.has(id)&&definitions.size>=100)throw Error('Too many background job definitions');
 const previous=definitions.get(id)||{runs:0,failures:0,skips:0,last:null};
 definitions.set(id,{...previous,...definition,id,kind});
}
export function setJobStatusProvider(id,statusProvider){
 const definition=definitions.get(id);if(!definition)throw Error('Job is not registered');
 definition.statusProvider=statusProvider;
}
function snapshotOf(definition){try{return safeSnapshot(definition.statusProvider?.());}catch{return {state:'status_unavailable'};}}
export function listJobs(){
 return [...definitions.values()].map(d=>({id:d.id,kind:d.kind,target:d.target||null,description:d.description||'',runs:d.runs,failures:d.failures,skips:d.skips,
  current:active.has(d.id)?{...active.get(d.id),elapsedMs:Date.now()-Date.parse(active.get(d.id).startedAt)}:null,last:d.last,status:snapshotOf(d)}));
}
function enqueue(record){
 if(!persistence || !isActive())return;
 if(pending.length>=MAX_PENDING){dropped++;return;}
 pending.push(JSON.parse(JSON.stringify(record)));void flushJobs();
}
export async function flushJobs(){
 if(writing)return writing;if(!persistence||!pending.length)return;
 writing=(async()=>{
 try{
  while(pending.length && isActive()){
   const r=pending.shift();
   const sqlite=db.currentAdapter()==='sqlite';
   const tail=sqlite?'ON CONFLICT(run_id) DO UPDATE SET status=excluded.status,data=excluded.data':'ON DUPLICATE KEY UPDATE status=VALUES(status),data=VALUES(data)';
   try{await db.execute(`INSERT INTO aidot_job_runs(run_id,job_id,started_at,status,data) VALUES(:run,:job,:at,:status,:data) ${tail}`,{run:r.runId,job:r.jobId,at:r.startedAt,status:r.status,data:JSON.stringify(r)});storageError=null;}
   catch{storageError='JOB_HISTORY_WRITE_FAILED';dropped++;}
  }
   if(isActive() && ++writes%20===0){
   try{
    await db.execute('DELETE FROM aidot_job_runs WHERE started_at < :cutoff',{cutoff:new Date(Date.now()-3*86400000).toISOString()});
    await db.execute('DELETE FROM aidot_job_runs WHERE run_id IN (SELECT run_id FROM (SELECT run_id FROM aidot_job_runs ORDER BY started_at DESC LIMIT 1000 OFFSET 1000) AS expired)',{});
   }catch{storageError='JOB_RETENTION_FAILED';}
  }
 }finally{writing=null;}
 })();return writing;
}
export async function initializeJobs(){
 if(db.isDbUnavailable())return;
 try{
  if(!isActive()){
   await db.execute('SELECT run_id FROM aidot_job_runs LIMIT 0',{});
   persistence=true;
   return;
  }
  // Reusing a provisioned MariaDB schema should only require normal DML.
  const provisioned=db.currentAdapter()==='mariadb' &&
    (await db.execute("SELECT 1 AS present FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='aidot_job_runs' AND table_type='BASE TABLE'",{})).rows?.length;
  if(!provisioned)await db.execute('CREATE TABLE IF NOT EXISTS aidot_job_runs (run_id VARCHAR(64) PRIMARY KEY,job_id VARCHAR(100) NOT NULL,started_at VARCHAR(32) NOT NULL,status VARCHAR(32) NOT NULL,data TEXT NOT NULL)',{});
  const old=await db.execute("SELECT run_id,data FROM aidot_job_runs WHERE status='RUNNING'",{});
  for(const row of old.rows||[]){try{const r=JSON.parse(row.data);r.status='INTERRUPTED';r.finishedAt=null;r.errorCode='PROCESS_RESTARTED';await db.execute('UPDATE aidot_job_runs SET status=:status,data=:data WHERE run_id=:id',{status:r.status,data:JSON.stringify(r),id:row.run_id});}catch{}}
  await db.execute('DELETE FROM aidot_job_runs WHERE started_at < :cutoff',{cutoff:new Date(Date.now()-3*86400000).toISOString()});
  persistence=true;
 }catch{storageError='JOB_HISTORY_UNAVAILABLE';}
}
export async function jobHistory(id,limit=100){
 const count=Math.max(1,Math.min(200,Number(limit)||100));
 if(persistence){try{const result=await db.execute('SELECT data FROM aidot_job_runs WHERE (:job IS NULL OR job_id=:job) ORDER BY started_at DESC LIMIT :count',{job:id||null,count});return {source:'db',items:(result.rows||[]).flatMap(r=>{try{return [JSON.parse(r.data)];}catch{return [];}})};}catch{storageError='JOB_HISTORY_READ_FAILED';}}
 return {source:'memory',items:history.filter(r=>!id||r.jobId===id).slice(-count).reverse()};
}
export function jobsHealth(){return {persistence,pending:pending.length,dropped,storageError,registered:definitions.size,running:active.size};}
export function jobProgress(values={}){
 const current=jobScope.getStore();if(!current)return;
 current.lastHeartbeatAt=stamp();
 if(Number.isInteger(values.pid)&&values.pid>0)current.pid=values.pid;
 if(Number.isInteger(values.exitCode))current.exitCode=values.exitCode;
 if(values.stage)current.stage=String(values.stage).replace(/[^a-zA-Z0-9_.-]/g,'_').slice(0,80);
}
export async function runJob(id,work,{trigger='scheduled'}={}){
 const definition=definitions.get(id);if(!definition)throw Error('Job is not registered: '+id);
 if(!isActive()){definition.skips++;return {ok:false,reason:'ha-standby'};}
 if(active.has(id)){definition.skips++;return {ok:false,reason:'busy'};}
 const before=snapshotOf(definition),ctx=createContext({method:'TASK',url:'/jobs/'+id});
 ctx.requestId=randomUUID();ctx.route='/jobs/'+id;
 const record={jobId:id,runId:ctx.requestId,traceId:ctx.traceId,kind:definition.kind,target:definition.target,trigger:['scheduled','manual','startup'].includes(trigger)?trigger:'scheduled',startedAt:stamp(),finishedAt:null,status:'RUNNING',lastHeartbeatAt:stamp()};
 active.set(id,record);definition.runs++;enqueue(record);
 logger.info(`[job] ${id} run=${record.runId} state=RUNNING trigger=${record.trigger}`);
 return jobScope.run(record,()=>runWith(ctx,async()=>{
  const started=performance.now();
  try{
   addStep('service',definition.target||id,{ok:true});
   const result=await work();
   const after=snapshotOf(definition);
   record.fetched=Math.max(0,(after.fetched||0)-(before.fetched||0));record.stored=Math.max(0,(after.stored||0)-(before.stored||0));record.rejected=Math.max(0,(after.rejected||0)-(before.rejected||0));
   record.status=result?.ok===false?(['aborted','stopping'].includes(result.reason)?'CANCELLED':'FAILED'):(typeof after.fetched==='number'&&record.fetched===0&&definition.kind==='scheduled'?'EMPTY':'SUCCESS');
   if(record.status==='FAILED')record.errorCode=code(after.lastErrorCode||result.reason);
   return result;
  }catch(error){record.status=error?.name==='AbortError'||error?.code==='POLL_ABORTED'?'CANCELLED':'FAILED';record.errorCode=code(error?.code);throw error;}
  finally{
   record.finishedAt=stamp();record.durationMs=performance.now()-started;
   if(record.status==='FAILED')definition.failures++;
   addStep('service',(definition.target||id)+' complete',{ms:record.durationMs,ok:!['FAILED','CANCELLED'].includes(record.status),rows:record.fetched});
   ctx.steps=ctx.steps.map(({kind,name,at,ms,ok,rows})=>({kind,name,at,ms,ok,rows}));
   const trace=traceStore.finish(ctx,{status:record.status==='FAILED'?500:record.status==='CANCELLED'?499:200});
   if(persistence)void traceStore.persist(trace).catch(()=>{});
   active.delete(id);definition.last={...record};history.push({...record});if(history.length>MAX_HISTORY)history.shift();enqueue(record);
   logger.info(`[job] ${id} run=${record.runId} state=${record.status} ms=${Math.round(record.durationMs)} rows=${record.fetched||0} code=${record.errorCode||'-'}`);
  }
 }));
}
/** Observe an already-created child owned by the caller. No arbitrary command execution API. */
export function observeChildProcess(child){
 jobProgress({pid:child.pid,stage:'process'});
 return new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(exitCode,signal)=>{jobProgress({exitCode});if(exitCode===0)resolve({ok:true,exitCode});else reject(Object.assign(Error('Child process exited unsuccessfully'),{code:signal?'PROCESS_SIGNAL':'PROCESS_EXIT'}));});});
}
export default {registerJob,setJobStatusProvider,listJobs,runJob,jobHistory,jobProgress,jobsHealth,initializeJobs,flushJobs,observeChildProcess};
