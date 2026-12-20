// Public-facing Studio registry entries. Read views are projections of console
// services. A write has one parsed field and is re-planned before persistence.
import path from 'node:path';
import config from '../../../src/config/index.js';
import {getFeatureSettings,saveFeatureSettings} from '../../../src/core/featureSwitches.mjs';
import {options} from './studioChat.mjs';
import {readTopic,settingCommand} from './studioSettingsIntent.mjs';
import {guard,settings,transport,operationsAllowed,models,displayName,stateToken} from './studioSettingsState.mjs';
import {digest,fail,conflict} from './studioCrudSchema.mjs';

const state=on=>on?'사용':'사용 안 함';
const result=(message,rows)=>({message,rows});
const levels=['error','warn','info','debug','trace','fatal'];
const effectiveLevel=()=>levels.includes(config.log?.level)?config.log.level:'기본값';
const activeModel=(name,current)=>name===current||name===current+':latest';
const safePort=n=>Number.isInteger(n)&&n>0&&n<65536?n:'—';
const opLabels={logLevel:'로그 레벨',locale:'서버 언어'};

const reads={
  features(){
    const {items,pendingRestart}=getFeatureSettings();
    return result('저장한 값과 지금 실행 중인 값을 비교합니다.',items.map(f=>({
      기능:f.label,설정:state(f.enabled),실행:state(f.effective),재시작:pendingRestart.includes(f.key)?'필요':'—',
    })));
  },
  workspace(ctx){
    const {activePath,folders}=settings(ctx).getWorkspace();
    const name=activePath?displayName(path.basename(activePath)):'기본 경로';
    return result('작업 폴더 이름은 '+name+'입니다. 하위 폴더별 파일 수를 확인합니다.',
      folders.map(f=>({폴더:f.sub,상태:f.exists?'있음':'없음',파일:f.count})));
  },
  async schema(ctx){
    const {supported,effective,schemas,error}=await settings(ctx).getAppSchema();
    if(!supported)return result('현재 DB는 별도 업무 스키마를 사용하지 않습니다.',[]);
    const count=schemas.find(s=>s.name===effective)?.tables;
    return result(error?'업무 DB의 테이블 수를 확인할 수 없습니다.':'현재 업무 SQL이 사용하는 스키마입니다.',
      [{업무스키마:displayName(effective),테이블수:Number.isSafeInteger(count)?count:'—'}]);
  },
  https(ctx){
    const {enabled,certificate,port,controlPort}=transport(ctx).metadata();
    const until=Date.parse(certificate?.validTo);
    return result('현재 서버가 사용하는 연결과 인증서의 만료일을 확인합니다.',[{
      연결:enabled?'HTTPS':'HTTP',웹포트:safePort(port),관리포트:safePort(controlPort),
      만료일UTC:enabled&&Number.isFinite(until)?new Date(until).toISOString():'—',
    }]);
  },
  async models(ctx){
    if(!/(?:목록|리스트|설치|사용\s*가능|\b(?:available|installed|list|models)\b)/i.test(ctx.text)){
      const name=displayName(options().model);
      return result('현재 설정한 모델입니다. 설치 여부는 모델 목록에서 확인합니다.',[{모델:name}]);
    }
    const {target,names}=await models(ctx);
    const sorted=[...new Set(names)].sort((a,b)=>Number(activeModel(b,target.model))-Number(activeModel(a,target.model)));
    const note=sorted.length>40?' 모델 40개까지 표시합니다.':'';
    return result('현재 모델은 '+displayName(target.model)+'입니다.'+note,
      sorted.slice(0,40).map(name=>({모델:name,선택:activeModel(name,target.model)?'사용 중':'—'})));
  },
  log(){
    const rows=[{항목:'로그 레벨',실행:effectiveLevel()}];
    for(const item of getFeatureSettings().items.filter(f=>f.key.startsWith('log')))
      rows.push({항목:item.label,실행:state(item.effective)});
    return result('현재 실행 중인 서버의 로그 설정입니다.',rows);
  },
  operations(ctx){
    const {current,effective,pendingRestart}=settings(ctx).getOperationalSettings();
    return result('저장한 운영 설정과 현재 적용 상태입니다.',Object.keys(opLabels).map(key=>({
      항목:opLabels[key],설정:current[key]??'기본값',실행:effective[key]??'기본값',재시작:pendingRestart.includes(key)?'필요':'—',
    })));
  },
};

