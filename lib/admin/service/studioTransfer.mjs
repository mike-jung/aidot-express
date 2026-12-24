// A transfer can only extend an already approved workspace controller. File
// paths, privileges, content types and event payloads are server decisions.
import {filePolicy as validatePolicy} from '../../../src/core/filePolicy.js';
import {readFileSync} from 'node:fs';
import ControllerMetaService from './ControllerMetaService.js';
import {managedFileRoutes} from './codeGenerator.js';
import {readMeta} from './metaStorage.js';
import {aiAssistantEnabled} from '../../../src/core/featureSwitches.mjs';
import {listRegisteredControllers} from '../../../src/core/controllerLoader.js';
import {conflict,digest,fail,normalizeCrud,tableInfo,transferEvents} from './studioCrudSchema.mjs';
import {getManagedCrud,inspectCrud,applyCrud} from './studioCrud.mjs';

export const transferTool={type:'function',function:{
  name:'transfer',
  description:'Configure authenticated file uploads, listing, download and per-file public links or SSE for a business controller. Anonymous uploads are never supported. Only explicit user language may enable sharing.',
  parameters:{type:'object',additionalProperties:false,properties:{
    table:{type:'string',description:'Existing business table named by the user. Omit for the current controller.'},
    fileTransfer:{type:'boolean'},fileAccess:{type:'string',enum:['admin','owner','members']},
    filePublicLinks:{type:'string',enum:['off','admin','owner']},realtime:{type:'boolean'},
    heartbeatSeconds:{type:'integer',minimum:5,maximum:60},
    notifyOn:{type:'array',items:{type:'string',enum:transferEvents}}
  }}
}};

const files=/(?:fileAccess|filePublicLinks|공개\s*링크|파일\s*(?:권한|공개|공유|저장\s*범위|접근|보관)|(?:개인|회원(?:끼리|간)?)\s*(?:저장|공유|전용|보관)|\b(?:public links?|personal storage|shared storage|file sharing)\b|파일(?:을|의|도|들을)?\s*(?:전송|송수신|주고받|올리|올릴|올려|받기|업로드|다운로드|첨부|관리|목록|조회|리스트|저장|등록|내려받|보기|API)|사진\s*(?:전송|등록|첨부|업로드|다운로드)|이미지\s*(?:전송|파일|업로드|다운로드|첨부|올리|등록)|첨부\s*파일|업로드|다운로드|멀티파트|multipart|file\s*(?:transfer|api)|\b(?:files|attachments?|uploads?|downloads?|uploading|downloading|listing files)\b|\/files\b)/i;
const stream=/(?:\bsse\b|server[- ]sent events?|실시간\s*(?:알림|이벤트|통지|구독|전송|변경|갱신|업데이트|스트림|데이터)|이벤트\s*스트림|변경\s*(?:사항\s*)?알림|푸시\s*알림|\/events\b|live\s*updates?|real[- ]?time\s*(?:changes?|updates?|notifications?))/i;
const tuning=/(?:하트\s*비트|heartbeat|keep[- ]?alive|알림\s*주기|(?:등록|수정|삭제|생성|변경).{0,24}(?:알림|이벤트|통지))/i;
const edit=/(?:만들어|만들자|만듭니다|넣어|붙여|켜|끄고|꺼|빼\s*줘|바꿔|바꾸어|보내|지원하도록|가능하게|되도록|가능하도록|수\s*있(?:게|도록)\s*(?:해|설정|지원|만들)|(?:허용|제한|차단|금지|생성|추가|설정|적용|지원|활성화?|비활성화?|해제|구성|중단|제외|조정|변경|수정|구현|연동|연결|구독)(?:을|를)?\s*(?:해|하자|합니다|하고|시켜|부탁|요청|해줘|[.! ]*$)|\b(?:allow|restrict|enable|disable|build|add|set|configure|create|remove|turn|include|change|update)\b)/i;
const testOnly=/(?:테스트|시험|검증|실행해|시험해|시도|호출해|확인해|\b(?:test|verify|try|check)\b|^\s*(?:get|post)\s+\/api\/)/i;
const screenOnly=/(?:화면|위젯|버튼|컴포넌트|페이지|디자이너|screen|widget|button|component|page|designer)/i;
const off=/(?:비활성|해제|끄기|끄고|꺼|빼줘|빼\s*줘|중지|중단|제거|disable|turn\s+off|\boff\b|remove)/i;

