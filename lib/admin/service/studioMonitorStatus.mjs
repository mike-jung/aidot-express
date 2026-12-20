import {randomBytes} from 'node:crypto';

// Only one request travels on the supervisor pipe at a time. There is no
// long-lived listener or cached result; concurrent readers share one sample.
let pending;
function sample(){
  if(process.env.AIDOT_SUPERVISED!=='1'||!process.connected||typeof process.send!=='function')return;
  if(pending)return pending;
  pending=new Promise(resolve=>{
    const id=randomBytes(16).toString('hex');
    const receive=msg=>{
      if(msg?.type==='aidot:dashboard-status'&&msg.id===id&&msg.pid===process.pid)finish(msg);
    };
    const lost=()=>finish(null);
    const timeout=setTimeout(lost,750);
    function finish(value){
      clearTimeout(timeout);
      process.off('message',receive);
      process.off('disconnect',lost);
      resolve(value);
    }
    process.on('message',receive);
    process.once('disconnect',lost);
    try{process.send({type:'aidot:dashboard-query',id},error=>{if(error)lost();});}
    catch{lost();}
  }).finally(()=>{pending=undefined;});
  return pending;
}

const count=n=>Number.isSafeInteger(n)&&n>=0?n:'—';
const port=n=>Number.isInteger(n)&&n>0&&n<=65535?n:'—';
const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=Date.now()+1000?new Date(n).toISOString():'—';
export function wantsEnglish(ctx){
  const text=ctx.text??'';
  return ctx.req?.body?.locale==='en'||(/[a-z]/i.test(text)&&!/[가-힣]/.test(text));
}

// The Studio registry checks the current administrator and the active edition.
// Runtime facts are not inferred from config files or historical metrics.
export async function dashboardStatus(ctx){
  ctx.signal?.throwIfAborted();
  const s=await sample();
  ctx.signal?.throwIfAborted();
  const uptime=process.uptime();
  const started=stamp(s?.startedAt);
  const elapsed=started==='—'?Math.floor(uptime):Math.max(0,Math.floor((Date.now()-s.startedAt)/1000));
  const en=wantsEnglish(ctx);
  const say=(ko,english)=>en?english:ko;
  const rows=[];
  const add=(ko,english,value)=>rows.push(en?{Item:english,Value:value}:{항목:ko,값:value});
  add('서버 상태','Server status',s?.stopping===true?say('종료 중','Stopping'):say('실행 중','Running'));
  add('서버 PID','Server PID',process.pid);
  add('시작 시각','Started (UTC)',started==='—'?stamp(Math.round(performance.timeOrigin)):started);
  add('가동 시간(초)','Uptime (seconds)',elapsed);
  add('서버 포트','Server port',port(s?.mainPort??ctx.req?.socket?.localPort));
  if(!s){
    const reason=process.env.AIDOT_SUPERVISED==='1'?
      say('감시 프로그램의 응답을 받지 못했습니다.','The supervisor did not respond.'):
      say('감시 프로그램 없이 직접 실행 중입니다.','The server is running without a supervisor.');
    return {message:reason+say(' 현재 프로세스에서 확인한 정보만 표시합니다. 재시작 횟수와 이전 종료 기록은 확인할 수 없습니다.',
      ' Only the current process is visible. Restart counts and the previous exit details are unavailable.'),rows};
  }

  const state=s.enabled===false?say('사용 안 함','Disabled'):s.halted===true?say('자동 복구 중단','Automatic recovery paused'):
    s.restarting===true?say('재시작 중','Restarting'):s.enabled===true?say('사용 중','Enabled'):say('확인 필요','Unknown');
  add('제어 포트','Control port',port(s.controlPort));
  add('수동 재시작(회)','Manual restarts',count(s.manual));
  add('자동 재시작(회)','Automatic restarts',count(s.automatic));
  add('생존 감시','Watchdog',state);
  add('연속 실패(회)','Consecutive failures',count(s.failures));
  add('연속 실패 기준(회)','Consecutive failure threshold',count(s.threshold));
  add('최근 검사','Last check (UTC)',stamp(s.lastCheckAt));
  add('최근 정상 응답','Last successful response (UTC)',stamp(s.lastOkAt));
  add('감시기 자동 재시작 누계(회)','Total watchdog restarts',count(s.total));
  add('최근 1시간 자동 재시작(회)','Automatic restarts in the last hour',count(s.hour));
  add('최근 24시간 자동 재시작(회)','Automatic restarts in the last 24 hours',count(s.day));
  add('직전 종료 시각','Last exit (UTC)',stamp(s.exitAt));
  if(stamp(s.exitAt)!=='—'){
    add('종료 요청 여부','Exit type',s.expected===true?say('요청한 종료','Requested'):s.expected===false?say('예상하지 못한 종료','Unexpected'):'—');
    add('종료 코드','Exit code',Number.isSafeInteger(s.exitCode)?s.exitCode:'—');
    add('종료 신호','Exit signal',['SIGINT','SIGTERM','SIGKILL','SIGABRT','SIGSEGV','SIGHUP'].includes(s.signal)?s.signal:'—');
  }
  return {message:say('현재 감시 프로그램에서 서버 상태를 확인했습니다. 생존 감시 상태는 '+state+'입니다. 시각은 UTC 기준입니다.',
    'The supervisor reported the server status. Watchdog status is '+state.toLowerCase()+'. All times are in UTC.'),rows};
}
