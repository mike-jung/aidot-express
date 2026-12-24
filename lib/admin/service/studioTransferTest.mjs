// Only the server chooses routes. The model never sees the attachment or its name.
import {randomUUID,createHash} from 'node:crypto';
import {imageFormat,IMAGE_MAX_BYTES} from '../../../src/core/uploads.js';
import {digest,fail,conflict} from './studioCrudSchema.mjs';
import {requestHere} from './studioApiTest.mjs';
import {isTransfer,transferTarget} from './studioTransfer.mjs';

const hash=b=>createHash('sha256').update(b).digest('hex');
const name=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:jpg|png|webp|pdf|txt|csv)$/;
const files=/(?:파일|문서(?:\s*(?:목록|첨부|업로드|다운로드|전송))|업로드|다운로드|사진|이미지|첨부|\b(?:files?|attachments?|documents?|uploads?|uploaded|downloads?|images?|photos?)\b)/i;
const events=/SSE|실시간|이벤트|알림|event stream/i;
const identifier=/\b[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.(?:jpg|png|webp|pdf|txt|csv)\b/g;
const reading=/(?:목록|리스트|조회|등록된|올린|올려둔|올렸|저장된|업로드한|업로드된|사진들|이미지들|무슨|뭐가|어떤|보여|있는지|\b(?:list|show|find|view|see|which|uploaded|stored|available|what|display)\b)/i;
const ordinal=/(?:첫\s*번째|두\s*번째|세\s*번째|\d+\s*번(?:째)?|\b(?:first|second|third)\b)/i;
const recent=/(?:최신|최근|마지막|방금|\b(?:latest|newest|last|most recent)\b)/i;
const fetchFile=/(?:다운로드|내려\s*받|내려\s*줘|받아\s*줘|다시\s*받|열어\s*줘|\b(?:download|retrieve|fetch)\b)/i;
const unrelated=/(?:보안성?\s*검토|security\s*review|코드|로그\s*파일|설정\s*파일|소스|화면|위젯|디자이너|프론트|프런트|배포|원격|외부|미들웨어|전문|서버\s*명령|로컬\s*(?:pc|컴퓨터)|\b(?:code|source|config|log|widget|designer|screen|deploy|remote|external|eai|mci)\b|\.(?:m?js|vue|sql|json|html|xml|jsx|ts)\b)/i;
// A narrowly scoped read, not a rewriting rule for arbitrary negative text.
export function onlyFileList(text){
  const request=text.trim().replace(/[?.!？]+$/,'');
  const ko=request.match(/^(?:([a-z][a-z0-9_]{0,47}|제품|간식|상품)\s*(?:(?:컨|콘)트롤러)?(?:의|에|에서)?\s*)?(?:파일|이미지|사진)(?:을|를|은|는)?\s*(?:업로드(?:하)?|올리)지\s*말고\s*[,，]?\s*(?:파일\s*)?목록만\s*(?:보여|조회해|확인해|알려)(?:\s*(?:줘|주세요))?$/i);
  if(ko)return (ko[1]?ko[1]+' 컨트롤러의 ':'')+'파일 목록';
  const en=request.match(/^(?:please\s+)?(?:do not|don['’]t)\s+upload(?:\s+(?:any|the))?(?:\s+(?:files?|images?))?[, ]+\s*(?:just|only)\s+(?:list|show)(?:\s+(?:me|the|my))*\s+(?:files|images)(?:\s+(?:for|on|in)\s+(?:the\s+)?([a-z][a-z0-9_]{0,47})(?:\s+controller)?)?$/i);
  return en?'List files'+(en[1]?' on '+en[1]+' controller':''):'';
}
const links=/(?:공개\s*(?:링크|주소|여부|상태)|비로그인\s*(?:조회|다운로드)|public (?:link|url|access)|fileAccess|filePublicLinks|visibility|who can (?:see|download|upload)|로그인\s*없이)/i;
function singleFileLink(text,previous){
  if(unrelated.test(text)||/[?？]|알려|가능|방법|예시|여부|권한|설정|허용|기능|전체|모두|모든|어떻게|\b(?:what|which|how|example|settings|permissions?|enable|allow|all|any)\b/i.test(text))return;
  const implicit=previous?.kind==='transfer_test'&&previous?.status==='done'&&previous?.result?.apiResult?.body?.fileName;
  const selection=text.match(identifier)||ordinal.test(text)||recent.test(text)||implicit;
  if(!/(?:공개|publish|revoke|public link)/i.test(text))return;
  if(!selection&&!/(?:공개\s*(?:링크|주소)(?:를|을)?\s*(?:해제|폐기|만들|생성|발급)|\b(?:revoke|publish|unpublish|create a public link)\b)/i.test(text))return;
  if(/(?:공개(?:\s*(?:링크|주소))?(?:를|을)?\s*(?:해제|취소|삭제|폐기|끊|없애)|\b(?:revoke|unpublish)\b)/i.test(text))return 'unpublish';
  if(!/비공개|취소|제거|금지|해제|없이|\b(?:no|not|without|private)\b/i.test(text)&&
     /(?:공개(?:해|하자)|공개\s*(?:링크|주소)(?:를|을)?\s*(?:만들|생성|발급)|\bpublish\b|\b(?:make|create|generate|issue)\b.{0,16}public link)/i.test(text))return 'publish';
}
function publicUpload(text){
  if(/비공개|공개.{0,15}(?:금지|없이|제외|말고|해제|취소|불가)|\b(?:without|not|private|never|no)\b/i.test(text))return false;
  return /(?:visibility=public|공개(?:로|해|하도록)|공개\s*(?:링크|주소)(?:도|를|을|까지)?\s*(?:만들|생성|발급)|\bpublish\b|\b(?:with|create|generate|make)(?: a| the)? public link\b)/i.test(text);
}
export function transferTestKind(text,upload,previous){
  if(upload)return 'upload';
  const selected=singleFileLink(text,previous);
  if(selected)return selected;
  if(!unrelated.test(text)&&links.test(text)&&!isTransfer(text,previous)&&
    /(?:[?？]|누가|뭐야|있어|알려|어떤|보여|확인|없어|가능|설정은|상태|여부|\b(?:show|check|what|can|who|how|is|does|which)\b)/i.test(text))return 'details';
  const prior=previous?.kind==='transfer_test'&&previous.status==='done'&&previous.spec?.action!=='events';
  if(unrelated.test(text)||isTransfer(text,previous)||
    /추가|활성화|생성|만들|바꿔|변경|삭제|지워|수정|켜|끄|비활성|\b(?:add|enable|configure|create|disable|remove|delete|modify|change)\b/i.test(text))return;
  if(events.test(text)&&/(?:테스트|시험|연결.{0,6}확인|접속.{0,5}확인|test|check)/i.test(text))return 'events';
  if(!files.test(text)){
    // A file list remains the subject only for short, implicit follow-ups.
    if(!prior||!(/^(?:(?:그럼|그중|그\s*중에서|그러면|방금|다시|지금|총)\s*)?(?:목록|몇\s*(?:개|장)|첫\s*번째|두\s*번째|세\s*번째|\d+\s*번|내려\s*받|받아\s*줘|다시\s*보여)/.test(text)||
      /^(?:please\s+)?(?:how many(?:\s+(?:are there|of them|in total))?[?!. ]*$|(?:show|list|fetch|retrieve)\s+(?:me\s+)?(?:the\s+)?(?:first|second|third|list|latest|them)\b)/i.test(text)))return;
  }
  if(/(?:주소|경로|URL|형식|포맷|확장자|지원|최대|제한|크기\s*제한|용량|설정|권한|엔드포인트|업로드\s*방법|어떻게|\b(?:path|url|endpoint|route|format|extensions?|types?|limits?|supports?|permitted|how (?:can|do|to)|settings|permissions?)\b)/i.test(text))
    return 'details';
  if(/(?:몇\s*(?:개|건|장)|개수|갯수|건수|수량|총\s*\d*개|how many|\bcount\b)/i.test(text))return 'count';
  if(/\/files\/multipart\b|(?:업로드|파일\s*전송)\s*(?:테스트|시험)|\btest (?:the )?(?:image |file )?upload\b/i.test(text))return 'upload';
  if(text.match(identifier)||fetchFile.test(text)||((ordinal.test(text)||recent.test(text))&&!/목록|\blist\b/i.test(text)))return 'download';
  if(reading.test(text)||/\/files\/?(?:\?profile=image)?(?:$|[\s.!?])/i.test(text))return 'list';
  if(/(?:업로드|올려|전송해|\bupload\b)/i.test(text))return 'upload';
}
export function transferTable(text,prior){
  return transferTarget({text,previous:prior?{table:prior}:null},true);
}

function fileSelection(text,previous,table){
  const names=text.match(identifier)||[];
  if(names.length>1||names.length&&!name.test(names[0]))fail('서버가 반환한 파일 이름 한 개를 지정합니다.');
  if(names.length)return {fileName:names[0]};
  if(/\.(?:png|jpg|jpeg|webp|svg|pdf|txt|csv|zip|gif)\b/i.test(text))fail('개인 파일 이름 대신 서버가 반환한 파일 이름 또는 목록 번호를 사용합니다.');
  const prior=previous?.spec?.table===table&&previous?.kind==='transfer_test'&&previous.status==='done'?previous.result?.apiResult?.body:null;
  const n=ordinal.exec(text)?.[0];
  if(n){
    const position=/^첫|first/i.test(n)?1:/^두|second/i.test(n)?2:/^세|third/i.test(n)?3:parseInt(n,10);
    if(!Number.isSafeInteger(position)||position<1||position>50)fail('목록의 1~50번 안에서 파일 하나를 선택합니다.');
    if(Array.isArray(prior?.data)){
      const fileName=prior.data[position-1]?.fileName;
      if(!name.test(fileName))fail('방금 확인한 목록에 해당 번호가 없습니다.');
      return {fileName};
    }
    return {position};
  }
  if(prior?.fileName&&name.test(prior.fileName)&&!/(?:최신|최근|마지막|latest|newest)/i.test(text))return {fileName:prior.fileName};
  if(recent.test(text))return {position:1};
  return {};
}
const documents={pdf:'application/pdf',txt:'text/plain',csv:'text/csv'};
const asksDocument=/(?:일반\s*파일|문서|문서용|텍스트\s*파일|profile=file|\b(?:documents?|pdf|csv|txt|general files?)\b)/i;
function documentType(bytes,extension){
  if(extension==='pdf'){
    if(bytes.length<10||bytes.subarray(0,5).toString('latin1')!=='%PDF-'||
        !bytes.subarray(-1024).toString('latin1').includes('%%EOF'))fail('PDF 파일 형식을 확인합니다.');
  }else{
    if(bytes.includes(0))fail('일반 텍스트 파일을 UTF-8로 저장합니다.');
    try{new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
    catch{fail('TXT와 CSV 파일을 UTF-8로 저장합니다.');}
  }
  return documents[extension];
}
function attachment(upload){
  const {filename,fileBase64:b}=upload||{};
  const ext=typeof filename==='string'&&filename.match(/^[^\\/\0-\x1f]{1,180}\.(jpg|jpeg|webp|png|pdf|txt|csv)$/i)?.[1].toLowerCase();
  if(!ext||typeof b!=='string'||b.length>Math.ceil(IMAGE_MAX_BYTES/3)*4)fail('5MB 이하의 JPG, PNG, WebP, PDF, TXT, CSV 파일 하나를 첨부합니다.');
  const bytes=Buffer.from(b,'base64');
  if(!bytes.length||bytes.length>IMAGE_MAX_BYTES||bytes.toString('base64')!==b)fail('파일 용량과 인코딩을 확인합니다.');
  if(Object.hasOwn(documents,ext))return {bytes,mime:documentType(bytes,ext),extension:ext,sha256:hash(bytes),profile:'file'};
  const mime='image/'+(ext==='jpg'?'jpeg':ext);
  try{imageFormat(bytes,mime);}catch{fail('확장자와 실제 이미지 형식이 일치하는지 확인합니다.');}
  return {bytes,mime,extension:ext==='jpeg'?'jpg':ext,sha256:hash(bytes),profile:'image'};
}
const say=(en,ko,english)=>en?english:ko;
export function inspectTransferTest(target,action,upload,{text='',previous,en=false}={}){
  const {table,basePath,controllerDigest}=target;
  if(!table||basePath!=='/api/'+table||!controllerDigest)conflict('등록한 업무 API를 확인합니다.');
  const streaming=action==='events',sending=action==='upload',linkChange=['publish','unpublish'].includes(action);
  const access=target.fileAccess??'admin',linksPolicy=target.filePublicLinks??'off';
  const publicRequested=sending&&publicUpload(text);
  if(!['events','upload','list','count','download','details','publish','unpublish'].includes(action))fail('파일 시험 대상을 확인합니다.');
  const prefix=basePath+'/files';
  if(action==='details'){
    const spec={table,basePath,controllerDigest,action};
    const routes=target.fileTransfer?[{method:'POST',path:prefix+'/multipart'},{method:'GET',path:prefix},{method:'GET',path:prefix+'/:fileName'}]:[];
    const scope=({admin:['관리자 전용','administrators only'],owner:['일반 사용자별 개인 보관','personal storage for app users'],members:['로그인한 일반 회원끼리 공유','shared storage for signed-in app users']})[access];
    const sharing=({off:['공개 링크를 만들 수 없습니다.','Public links are off.'],owner:['관리자와 업로더가 파일별 공개 링크를 만들 수 있습니다.','Admins and uploaders can create links for their own files.'],admin:['관리자만 공개 링크를 만들 수 있습니다.','Only admins can create public links.']})[linksPolicy];
    const policy='fileAccess='+access+', filePublicLinks='+linksPolicy;
    if(linksPolicy!=='off')routes.push({method:'GET',path:prefix+'/access'},{method:'POST',path:prefix+'/publish/:fileName'},{method:'POST',path:prefix+'/unpublish/:fileName'});
    const message=target.fileTransfer?say(en,
      table+' 파일 저장 범위는 '+scope[0]+'입니다. '+sharing[0]+' ('+policy+') 업로드에는 로그인이 필요합니다. 사진 한 장(PNG, JPEG, WebP, 최대 5MB)은 profile=image, 일반 첨부는 profile=file로 지정합니다. multipart/form-data의 file 칸에 넣습니다.'+
      (linksPolicy==='off'?'':' visibility=public으로 명시한 파일만 비로그인용 링크가 생깁니다. 생략하면 링크가 없습니다.'),
      table+' files use '+scope[1]+'. '+sharing[1]+' ('+policy+') Sign in to upload. Send one PNG, JPEG or WebP up to 5 MB with profile=image or use profile=file for a general attachment. Use the file field in multipart/form-data.'+
      (linksPolicy==='off'?'':' Set visibility=public for a link anyone can open without signing in. No link is created by default.')):
      say(en,table+'의 파일 전송 기능은 꺼져 있습니다. “'+table+' 컨트롤러에 파일 전송을 추가해 줘”라고 요청합니다.',
        'File transfer is off for '+table+'. Ask “Enable file transfer on the '+table+' controller.”');
    return {spec,routes,message,fingerprint:digest(spec)};
  }
  if(streaming?!target.realtime:!target.fileTransfer)fail(table+' 컨트롤러에 '+(streaming?'실시간 알림':'파일 전송')+' 기능을 먼저 추가합니다.');
  if((publicRequested||linkChange)&&linksPolicy==='off')fail('이 컨트롤러의 공개 링크 기능을 먼저 설정합니다. 파일은 변경하지 않았습니다.');
  if(linkChange){
    const {fileName}=fileSelection(text,previous,table);
    // Never resolve a moving list index when modifying a link.
    if(!fileName)fail('먼저 파일 목록을 조회한 후 번호를 지정하거나 서버에서 받은 파일 이름을 지정합니다.');
    const path=prefix+'/'+action+'/'+fileName;
    const spec={table,basePath,controllerDigest,path,action,fileName,profile:Object.hasOwn(documents,fileName.split('.').at(-1))?'file':'image'};
    return {spec,fingerprint:digest(spec),routes:[{method:'POST',path}],
      operations:[(action==='publish'?say(en,'선택한 파일의 공개 링크 생성','Create a public link for the selected file'):say(en,'선택한 파일의 공개 링크 해제','Revoke the public link for the selected file'))+' · '+fileName],
      warnings:[action==='publish'?say(en,'공개 주소를 가진 사람은 로그인 없이 이 파일을 받을 수 있습니다.','Anyone with the link can download this file without signing in.'):
        say(en,'이미 다운로드한 사본은 남습니다.','Copies already downloaded will remain.')],reviewRequired:action==='publish'};
  }
  const blob=sending?attachment(upload):null;
  const priorProfile=previous?.spec?.table===table&&previous?.kind==='transfer_test'&&previous.status==='done'?previous.spec?.profile:null;
  const profile=blob?.profile??(asksDocument.test(text)?'file':/이미지|사진|\b(?:images?|photos?|profile=image)\b/i.test(text)?'image':priorProfile??'image');
  const path=basePath+(streaming?'/events':(sending?'/files/multipart?profile=':'/files/?profile=')+profile);
  const which=action==='download'?fileSelection(text,previous,table):{};
  const spec={table,basePath,controllerDigest,path,action,profile,sha256:blob?.sha256,...which,...(publicRequested?{visibility:'public'}:{})};
  return {spec,blob,reviewRequired:publicRequested,fingerprint:digest(spec),routes:[{method:sending?'POST':'GET',path}],
    operations:sending?[blob.mime+' · '+blob.bytes.length.toLocaleString('en-US')+' bytes',say(en,'파일을 한 번 업로드하고 다시 내려받아 원본과 SHA-256 값을 비교합니다.','Upload once, download the saved file and verify its SHA-256 digest.')]:
      [streaming?say(en,'실시간 연결의 시작 이벤트를 확인하고 시험 연결을 닫습니다.','Check the opening event, then close the test connection.'):say(en,'저장한 파일 목록을 조회합니다.','List the saved files.')],
    warnings:publicRequested?[say(en,'visibility=public · 링크를 가진 사람은 로그인 없이 이 파일을 받을 수 있습니다.','visibility=public · Anyone with the link can download this file without signing in.')]:sending?[say(en,'실제 파일이 서버의 비공개 폴더에 남습니다.','The file will stay in private storage on this server.')]:[]};
}

async function readFiles(spec,ctx,en,signal){
  const {action,basePath,path}=spec;
  const routes=[];
  let fileName=spec.fileName;
  if(!fileName){
    const result=await requestHere(ctx.req,'GET',path,null,signal,{imageList:true});
    routes.push({method:'GET',path});
    const items=result.body?.data,n=result.fileCount;
    if(result.statusCode!==200||!Array.isArray(items)||!Number.isSafeInteger(n)||n<0||n>200)
      fail('파일 목록을 확인하지 못했습니다. HTTP '+result.statusCode+' 응답과 권한을 확인합니다.');
    const {fileCount,...apiResult}=result;
    const count=n===200?say(en,'200개 이상','at least 200'):say(en,n+'개',String(n));
    const itemsName=spec.profile==='file'?['문서가','Documents']:['이미지가','Images'];
    const message=!n?say(en, spec.table+'에 저장한 '+itemsName[0]+' 없습니다.', 'No '+itemsName[1].toLowerCase()+' have been saved for '+spec.table+'.'):
      say(en, spec.table+'에 저장한 '+itemsName[0]+' '+count+' 있습니다.'+(result.truncated?' 최신 항목부터 일부만 표시합니다.':''),
        itemsName[1]+' saved for '+spec.table+': '+count+'.'+(result.truncated?' Showing the most recent entries.':''));
    if(action!=='download'||!n)return {routes,apiResult,operations:ctx.expected.operations,message};
    if(!spec.position&&n>1)return {routes,apiResult,message:message+say(en,' 목록의 번호나 fileName을 지정합니다.',' Choose a list number or a fileName.')};
    fileName=items[(spec.position||1)-1]?.fileName;
    if(!name.test(fileName))fail('조회한 목록에 해당 번호가 없습니다. 파일 이름을 확인합니다.');
  }
  // Use only a generated image name. Never accept a URL from a list or user.
  if(!name.test(fileName))fail('파일 이름을 확인합니다.');
  const url=basePath+'/files/'+fileName;
  const {bytes,...received}=await requestHere(ctx.req,'GET',url,null,signal,{binary:true});
  if(received.statusCode!==200||!bytes?.length)fail('파일을 받지 못했습니다. HTTP '+received.statusCode+' 응답과 파일 목록을 확인합니다.');
  const ext=fileName.split('.').at(-1);
  const document=Object.hasOwn(documents,ext);
  const type=document?documentType(bytes,ext):'image/'+(ext==='jpg'?'jpeg':ext);
  if(!document)imageFormat(bytes,type);
  routes.push({method:'GET',path:url});
  return {routes,message:say(en,'서버에서 파일 하나를 내려받아 확인했습니다. 크기는 '+bytes.length+'바이트입니다.',
    'Downloaded and verified one file from the server ('+bytes.length+' bytes).'),
    apiResult:{...received,body:{fileName,url,size:bytes.length,type,sha256:hash(bytes)}}};
}
export async function runTransferTest(spec,ctx){
  const {expected,req}=ctx;
  if(expected?.fingerprint!==digest(spec))conflict('승인한 시험 요청이 변경됐습니다.');
  const {action,basePath,path}=spec;
  const en=req.body?.locale==='en'||ctx.en;
  const signal=AbortSignal.any([ctx.signal,AbortSignal.timeout(20000)].filter(Boolean));
  try{
    if(action==='details')return {message:expected.message,routes:expected.routes};
    if(['list','count','download'].includes(action))return await readFiles(spec,ctx,en,signal);
    if(['publish','unpublish'].includes(action)){
      const response=await requestHere(req,'POST',path,null,signal);
      const data=response.body?.data;
      if(response.statusCode!==200||data?.fileName!==spec.fileName||data?.published!==(action==='publish'))
        fail('공개 설정 결과와 파일 목록을 확인합니다. HTTP '+response.statusCode);
      return {routes:expected.routes,operations:expected.operations,
        apiResult:{...response,body:{fileName:spec.fileName,published:data.published}},
        message:data.published?say(en,'공개 링크를 만들었습니다. API 테스트의 파일 목록에서 해당 파일의 공개 링크를 복사합니다.','Link created. Copy the link from the file list in API Test.'):
          say(en,'공개 링크를 해제했습니다. 원본은 유지됩니다.','The link was revoked. The original file remains.')};
    }
    if(action!=='upload'){
      const apiResult=await requestHere(req,'GET',path,null,signal,{stream:action==='events'});
      if(apiResult.statusCode!==200)fail('연결에 실패했습니다. HTTP '+apiResult.statusCode+' 응답과 권한을 확인합니다.');
      return {apiResult,routes:expected.routes,operations:expected.operations};
    }
    const {bytes,mime,extension}=expected.blob;
    if(hash(bytes)!==spec.sha256)conflict('첨부 파일이 변경됐습니다.');
    const boundary='Aidot'+randomUUID();
    const data=Buffer.concat([Buffer.from((spec.visibility==='public'?'--'+boundary+'\r\nContent-Disposition: form-data; name=\"visibility\"\r\n\r\npublic\r\n':'')+'--'+boundary+'\r\nContent-Disposition: form-data; name="file"; filename="file.'+extension+'"\r\nContent-Type: '+mime+'\r\n\r\n'),bytes,Buffer.from('\r\n--'+boundary+'--\r\n')]);
    await ctx.progress?.('transfer_test','현재 서버로 파일 하나를 보냅니다.');
    const sent=await requestHere(req,'POST',path,null,signal,{multipart:{data,type:'multipart/form-data; boundary='+boundary}});
    const fileName=sent.body?.data?.fileName;
    if(sent.statusCode!==200||typeof fileName!=='string'||!name.test(fileName))fail('업로드 응답을 확인합니다. HTTP '+sent.statusCode+'입니다. 다시 보내기 전에 파일 목록을 조회합니다.');
    if(spec.visibility==='public'&&sent.body.data.published!==true)fail('공개 링크 발급 여부를 파일 목록에서 확인합니다.');
    await ctx.progress?.('transfer_test','저장한 파일을 다시 받아 원본과 비교합니다.');
    const url=basePath+'/files/'+fileName;
    const received=await requestHere(req,'GET',url,null,signal,{binary:true});
    if(received.statusCode!==200||!received.bytes?.equals(bytes))fail('저장 후 원본과 동일한 파일을 확인하지 못했습니다. 파일 목록을 확인합니다.');
    return {routes:[...expected.routes,{method:'GET',path:url}],operations:[say(en,'업로드 및 다운로드 완료 · 원본과 일치합니다.','The downloaded file matches the uploaded file.')],message:spec.visibility==='public'?say(en,'원본과 일치하며 공개 링크가 생성됐습니다. API 테스트에서 해당 파일의 링크를 복사합니다.','The file matches the original. Copy its public link from the file list in API Test.'):say(en,'서버에 저장한 파일과 원본이 일치합니다.','The downloaded file matches the original.'),
      apiResult:{...sent,elapsedMs:sent.elapsedMs+received.elapsedMs,body:{fileName,url,size:bytes.length,published:!!sent.body.data.published,sha256:spec.sha256,verified:true,downloadStatus:received.statusCode}}};
  }catch(e){
    if(e.studio)throw e;
    fail(action==='upload'?'전송 결과를 확인할 수 없습니다. 다시 보내기 전에 파일 목록을 확인합니다.':'연결 응답을 확인하지 못했습니다. 현재 서버의 접속 상태와 설정을 확인합니다.',502);
  }
}
