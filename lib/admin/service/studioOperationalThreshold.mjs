import db from '../../../src/database/db.js';
import {getAgent} from '../../../src/core/ha/index.js';
import {conflict,digest,fail} from './studioCrudSchema.mjs';
import {service} from './studioObserveShared.mjs';
import {check,parseText} from './studioOperationalCommon.mjs';

// Limit AI updates to existing, enabled monitoring rules. Never infer a new
// rule, its units, comparator, or its enabled state from a conversation.
const rules=[
  ['os','cpu_pct','CPU 사용률','%',/^(?:CPU(?:\s*(?:사용률|사용량|사용율|usage))?)$/i],
  ['os','mem_pct','메모리 사용률','%',/^(?:메모리(?:\s*(?:사용률|사용량|사용율))?|memory(?: usage)?)$/i],
  ['http','err_pct','HTTP 에러율','%',/^HTTP\s*(?:오류율|에러율|error rate)$/i],
  ['db','err_pct','DB 에러율','%',/^(?:DB|database)\s*(?:오류율|에러율|error rate)$/i],
  ['http','avg_ms','HTTP 평균 응답시간','ms',/^HTTP\s*(?:평균\s*응답\s*시간|average (?:latency|response time))$/i],
  ['db','avg_ms','DB 평균 쿼리시간','ms',/^(?:DB|database)\s*(?:평균\s*쿼리\s*시간|average query time)$/i]
];
function parse(raw) {
  const text=parseText(raw);
  const en=/^(?:set|change|update) (?:the )?(.{2,35}?) (?:alert )?threshold to (\d{1,6}(?:\.\d{1,2})?) *(%|ms)(?: for (\d{1,5}) *(?:s|seconds?))?$/i.exec(text);
  const ko=/^(.{2,26}?)(?:의)?\s*(?:경보\s*기준|알림\s*기준|(?:경보\s*)?임계(?:치|값))(?:을|를)?\s*(\d{1,6}(?:\.\d{1,2})?)\s*(%|퍼센트|ms|밀리초)(?:(?:로|으로)?[, ]+\s*(?:지속\s*시간(?:은|을)?\s*)?(\d{1,5})\s*초(?:간)?)?\s*(?:로|으로)?\s*(?:변경해|설정해|바꿔|수정해)\s*(?:줘|주세요)?$/i.exec(text);
  const result=ko||en;
  if(!result)return;
  const [,name,value,unit,seconds]=result;
  const rule=rules.find(r=>r[4].test(name.trim()));
  if(!rule)return;
  return {rule,value:Number(value),unit:/^(?:%|퍼센트)$/.test(unit)?'%':'ms',seconds:seconds?Number(seconds):undefined};
}

function access(ctx) {
  check(ctx,['MetricsController','listThresholds']);
  check(ctx,['MetricsController','upsertThresholds']);
  if(!getAgent().isActive())conflict('요청을 처리하는 서버에서 다시 확인합니다.');
}
function validate(ctx) {
  access(ctx);
  const input=parse(ctx.text);
  if(!input)fail('경보 기준과 단위를 한 가지씩 지정합니다.');
  if(input.unit!==input.rule[3]||input.value<=0||input.value>(input.unit==='%'?100:600000))
    fail('비율은 0% 초과 100% 이하, 응답 시간은 0ms 초과 600000ms 이하로 지정합니다.');
  if(input.seconds!==undefined&&(input.seconds<1||input.seconds>86400))fail('지속 시간은 1초에서 86400초 사이로 지정합니다.');
  return input;
}
function prepare(input,rows) {
  const [kind,metric,title,unit]=input.rule;
  const matches=rows.filter(r=>r.kind===kind&&r.metric===metric);
  if(matches.length!==1)conflict('기존 경보 기준을 찾을 수 없습니다. 서버 모니터링에서 확인합니다.');
  const r=matches[0],{comparator}=r,id=String(r.id),previous=Number(r.threshold),seconds=Number(r.duration_sec);
  if(!/^\d+$/.test(id)||!['>','>=','<','<='].includes(comparator)||Number(r.enabled)!==1||
    !Number.isFinite(previous)||!Number.isSafeInteger(seconds)||seconds<1)
    conflict('사용 중인 경보만 조정합니다. 서버 모니터링에서 기존 값을 확인합니다.');
  const spec={id,kind,metric,comparator,threshold:input.value,duration:input.seconds??seconds};
  if(previous===spec.threshold&&seconds===spec.duration)conflict('같은 기준이 이미 저장되어 있습니다.');
  // The migration supplied labels include the original value. Update only
  // these exact defaults. Free-form labels stay in the DB and out of chat.
  const generated=comparator==='>'&&(r.label===title+' '+previous+unit+' 초과'||
    (kind==='http'&&metric==='avg_ms'&&previous===1000&&r.label==='HTTP 평균 응답시간 1초 초과'));
  const nextLabel=generated?title+' '+input.value+unit+' 초과':r.label;
  const fingerprint=digest([id,kind,metric,comparator,previous,seconds,r.label,r.updated_at,spec]);
  return {spec,fingerprint,nextLabel,rows:[{항목:title,비교:comparator,기존기준:previous+unit,새기준:spec.threshold+unit,기존지속:seconds+'초',새지속:spec.duration+'초'}],
    message:'승인하면 이 경보 기준만 변경합니다. 비교 방식과 사용 여부는 유지합니다.',
    warnings:!generated&&r.label?['직접 지정한 경보 이름은 유지합니다. 이름에 이전 수치가 있으면 별도로 확인합니다.']:[]};
}