export function isTransfer(text,prev){
  if(typeof text!=='string')return false;
  text=text.trim().replace(/^(?:please\s+)?(?:can|could|would)\s+you\s+(?:please\s+)?(?=(?:add|enable|configure|create|build|disable)\b)/i,'').replace(/(?:(?:해|어)\s*줄래|해\s*주세요)[?？]$/,'해 줘');
  if(/^(?:add|enable|configure|create|build|disable)\b/i.test(text))text=text.replace(/[?？]$/,'');
  if(testOnly.test(text)||/(?:설명|알려|예시|방법|어떻게|무엇|보여|조회해|확인|목록만|가능한가|할\s*수\s*있(?!게|도록)|인가요|나요|있어|되니|중인가|하지\s*마|지\s*말|말고|[?？]|\b(?:explain|how|example|show|can|could|would|what|which|not|never|why|don't)\b)/i.test(text))return false;
  if(screenOnly.test(text)&&!/(?:컨트롤러|콘트롤러|서버\s*(?:쪽|측)|controller|server[- ]side)/i.test(text))return false;
  if(!/(?:public links?|storage|sharing|access)\b/i.test(text)&&/\b(?:files|attachments?)\b/i.test(text)&&!/(?:\b(?:uploads?|downloads?|listing|list|attachments?|transfer|multipart|uploading|downloading)\b|\/files\b|(?:컨트롤러|콘트롤러)\s*(?:에|의))/i.test(text))return false;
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

const reserved=new Set(('document documents documentpicker txt pdf csv choose download file files image images sse upload uploads download downloads api post get put delete the a this controller '+
  'list lists listing endpoints endpoint attachments attachment uploading downloading uploaded enabled disabled api with request get return returnall please from of in as via '+
  'what attached attachment verification verify comparison testing confirmation review this that choose selected my chosen sample original size limit an please tell me i have we you recently previously just been were already then by please latest newest recent first last second third saved available the my our that this me can could would or image images photo photos how many do show has does are is any count which its test check verify send view get supports support only details a an and all '+
  'public personal private link links anyone allow fileaccess filepubliclinks user users owner owners members sign signed member publish publishing unpublished shared sharing storage permissions permission access admin admins administrators administrator anonymous login without authenticated general enable enabled private revoke visibility settings attached app individual authenticated business '+
  'transfer multipart on to for add enable disable set configure change realtime and with created updated removed create update only notifications').split(' '));
function subject(name){
  const normalized=name.replace(/Controller$/,'').replace(/([a-z0-9])([A-Z])/g,'$1_$2').toLowerCase();
  return normalized&&!reserved.has(normalized)?normalized:undefined;
}
export function transferTarget({text,previous,screen,calls=[]},read=false){
  text=text.trim().replace(/[?？.!]+$/,'').replace(/[\x60’‘"“”]/g,'');
  if(read)text=text.replace(/\/files\/[a-f0-9-]{36}\.(?:png|jpg|webp|pdf|txt|csv)(?=$|\s|[가-힣])/ig,'/files').replace(/\?profile=(?:image|file)(?=$|\s|[가-힣])/ig,'');
  if(previous?.eai||previous?.interfaceId)fail('일반 업무 컨트롤러를 지정합니다.');
  if(/https?:|\/\/|\.\.|[\\?#%{};]|(?:\b(?:eai|mci)\b|관리자\s*API|외부\s*인터페이스)/i.test(text))
    fail('등록된 로컬 업무 API 경로만 지정합니다.');
  const tables=new Set();
  for(const match of text.matchAll(/\/api\/[^\s가-힣,，.!'"\x60]*/ig)){
    const route=match[0].match(/^\/api\/([a-zA-Z][a-zA-Z0-9_-]{0,47})(?:\/(?:events|files(?:\/multipart)?))?\/?$/);
    if(!route)fail('업무 컨트롤러의 기본 경로, /events, /files만 지정합니다.');
    tables.add(route[1]);
  }
  text=text.replace(/\/api\/[^\s가-힣,，.!'"\x60]*/ig,' ');
  // Map a registered class name to its actual API base, which may differ
  // from a table name in controllers designed in the console.
  text=text.replace(/\b([a-zA-Z]\w*Controller)\b/g,(token,name)=>{
    const match=listRegisteredControllers().filter(c=>c.name===name);
    if(!match.length)return token;
    const slug=match[0].basePath?.match(/^\/api\/([a-zA-Z][a-zA-Z0-9_-]{0,47})$/)?.[1];
    if(match.length!==1||!slug)fail('일반 업무 컨트롤러의 요청 주소를 지정합니다.');
    tables.add(slug);
    return ' ';
  });
  // Recognize a generated class name, a named table, or the short form used in
  // follow-up messages. Do not interpret “for the controller” as a table name.
  const patterns=[
    /(?:^|[^a-z0-9_])([a-z][a-z0-9_]*?)\s*(?:컨트롤러|콘트롤러|테이블|controller\b|api\b|(?:\d+\s*번(?:째)?|파일(?:들|이|을|\s*(?:전송|업로드|목록|조회|개수)))|실시간\s*알림|sse\b|(?:의|에서|에도|에|로|으로|에는|엔)\s*(?:공개|일반|회원|개인|로그인|저장|올린|올려|업로드|파일|사진|이미지|문서|첨부|다운로드|최근|등록|실시간|SSE|마지막|최신|첫|두|세|방금|지원|가장|[0-9]))/ig,
    /\b(?:for|on|to|from|of|in|controller|table)\s+(?:the\s+)?([a-z][a-z0-9_]*)\b/ig,
    /(?:^|\s)([a-z][a-z0-9_]*)\s+(?:files?|documents?|images?|attachments?|uploads?|downloads?)\b/ig,
  ];
  text=text.replace(/\bfile(?:Access|PublicLinks)\s*[=:]\s*\w+/ig,' ');
  for(const pattern of patterns)for(const match of text.matchAll(pattern)){
    const key=subject(match[1]);
    if(key)tables.add(key);
  }
  if(/간식\s*(?:컨트롤러|콘트롤러|API|테이블|의|에|파일|실시간|SSE)/i.test(text))tables.add('snack');
  if(/(?:제품|상품)\s*(?:컨트롤러|콘트롤러|API|테이블|의|에|파일|실시간|SSE)/i.test(text))tables.add('product');
  if(tables.size>1)fail('한 번에 한 업무 컨트롤러만 지정합니다.');
  const last=previous?.table||[previous?.basePath,screen?.route,previous?.path].find(x=>/^\/api\/[a-z][a-z0-9_]*$/.test(x))?.split('/')[2];
  const explicit=[...tables][0];
  if(!read&&explicit&&last&&explicit!==last)conflict('현재 대화의 업무와 다릅니다. 다른 업무는 새 대화에서 지정합니다.');
  if(explicit||last)return explicit||last;
  if(/간식/.test(text))return 'snack';
  if(/제품|상품/.test(text))return 'product';
  // A model hint must also be present verbatim in the user's message.
  const hint=calls.find(c=>c?.name==='transfer')?.args?.table;
  if(typeof hint==='string'&&!reserved.has(hint)&&/^[a-z][a-z0-9_]{0,47}$/.test(hint)&&
    text.toLowerCase().split(/[^a-z0-9_]+/).includes(hint))return hint;
  if(read)return;
  fail('업무 이름을 함께 입력합니다. 예를 들어 “snack 컨트롤러에 파일 전송과 실시간 알림을 추가해 줘”라고 요청합니다.');
}

// Parse storage and publication independently of the CRUD access flag.
// Model-supplied arguments cannot relax the policy or select an upload.
// Route a single request that actually defines the table AND its file API
// through the CRUD draft. Mentioning file access never makes CRUD public.
export function combinedFileCreation(text){
  if(!files.test(text)||screenOnly.test(text)||!/(?:컬럼|칼럼|필드|열을|\b(?:fields?|columns?|name|price|memo)\b|테이블(?:을|도)?\s*(?:새로\s*)?(?:생성|만들))/i.test(text)||
    !/(?:컨트롤러|콘트롤러|crud|controller)/i.test(text)||!/(?:만들|생성|구현|정의|\b(?:create|build|generate|define)\b)/i.test(text))return null;
  const part=text.search(/(?:(?:로그인한|일반|업무용?)\s*(?:회원|사용자|계정)|(?:개인|회원|파일|이미지|사진|첨부|업로드|공개\s*링크)|\b(?:personal|shared|public links?|image uploads?|file uploads?|file transfer|uploads?|attachment[s]?|fileAccess|filePublicLinks)\b)/i);
  if(part<0)return null;
  const crud=text.slice(0,part).replace(/\b(?:also|allow|enable|support|include|and|with|add|provide|for)\s*$/i,'');
  if(!/(?:컨트롤러|콘트롤러|\b(?:crud|controller)\b)/i.test(crud))
    fail('업무 테이블과 컨트롤러를 먼저 지정한 뒤 파일 저장 범위를 이어서 입력합니다.');
  return {crud,files:text.slice(part)};
}
const acl=/(?:fileAccess|filePublicLinks|공개\s*(?:링크|주소)|비로그인|인증\s*없이|로그인\s*없이|public\s*links?|personal\s*storage|shared\s*storage|file\s*sharing)/i;
const linkWords=/(?:공개\s*(?:링크|주소|여부)|비로그인\s*(?:조회|열람|다운로드)|(?:로그인|인증)\s*없이\s*(?:조회|열람|다운로드|볼|사진을?\s*볼)|public\s*links?|anonymous\s*(?:read|download)|visibility=public)/i;
const denyLinks=/(?:공개\s*(?:링크|주소).{0,16}(?:금지|차단|중단|비활성|끄|꺼|없애|제거|해제)|비공개\s*(?:전용|로만)|(?:disable|turn off|block|remove|no|without)\s+(?:the\s+)?public links?)/i;
function filePolicy(text,base) {
  const read=(key,allowed)=>{
    const a=[...text.matchAll(new RegExp('\\b'+key+'\\s*[=:]\\s*([\\w-]+)','ig'))];
    if(!a.length)return;
    const v=a[0][1].toLowerCase();
    if(a.length!==1||!allowed.includes(v))fail('파일 정책 값은 한 번만 지정합니다. '+key+' = '+allowed.join(' | '));
    return v;
  };
  if(/(?:(?:로그인\s*없이|인증\s*없이|권한\s*없이|누구나|익명|비로그인).{0,15}(?:업로드|올리|올릴|등록|전송)|(?:업로드|파일\s*전송)(?:를|을)?\s*(?:로그인\s*없이|인증\s*없이|누구나|비로그인)|anonymous(?:ly)?\s*uploads?|unauthenticated\s*uploads?|public\s*uploads?|upload.{0,20}without\s+(?:authentication|login|signing in)|(?:모든|전체)\s*파일.{0,15}공개|publish all)/i.test(text))
    fail('업로드에는 로그인이 필요합니다. 비로그인 읽기는 선택한 파일의 공개 링크만 허용합니다.');
  if(/(?:무제한|임의\s*파일|모든\s*확장자|unlimited|any extension)/i.test(text))
    fail('서버에서 허용하는 파일 형식과 용량 제한을 사용합니다.');
  const access=read('fileAccess',['admin','owner','members']);
  const publication=read('filePublicLinks',['off','admin','owner']);
  const members=/(?:회원(?:끼리|간|공유|용|들이)|로그인한\s*(?:회원|사용자)(?:끼리|간)|회원.{0,12}공유|공유\s*(?:보관함|저장소|공간)|shared (?:storage|library)|share(?:d)? (?:among|between|with) (?:signed.in |all )?(?:users|members)|member sharing)/i.test(text);
  const personal=/(?:본인만|본인\s*전용|개인(?:별|용|만|서랍|\s*(?:저장|파일|공간|보관|단위|전용|모드))|각자|사용자(?:별|마다)|내\s*파일만|자신의\s*파일|자기\s*파일|owner.only|per.user|personal (?:storage|files?|folders?)|own files?|user.s own|private (?:storage|folders?)|individual storage)/i.test(text);
  const admin=/(?:관리자\s*(?:전용|만)\s*(?:업로드|파일|저장|접근|사용|조회)|파일.{0,10}관리자\s*전용|admin.only (?:files?|storage|upload)|only admins? (?:can )?upload)/i.test(text);
  const choices=new Set([access,members&&'members',personal&&'owner',admin&&'admin'].filter(Boolean));
  if(choices.size>1)fail('개인 보관, 로그인 회원 공유, 관리자 전용 중 저장 범위 하나를 선택합니다.');
  const ordinary=/(?:업로더|사용자(?:가|에게|별로)|로그인한\s*사람|사람마다|uploaders?|file owners?|일반\s*(?:사용자|회원|계정)|업무\s*계정|로그인한\s*(?:회원|사용자)|(?:signed.in|app|regular|business) users?)/i.test(text);
  const mode=[...choices][0]||((ordinary&&(!base.fileAccess||base.fileAccess==='admin'))?'owner':base.fileAccess||'admin');
  const adminLinks=/(?:관리자만.{0,15}공개|공개\s*(?:링크|주소).{0,12}관리자만|admin.only public links?|public links? for admins? only|only admins? (?:can )?(?:share|publish|create))/i.test(text);
  const link=publication||(denyLinks.test(text)?'off':linkWords.test(text)?(adminLinks||mode==='admin'?'admin':'owner'):
    mode==='admin'&&base.filePublicLinks==='owner'?'off':base.filePublicLinks||'off');
  if((link!=='off'&&denyLinks.test(text))||(link==='owner'&&adminLinks))fail('공개 링크 권한을 하나로 지정합니다.');
  return {fileAccess:mode,filePublicLinks:link};
}

export function transferSettings(text,base){
  const options={...base};
  const file=files.test(text)||acl.test(text),sse=stream.test(text)||tuning.test(text)||(!file&&base.realtime);
  if(!file&&!sse)fail('파일 전송 또는 실시간 알림을 지정합니다.');
  const changingBoth=file&&sse;
  if(changingBoth&&off.test(text)&&/(?:켜|추가|활성화해|enable\b|\bon\b)/i.test(text.replace(/비활성화/g,'')))
    fail('끄는 기능과 켜는 기능을 나누어 요청합니다.');
  if(file){
    if(!base.fileTransfer&&denyLinks.test(text)&&!/(?:업로드|파일\s*전송|\buploads?\b)/i.test(text))
      fail('파일 전송이 꺼져 있습니다. 공개 링크를 별도로 해제할 필요가 없습니다.');
    const removing=!acl.test(text)&&off.test(text);
    if(removing){
      options.fileTransfer=false;
      delete options.fileAccess;
      delete options.filePublicLinks;
    }else{
      options.fileTransfer=true;
      Object.assign(options,filePolicy(text,base));
    }
  }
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
  return options;
}

// Controller Manager owns ordinary generated files. Regenerate through its
// versioned metadata only when the live source still matches that template.
async function ordinary(table,ctx){
  authorize(ctx);
  const basePath='/api/'+table;
  const live=listRegisteredControllers().filter(c=>c.basePath===basePath);
  if(live.length!==1||!live[0].file)return null;
  validatePolicy({basePath,fileNamespace:'0'.repeat(24)});
  const registered=live[0];
  const service=new ControllerMetaService();
  const info=await service.findById(registered.name);
  if(!info?.generatedSource||info.origin!=='workspace'||info.studioManagedFiles||
    !info.registered||info.controller_type!=='DB'||info.basePath!==basePath)return null;
  const meta=readMeta(registered.file);
  if(!meta||meta.name!==registered.name||meta.basePath!==basePath||meta.mci||
    !Array.isArray(meta.routes)||meta.description?.startsWith('AI 작업실 · ')||info.source!==readFileSync(registered.file,'utf8'))return null;
  const controllerDigest=digest(info.source);
  const revision=digest([controllerDigest,meta,registered.routes.map(r=>[r.method,r.path,r.handler,r.guard])]);
  const base={table,basePath,controllerDigest,controllerName:registered.name,ordinary:true,transferRevision:revision,
    fileTransfer:meta.fileTransfer===true,fileAccess:meta.fileAccess??'admin',filePublicLinks:meta.filePublicLinks??'off'};
  for(const expected of managedFileRoutes(meta)){
    if(!registered.routes.some(r=>r.method.toUpperCase()===expected.method&&r.path===expected.path&&
        r.handler===expected.handlerName&&(r.guard?.type==='auth')===expected.auth&&
        digest(r.guard?.roles??[])===digest(expected.roles)))conflict('등록된 파일 API와 설정이 일치하지 않습니다.');
  }
  authorize(ctx);
  return {service,meta,base};
}
export async function ordinaryFileTarget(table,ctx){
  return (await ordinary(table,ctx))?.base;
}
function ordinaryPlan(snapshot,changes){
  const {base,meta}=snapshot;
  const {table,basePath}=base;
  if(typeof changes.fileTransfer!=='boolean')fail('파일 전송 사용 여부를 지정합니다.');
  const policy={fileTransfer:changes.fileTransfer,fileAccess:changes.fileAccess??base.fileAccess,
    filePublicLinks:changes.filePublicLinks??base.filePublicLinks};
  const spec={...base,...policy,...(policy.fileTransfer?{fileApi:basePath+'/files'}:{})};
  const routes=managedFileRoutes({...meta,...policy,fileNamespace:meta.fileNamespace??'0'.repeat(24)})
    .map(({method,path})=>({method,path:basePath+path}));
  const operations=['기존 업무 컨트롤러 설정 · '+basePath,policy.fileTransfer?
    '파일 전송 · '+basePath+'/files · fileAccess='+policy.fileAccess+' · filePublicLinks='+policy.filePublicLinks:
    '이미지 전송 경로 해제 · 저장한 파일은 유지'];
  const warnings=[];
  if(policy.fileTransfer&&policy.filePublicLinks!=='off')warnings.push('공개할 파일만 visibility=public을 지정합니다. 공개 주소를 가진 사람은 로그인 없이 해당 파일을 받습니다.');
  if(policy.fileTransfer&&policy.fileAccess==='members')warnings.push('회원 공유 공간에서는 공개 링크가 없어도 로그인한 일반 회원끼리 파일을 볼 수 있습니다.');
  if(base.filePublicLinks!=='off')warnings.push('공개 설정을 바꾸어도 기존 링크는 영구 삭제되지 않습니다. 필요한 링크는 먼저 해제합니다.');
  return {spec,table,basePath,routes,operations,warnings,fingerprint:digest(spec)};
}
async function managed(table,ctx){
  authorize(ctx);
  const snapshot=await ordinary(table,ctx);
  if(snapshot)return snapshot;
  const info=await tableInfo(table);
  const base=getManagedCrud(table,info);
  if(!base?.actions?.length){
    conflict('일반 컨트롤러를 먼저 등록합니다. 직접 편집한 소스는 자동으로 변경할 수 없습니다.');
  }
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
  const table=transferTarget(input);
  const base=await managed(table,ctx);
  const prev=input.previous;
  if(base.base?.ordinary){
    if(stream.test(input.text)||tuning.test(input.text))fail('일반 컨트롤러의 실시간 알림은 컨트롤러 편집기에서 설정합니다.');
    const current=prev?.table===table&&prev.transferRevision===base.base.transferRevision?prev:base.base;
    return ordinaryPlan(base,transferSettings(input.text,current));
  }
  // Preserve pending settings only while their original owner matches. A later
  // request cannot reinstate stale CRUD fields, access policy or operations.
  const current=prev?.table===table&&prev.transferRevision===digest(base)?
    {...base,realtime:prev.realtime,fileTransfer:prev.fileTransfer,fileAccess:prev.fileAccess,filePublicLinks:prev.filePublicLinks,heartbeatSeconds:prev.heartbeatSeconds,notifyOn:prev.notifyOn}:base;
  const spec=normalizeCrud(transferSettings(input.text,current));
  const draft=await inspectCrud(spec,ctx);
  authorize(ctx);
  return present(draft,base);
}

export async function applyTransfer(spec,ctx={}){
  authorize(ctx);
  const expected=typeof ctx.expected==='string'?ctx.expected:ctx.expected?.fingerprint;
  if(!expected)conflict('변경 내용을 먼저 확인합니다.');
  const base=await managed(spec?.table,ctx);
  if(base.base?.ordinary){
    const draft=ordinaryPlan(base,spec);
    if(digest(spec)!==draft.fingerprint||expected!==draft.fingerprint)conflict('컨트롤러 설정이 변경됐습니다. 다시 확인합니다.');
    const {fileTransfer,fileAccess,filePublicLinks}=spec;
    authorize(ctx);
    const result=await base.service.update(base.meta.name,{...base.meta,fileTransfer,fileAccess,filePublicLinks});
    if(!result.registered)conflict('컨트롤러 등록 결과를 확인합니다.');
    const current=await ordinaryFileTarget(spec.table,ctx);
    if(!current||current.fileTransfer!==fileTransfer||fileTransfer&&
       (current.fileAccess!==fileAccess||current.filePublicLinks!==filePublicLinks))
      conflict('적용한 파일 설정과 실제 등록 상태가 다릅니다. 컨트롤러에서 확인합니다.');
    return {...draft,registered:true};
  }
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