function transition(spec,token,label,from,to,notice){
  return {spec,fingerprint:digest([spec,token,from]),message:notice,rows:[{항목:label,변경전:from,변경후:to}]};
}
function featurePlan(ctx,spec){
  const token=stateToken(ctx);
  const f=getFeatureSettings().items.find(item=>item.key===spec.key);
  if(!f||f.scope!=='common')fail('이 서버에서 지원하지 않는 기능입니다.',403);
  return transition(spec,token,f.label,state(f.enabled),state(spec.value),
    f.restart?'저장한 설정은 서버 재시작 후 적용됩니다.':'저장하면 즉시 적용됩니다.');
}
const operationField={logLevel:'LOG_LEVEL',locale:'LOCALE'};
function operationPlan(ctx,spec){
  const token=stateToken(ctx,operationField[spec.key],spec.value);
  const {current,next}=settings(ctx).previewOperationalSettings({[spec.key]:spec.value});
  return transition(spec,token,opLabels[spec.key],current[spec.key]??'기본값',next[spec.key],
    '운영 설정은 서버 재시작 후 적용됩니다.');
}
function modelPlan(ctx,spec,{target,names}){
  const token=stateToken(ctx,'AIDOT_GEMMA_MODEL',spec.value);
  const current=options();
  if(current.url!==target.url||current.model!==target.model)conflict('조회 중 AI 설정이 변경되었습니다. 다시 확인합니다.');
  options({url:target.url,model:spec.value});
  if(!names.some(name=>activeModel(name,spec.value)))fail('설치된 모델 목록에서 이름을 확인합니다.');
  return transition(spec,[token,target.url,target.bound],'AI 모델',displayName(target.model),spec.value,
    '서버 주소는 유지합니다. 새 모델은 다음 요청부터 사용합니다.');
}
const prepare={feature:featurePlan,model:modelPlan,operation:operationPlan};

async function write(ctx,topic,expected){
  guard(ctx,topic);
  const text=ctx.text;
  const spec=settingCommand(text);
  if(spec?.topic!==topic)fail('한 번에 한 가지 설정과 값을 정확히 지정합니다.');
  const inventory=topic==='model'?await models(ctx):null;
  // No asynchronous boundary between the last state read and the atomic save.
  guard(ctx,topic);
  const plan=prepare[topic](ctx,spec,inventory);
  if(!expected)return plan;
  if(expected.fingerprint!==plan.fingerprint||digest(spec)!==digest(expected.spec))
    conflict('검토한 뒤 설정이 바뀌었습니다. 현재 설정을 다시 확인합니다.');
  const {key,value}=spec;
  const svc=settings(ctx);
  if(topic==='feature'){
    const stored=saveFeatureSettings({[key]:value});
    if(stored.current[key]!==value)conflict('저장된 기능 설정을 확인합니다.');
  }else if(topic==='model'){
    svc._writeEnvPairs({AIDOT_GEMMA_MODEL:value});
    process.env.AIDOT_GEMMA_MODEL=value;
  }else{
    // saveOperationalSettings also rewrites three Enterprise menu switches.
    // Only persist the one typed field validated by previewOperationalSettings.
    svc._writeEnvPairs({[operationField[key]]:value});
    if(svc.getOperationalSettings().current[key]!==value)conflict('저장된 운영 설정을 확인합니다.');
  }
  return result('설정을 저장했습니다. '+plan.message,plan.rows);
}

function read(topic,label,example,exampleEn) {
  return {id:'settings.'+topic,label,example,exampleEn,match:text=>readTopic(text)===topic,
    ...(topic==='operations'?{available:operationsAllowed}:{}),
    async run(ctx){
      guard(ctx,topic);
      const data=await reads[topic](ctx);
      guard(ctx,topic);
      return data;
    }};
}
function change(topic,label,example,exampleEn) {
  return {id:'settings.'+topic,label,example,exampleEn,match:text=>settingCommand(text)?.topic===topic,
    ...(topic==='operation'?{available:operationsAllowed}:{}),
    inspect:ctx=>write(ctx,topic),
    async apply(ctx,expected){
      if(!expected?.spec||!expected?.fingerprint)conflict('먼저 설정 변경을 요청합니다.');
      return write(ctx,topic,expected);
    }};
}
export const actions=[
  read('features','기능 설정','현재 기능 설정을 보여 줘','Show feature settings'),
  read('log','로그 설정','로그 레벨을 확인해 줘','Show current log level'),
  read('workspace','작업 폴더','작업 폴더를 확인해 줘','Check workspace folders'),
  read('schema','업무 스키마','업무 스키마를 알려 줘','Show the business schema'),
  read('https','HTTPS 인증서','HTTPS 인증서 상태를 보여 줘','Check HTTPS certificate expiry'),
  read('models','AI 모델 목록','설치된 AI 모델 목록을 보여 줘','List installed Ollama models'),
  read('operations','운영 설정','운영 설정을 확인해 줘','Show operational settings'),
  change('feature','기능 설정 변경','로그 검색 분리를 켜 줘','Enable log scan worker'),
  change('model','AI 모델 변경','AI 모델을 gemma4:e2b로 변경해 줘','Set the AI model to gemma4:e2b'),
  change('operation','운영 설정 변경','로그 레벨을 info로 설정해 줘','Set log level to info'),
];
