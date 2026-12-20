// A transfer can only extend an already approved workspace controller. File
// paths, privileges, content types and event payloads are server decisions.
import {aiAssistantEnabled} from '../../../src/core/featureSwitches.mjs';
import {listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {conflict,digest,fail,normalizeCrud,tableInfo,transferEvents} from './studioCrudSchema.mjs';
import {getManagedCrud,inspectCrud,applyCrud} from './studioCrud.mjs';

export const transferTool={type:'function',function:{
  name:'transfer',
  description:'Configure private multipart image upload, listing, download and/or SSE change notifications on an existing Studio controller.',
  parameters:{type:'object',additionalProperties:false,properties:{
    table:{type:'string',description:'Existing business table named by the user. Omit for the current controller.'},
    fileTransfer:{type:'boolean'},realtime:{type:'boolean'},
    heartbeatSeconds:{type:'integer',minimum:5,maximum:60},
    notifyOn:{type:'array',items:{type:'string',enum:transferEvents}}
  }}
}};

const files=/(?:파일\s*(?:전송|송수신|주고받|올리|받기|업로드|다운로드|첨부|관리|목록|저장|API)|사진\s*(?:전송|등록|첨부|업로드|다운로드)|이미지\s*(?:전송|파일|업로드|다운로드|첨부|올리|등록)|첨부\s*파일|업로드|다운로드|멀티파트|multipart|file\s*(?:transfer|api)|uploads?|downloads?|\/files\b)/i;
const stream=/(?:\bsse\b|server[- ]sent events?|실시간\s*(?:알림|이벤트|통지|구독|전송|변경|갱신|업데이트|스트림|데이터)|이벤트\s*스트림|변경\s*(?:사항\s*)?알림|푸시\s*알림|\/events\b|live\s*updates?|real[- ]?time\s*(?:changes?|updates?|notifications?))/i;
const tuning=/(?:하트\s*비트|heartbeat|keep[- ]?alive|알림\s*주기|(?:등록|수정|삭제|생성|변경).{0,24}(?:알림|이벤트|통지))/i;
const edit=/(?:만들어|만들자|만듭니다|넣어|붙여|켜|끄고|꺼|빼\s*줘|바꿔|바꾸어|보내|지원하도록|가능하게|되도록|(?:생성|추가|설정|적용|지원|활성화?|비활성화?|해제|구성|중단|제외|조정|변경|수정|구현|연동|연결|구독)(?:을|를)?\s*(?:해|하자|합니다|하고|시켜|부탁|요청|해줘|[.! ]*$)|\b(?:enable|disable|build|add|set|configure|create|remove|turn|include|change|update)\b)/i;
const testOnly=/(?:테스트|시험|검증|실행해|시험해|시도|호출해|확인해|\b(?:test|verify|try|check)\b|^\s*(?:get|post)\s+\/api\/)/i;
const screenOnly=/(?:화면|위젯|버튼|컴포넌트|페이지|디자이너|screen|widget|button|component|page|designer)/i;
const off=/(?:비활성|해제|끄기|끄고|꺼|빼줘|빼\s*줘|중지|중단|제거|disable|turn\s+off|\boff\b|remove)/i;

export function isTransfer(text,prev){
  if(typeof text!=='string'||testOnly.test(text)||/(?:설명|알려|예시|방법|어떻게|무엇|보여|조회해|확인|목록만|가능한가|할\s*수\s*있|인가요|나요|있어|되니|중인가|하지\s*마|지\s*말|말고|[?？]|\b(?:explain|how|example|show|list|can|could|would|what|which|not|never|why|don't)\b)/i.test(text))return false;
  if(screenOnly.test(text)&&!/(?:컨트롤러|콘트롤러|서버\s*(?:쪽|측)|controller|server[- ]side)/i.test(text))return false;
  const configuring=files.test(text)||stream.test(text)||tuning.test(text);
  const active=prev?.kind==='transfer'||prev?.spec?.realtime||prev?.realtime;
  if(!configuring&&!(active&&/(?:등록|수정|삭제).{0,14}(?:때만|시만|시에는|제외|만\s*(?:알림|보내))/i.test(text)))return false;
  return edit.test(text);
}

function authorize(ctx){
  const {req,signal}=ctx;
  signal?.throwIfAborted();
  const user=req?.user;
  if(!aiAssistantEnabled()||user?.role!=='admin'||user.realm!=='admin'||req.viaTicket||user.viaTicket||
    (user.id==null&&!user.username))fail('AI 작업실 관리자 계정이 필요합니다.',403);
}

const reserved=new Set(('file files image images sse upload uploads download downloads api post get put delete the a this controller '+
  'transfer multipart on to for add enable disable set configure change realtime and with created updated removed create update only notifications').split(' '));
function target({text,previous,screen,calls=[]}){
  if(previous?.eai||previous?.interfaceId)fail('일반 업무 컨트롤러를 지정합니다.');
  if(/https?:|\/\/|\.\.|[\\?#%{};]|(?:\b(?:eai|mci)\b|관리자\s*API|외부\s*인터페이스)/i.test(text))
    fail('등록된 로컬 업무 API 경로만 지정합니다.');
  const tables=new Set();
  for(const match of text.matchAll(/\/api\/[^\s가-힣,，.!'"\x60]*/ig)){
    const route=match[0].match(/^\/api\/([a-z][a-z0-9_]{0,47})(?:\/(?:events|files(?:\/multipart)?))?\/?$/);
    if(!route)fail('업무 컨트롤러의 기본 경로, /events, /files만 지정합니다.');
    tables.add(route[1]);
  }
  const pattern=/(?:^|[^a-z0-9_])([a-z][a-z0-9_]*)\s*(?:컨트롤러|콘트롤러|테이블|controller\b|api\b|파일\s*(?:전송|업로드)|실시간\s*알림|sse\b|(?:의|에|에도|에서)\s*(?:파일|사진|이미지|업로드|다운로드|실시간|SSE))/ig;
  for(const match of text.matchAll(pattern)){
    const name=match[1].replace(/([a-z0-9])([A-Z])/g,'$1_$2').toLowerCase();
    if(!reserved.has(name))tables.add(name);
  }
  for(const match of text.matchAll(/\b(?:for|on|to|controller|table)\s+(?:the\s+)?([a-z][a-z0-9_]*)\b/ig)){
    const name=match[1].toLowerCase();
    if(!reserved.has(name))tables.add(name);
  }
  if(/간식\s*(?:컨트롤러|콘트롤러|API|테이블|의|에|파일|실시간|SSE)/i.test(text))tables.add('snack');
  if(/(?:제품|상품)\s*(?:컨트롤러|콘트롤러|API|테이블|의|에|파일|실시간|SSE)/i.test(text))tables.add('product');
  if(tables.size>1)fail('한 번에 한 업무 컨트롤러만 지정합니다.');
  const last=previous?.table||[previous?.basePath,screen?.route,previous?.path].find(x=>/^\/api\/[a-z][a-z0-9_]*$/.test(x))?.split('/')[2];
  const explicit=[...tables][0];
  if(explicit&&last&&explicit!==last)conflict('현재 대화의 업무와 다릅니다. 다른 업무는 새 대화에서 지정합니다.');
  if(explicit||last)return explicit||last;
  if(/간식/.test(text))return 'snack';
  if(/제품|상품/.test(text))return 'product';
  // A model hint must also be present verbatim in the user's message.
  const hint=calls.find(c=>c?.name==='transfer')?.args?.table;
  if(typeof hint==='string'&&!reserved.has(hint)&&/^[a-z][a-z0-9_]{0,47}$/.test(hint)&&
    text.toLowerCase().split(/[^a-z0-9_]+/).includes(hint))return hint;
  fail('업무 이름을 함께 입력합니다. 예를 들어 “snack 컨트롤러에 파일 전송과 실시간 알림을 추가해 줘”라고 요청합니다.');
}

function settings(text,base){
  const options={...base};
  const file=files.test(text),sse=stream.test(text)||tuning.test(text)||(!file&&base.realtime);
  if(!file&&!sse)fail('파일 전송 또는 실시간 알림을 지정합니다.');
  if(file&&/(?:로그인\s*없이|인증\s*없이|공개\s*(?:파일|업로드)|권한\s*없이|누구나|anonymous|unauthenticated|public\s*upload)/i.test(text))
    fail('파일 전송은 로그인한 관리자만 사용할 수 있습니다.');
  if(file&&/(?:pdf|zip|svg|gif|hwp|xlsx?|문서\s*(?:전송|업로드)|모든\s*파일|임의\s*파일|무제한)/i.test(text))
    fail('파일 전송은 PNG, JPEG, WebP 한 장을 최대 5MB까지 지원합니다.');
  const changingBoth=file&&sse;
  if(changingBoth&&off.test(text)&&/(?:켜|추가|활성화해|enable\b|\bon\b)/i.test(text.replace(/비활성화/g,'')))
    fail('끄는 기능과 켜는 기능을 나누어 요청합니다.');
  if(file)options.fileTransfer=!off.test(text);
  if(sse){
    const eventFilter=/(?:등록|생성|수정|변경|삭제|created?|updated?|removed?|deleted?).{0,25}(?:때|만|제외|시에|이벤트|알림\s*대상|only|except)/i.test(text)||
      /(?:알림\s*대상|이벤트\s*(?:종류|대상)|notify\s+on|only\s+on|on\s+(?:create|update|delete))/i.test(text);
    const choices=[/등록|생성|\bcreated?\b/i,/수정|변경\s*(?:시|할|때)|\bupdated?\b/i,/삭제|\b(?:deleted?|removed?)\b/i];
    const selected=transferEvents.filter((e,i)=>choices[i].test(text));
    const excluding=eventFilter&&/제외|빼|except/i.test(text);
    options.realtime=excluding||!off.test(text);
    if(options.realtime){
      if(/(?:하트\s*비트|heartbeat|keep[- ]?alive|알림\s*주기)/i.test(text)){
        const value=text.match(/(?:^|[^\d.+-])(\d+)\s*(?:초|seconds?|sec|s\b)/i);
        if(!value)fail('하트비트는 5~60초 사이의 정수로 지정합니다.');
        options.heartbeatSeconds=Number(value[1]);
      }
      if(/(?:모든|전체)\s*(?:변경|작업|이벤트|알림)|\ball\s+(?:changes|events)\b/i.test(text))options.notifyOn=transferEvents;
      else if(eventFilter&&selected.length)options.notifyOn=excluding?
        (options.notifyOn??transferEvents).filter(e=>!selected.includes(e)):selected;
    }
  }
  return normalizeCrud(options);
}

async function managed(table,ctx){
  authorize(ctx);
  const info=await tableInfo(table);
  const base=getManagedCrud(table,info);
  if(!base?.actions?.length)conflict('AI 작업실에서 이 테이블의 일반 업무 컨트롤러를 먼저 등록합니다.');
  const registered=listRegisteredControllers().find(c=>c.basePath==='/api/'+table);
  if(!registered)conflict('업무 컨트롤러를 먼저 등록한 후 다시 시도합니다.');
  authorize(ctx);
  return base;
}

function present(plan,base){
  const {spec,basePath}=plan;
  if(!plan.managed||plan.additions.length||plan.files.some(f=>f.change!=='reuse'&&!f.path.startsWith('controller/')))
    conflict('원본 SQL, 서비스, 테이블 구조를 먼저 확인합니다. 파일 전송 설정만 변경할 수 있습니다.');
  const data={...spec,basePath,transferRevision:digest(base),
    ...(spec.realtime?{streamPath:basePath+'/events'}:{}),
    ...(spec.fileTransfer?{fileApi:basePath+'/files'}:{})};
  const operations=plan.operations.filter(s=>!s.startsWith('SQL ·')&&!s.endsWith('테이블 재사용'));
  operations.unshift('기존 업무 컨트롤러 설정 · '+basePath);
  const warnings=[...plan.warnings];
  if(spec.realtime&&!spec.actions.some(a=>['create','update','delete'].includes(a)))
    warnings.push('현재 조회 전용입니다. 등록, 수정, 삭제 API가 있어야 변경 알림이 발행됩니다.');
  return {...plan,spec:data,operations,warnings};
}

export async function inspectTransfer(input,ctx={}){
  authorize(ctx);
  if(!input||typeof input.text!=='string'||input.text.length>12000||!isTransfer(input.text,input.previous))
    fail('추가하거나 변경할 파일 전송 또는 실시간 알림 기능을 지정합니다.');
  const table=target(input);
  const base=await managed(table,ctx);
  const prev=input.previous;
  // Preserve pending settings only while their original owner matches. A later
  // request cannot reinstate stale CRUD fields, access policy or operations.
  const current=prev?.table===table&&prev.transferRevision===digest(base)?
    {...base,realtime:prev.realtime,fileTransfer:prev.fileTransfer,heartbeatSeconds:prev.heartbeatSeconds,notifyOn:prev.notifyOn}:base;
  const spec=settings(input.text,current);
  const draft=await inspectCrud(spec,ctx);
  authorize(ctx);
  return present(draft,base);
}

export async function applyTransfer(spec,ctx={}){
  authorize(ctx);
  const expected=typeof ctx.expected==='string'?ctx.expected:ctx.expected?.fingerprint;
  if(!expected)conflict('변경 내용을 먼저 확인합니다.');
  const base=await managed(spec?.table,ctx);
  const updated=normalizeCrud(spec);
  const preview=present(await inspectCrud(updated,ctx),base);
  if(expected!==preview.fingerprint||digest(preview.spec)!==digest(spec)||
    digest(normalizeCrud({table:spec.table,fields:spec.fields,actions:spec.actions,access:spec.access}))!==
    digest(normalizeCrud({table:base.table,fields:base.fields,actions:base.actions,access:base.access})))
    conflict('미리보기 이후 업무 설정이 변경됐습니다. 다시 확인합니다.');
  authorize(ctx);
  const result=await applyCrud(updated,{...ctx,expected,progress:async(stage,message)=>{
    authorize(ctx);
    await ctx.progress?.(stage==='database'?'transfer':stage,stage==='database'?'기존 업무 테이블과 컨트롤러를 다시 확인합니다.':message);
    authorize(ctx);
  }});
  return present(result,base);
}