async function inspect(ctx) {
  const input=validate(ctx);
  const svc=service(ctx,'MetricsService');
  let rules;
  try{rules=await svc.listThresholds();}
  catch{fail('모니터링 경보 목록을 읽지 못했습니다.',503);}
  access(ctx);
  const {nextLabel,...plan}=prepare(input,rules);
  return plan;
}

const current='SELECT id, kind, metric, comparator, threshold, duration_sec, enabled, label, '+
  "DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS updated_at FROM admin_metric_thresholds WHERE id=:ruleId";
async function apply(ctx,approved) {
  const input=validate(ctx),svc=service(ctx,'MetricsService');
  const database=ctx.services?.systemDb??db;
  const driver=database.currentAdapter();
  if(!['mariadb','sqlite'].includes(driver))fail('현재 DB에서는 잠금이 있는 경보 기준 변경을 지원하지 않습니다.',409);
  // The console's bulk upsert can insert a row deleted while reviewing.
  // Lock the one reviewed row, compare the entire rule, then UPDATE only.
  try {
    await database.transaction(async tx=>{
      const params={ruleId:approved.spec.id};
      const locked=await tx.execute(current+(driver==='mariadb'?' FOR UPDATE':''),params);
      const fresh=prepare(input,locked.rows);
      if(fresh.fingerprint!==approved.fingerprint||digest(fresh.spec)!==digest(approved.spec))
        conflict('검토한 이후 경보 기준이 바뀌었습니다. 다시 확인합니다.');
      access(ctx);
      const {threshold,duration}=fresh.spec;
      const change=await tx.execute(
        'UPDATE admin_metric_thresholds SET threshold=:newValue, duration_sec=:newDuration, label=:newLabel WHERE id=:ruleId',
        {...params,newValue:threshold,newDuration:duration,newLabel:fresh.nextLabel??null});
      if(Number(change.rowsAffected)!==1)conflict('경보 기준이 한 건만 변경됐는지 확인할 수 없습니다.');
      const after=(await tx.execute(current,params)).rows[0];
      if(!after||Number(after.threshold)!==threshold||Number(after.duration_sec)!==duration||
        after.comparator!==fresh.spec.comparator||Number(after.enabled)!==1||after.kind!==fresh.spec.kind||
        after.metric!==fresh.spec.metric||after.label!==(fresh.nextLabel??null))conflict('저장 검증에 실패해 변경을 취소합니다.');
      access(ctx);
    });
  } catch(e) {
    ctx.signal?.throwIfAborted();
    if(e.studio)throw e;
    fail('경보 기준 저장 결과를 확인할 수 없습니다. 다시 적용하기 전에 현재 값을 조회합니다.',503);
  }
  let refreshed=false;
  try{
    await svc._reloadThresholds();
    refreshed=!svc._tablesMissing;
  }catch{/* The evaluator refreshes independently on its next cache interval. */}
  return {rows:approved.rows, message:'경보 기준을 저장하고 변경한 값을 다시 읽어 확인했습니다.',
    warnings:refreshed?[]:['저장은 완료했지만 실행 중인 서버의 반영 상태를 확인해야 합니다.']};
}

export const threshold=Object.freeze({
  id:'operational.threshold',label:'경보 기준 변경',reviewRequired:true,
  example:'CPU 경보 기준을 82%로 변경해 줘',exampleEn:'Set CPU alert threshold to 82%',
  match:text=>!!parse(text),inspect,apply,
});
