// Deliberately narrower than the interactive scenario editor. The only allowed
// operation is the built-in API tester's same-listener managed CRUD list request.
import {isDeepStrictEqual} from 'node:util';
import {conflict,digest,fail} from './studioCrudSchema.mjs';
import {inspectApiTest,runApiTest} from './studioApiTest.mjs';
import {studioTools} from './studioAccess.mjs';

const maxSteps=6;
const usage='AI 작업실에서 만든 시나리오 번호 하나를 지정합니다. 예를 들어 “시나리오 sc_1234567890을 실행해 줘”라고 입력합니다.';
const unsupported='입력값 없이 AI 작업실에서 만든 목록 조회 GET만 실행합니다. 나머지는 시나리오 테스트 화면에서 확인합니다.';

export function executionId(text) {
  if(typeof text!=='string'||text.length>150||/[\r\n]/.test(text))return;
  const command=text.trim().replace(/[.!。]$/,'').replace(/[.,\s]+(?:계획만(?:\s*보여\s*줘)?|plan only)$/i,'');
  const match=command.match(/^(?:(?:저장한|저장된)\s*)?시나리오\s*(sc_[a-f0-9]{10})(?:을|를)?\s*(?:실행|시험|테스트)(?:해(?:\s*(?:줘|주세요|주십시오))|하기|합니다)?$/)
    ||command.match(/^(?:please\s+)?(?:run|execute|test)\s+(?:the\s+)?(?:saved\s+)?scenario\s+(sc_[a-f0-9]{10})$/i);
  if(match&&/^sc_[a-f0-9]{10}$/.test(match[1]))return match[1];
}

function validatedPaths(doc,valid,step) {
  if(!doc)fail('해당 시나리오가 없습니다.',404);
  if(!doc.steps.length||doc.steps.length>maxSteps)fail(`한 번에 1~${maxSteps}단계만 실행합니다.`);
  if(!isDeepStrictEqual(doc,{id:doc.id,name:doc.name,description:'',inputVars:{},defaultHeaders:{},steps:doc.steps,updatedAt:doc.updatedAt})||
     typeof doc.name!=='string'||!Number.isSafeInteger(doc.updatedAt))fail(unsupported);
  const paths=doc.steps.map((s,i)=>{
    const path=s?.fullPath;
    if(typeof path!=='string'||!/^\/api\/[a-z][a-z0-9_]{0,47}$/.test(path)||!valid.get(path)||
       !isDeepStrictEqual(s,step(path,i+1)))fail(unsupported);
    return path;
  });
  // Appending stages preserves the original id. This format check is not an
  // authorization decision: every single endpoint must pass managedTarget too.
  if(!paths.some((_,i)=>doc.id==='sc_'+digest(['scenario',doc.name,paths.slice(0,i+1)]).slice(0,10)))fail(unsupported);
  return paths;
}

async function target(path,ctx) {
  const {managedTarget}=await import('./studioSupervisor.mjs');
  try {
    const current=await managedTarget(path.slice(5),ctx);
    if(current.basePath!==path||!current.actions.includes('list'))fail(unsupported);
    const spec={...current,method:'GET',path,eai:false};
    const inspected=inspectApiTest(spec,ctx);
    return {spec,inspected,proof:digest([current,inspected.fingerprint])};
  }catch(err){
    ctx.signal.throwIfAborted();
    if(err.status===403)fail('API 시험 권한을 확인합니다.',403);
    conflict('등록한 업무 API와 작업실의 목록 조회 기록을 다시 확인합니다.');
  }
}

export function scenarioExecution({guard,catalog,snapshot,step}) {
  function check(ctx) {
    guard(ctx,'get');
    if(!studioTools(ctx.req).includes('api_test'))fail('API 시험 권한을 확인합니다.',403);
  }
  async function plan(ctx) {
    check(ctx);
    const id=executionId(ctx.text);
    if(!id)fail(usage);
    const valid=await catalog(ctx);
    const {scenario,fingerprint:file}=snapshot(id);
    const paths=validatedPaths(scenario,valid,step);
    const proofs=[];
    for(const path of paths) {
      check(ctx);
      const {proof}=await target(path,ctx);
      proofs.push(proof);
    }
    check(ctx);
    if(snapshot(id).fingerprint!==file)conflict('시나리오 파일이 변경되었습니다.');
    const spec={id,paths,file,proofs};
    return {spec,fingerprint:digest(spec),rows:paths.map((path,i)=>({scenario:id,step:i+1,method:'GET',path})),
      message:'경로와 순서를 검토한 후 “진행해”를 입력합니다. 현재 서버에서 각 목록을 한 번씩 조회하며 오류가 나면 중지합니다.',
      warnings:['최대 6단계입니다. HTTP 상태와 소요 시간만 표시하며 응답 본문은 저장하지 않습니다.']};
  }
  const limited=(ctx,ms)=>({...ctx,signal:AbortSignal.any([ctx.signal,AbortSignal.timeout(ms)])});
  async function apply(input,expected) {
    const ctx=limited(input,20000);
    if(!expected?.spec||!expected.fingerprint)conflict('실행 계획을 먼저 확인합니다.');
    const fresh=await plan(ctx);
    if(fresh.fingerprint!==expected.fingerprint||!isDeepStrictEqual(fresh.spec,expected.spec))conflict('시나리오나 업무 API가 변경되었습니다.');
    const {id,paths,proofs,file}=fresh.spec;
    const rows=[];
    for(const [i,path] of paths.entries()){
      check(ctx);
      const {spec,inspected,proof}=await target(path,ctx);
      const verify=()=>{
        check(ctx);
        if(snapshot(id).fingerprint!==file||proof!==proofs[i])conflict('시나리오나 업무 API가 변경되었습니다. 실행을 중지합니다.');
      };
      verify();
      const start=performance.now();
      const row=fresh.rows[i];
      try{
        const {apiResult}=await runApiTest(spec,{...limited(ctx,5000),expected:inspected,progress:verify});
        const {statusCode,elapsedMs}=apiResult;
        rows.push({...row,statusCode,elapsedMs});
        if(statusCode<200||statusCode>=300)return {rows,message:`${i+1}단계에서 HTTP ${statusCode} 응답을 받아 중지했습니다.`};
      }catch(error){
        input.signal.throwIfAborted();
        if(error.status!==502)throw error;
        rows.push({...row,statusCode:null,elapsedMs:Math.round(performance.now()-start)});
        return {rows,message:`${i+1}단계의 응답을 확인할 수 없어 중지했습니다. 서버 실행 기록을 확인합니다.`};
      }
    }
    return {rows,message:`${rows.length}단계를 순서대로 실행했습니다. 모든 요청이 HTTP 2xx로 응답했습니다.`};
  }
  return {id:'scenario.run',label:'시나리오 순서대로 실행',example:'시나리오 sc_1234567890을 실행해 줘',
    exampleEn:'Run scenario sc_1234567890',reviewRequired:true,match:text=>Boolean(executionId(text)),
    inspect:ctx=>plan(limited(ctx,15000)),apply};
}
