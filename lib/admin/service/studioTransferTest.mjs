// Only the server chooses routes. The model never sees the attachment or its name.
import {randomUUID,createHash} from 'node:crypto';
import {imageFormat,IMAGE_MAX_BYTES} from '../../../src/core/uploads.js';
import {digest,fail,conflict} from './studioCrudSchema.mjs';
import {requestHere} from './studioApiTest.mjs';
import {tableName} from './studioPlanner.mjs';

const hash=b=>createHash('sha256').update(b).digest('hex');
const name=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:jpg|png|webp)$/;
const files=/파일|업로드|사진|이미지|첨부|file|upload|image/i;
const events=/SSE|실시간|이벤트|알림|event stream/i;
export function transferTestKind(text,upload){
  if(upload)return 'upload';
  if(/추가|설정|활성|생성|만들|바꿔|수정|위젯|켜|끄|비활성|enable|configure|create|disable/i.test(text))return;
  if(files.test(text)&&/(?:목록|리스트|list)/i.test(text))return 'list';
  if(events.test(text)&&/(?:테스트|시험|연결.{0,6}확인|접속.{0,5}확인|test|check)/i.test(text))return 'events';
  if(files.test(text)&&/(?:업로드|올려|전송해|upload)/i.test(text))return 'upload';
}
export function transferTable(text,prior){
  if(/https?:|[?#%\\]|\.\.|\/api\/(?![a-z][a-z0-9_]*(?:\/(?:events|files))?(?![a-z0-9_/]))/i.test(text))
    fail('테이블 이름만 지정합니다. 현재 서버의 등록된 주소를 사용합니다.');
  const table=text.match(/\/api\/([a-z][a-z0-9_]*)/i)?.[1]||
    text.match(/(?:^|\s)([a-z][a-z0-9_]*)(?:에|의|에서|\s+)\s*(?:파일|사진|이미지|SSE|실시간|첨부|업로드)/i)?.[1]||
    (/간식/.test(text)?'snack':tableName(text))||prior;
  if(!table)fail('대상 테이블 이름을 입력합니다. 예를 들어 snack의 SSE 연결을 시험합니다.');
  return table.toLowerCase();
}
function attachment(upload){
  const {filename,fileBase64:b}=upload||{};
  const ext=typeof filename==='string'&&filename.match(/^[^\\/\0-\x1f]{1,180}\.(jpg|jpeg|webp|png)$/i)?.[1].toLowerCase();
  if(!ext||typeof b!=='string'||b.length>Math.ceil(IMAGE_MAX_BYTES/3)*4)fail('5MB 이하의 JPG, PNG, WebP 한 장을 첨부합니다.');
  const bytes=Buffer.from(b,'base64');
  const mime='image/'+(ext==='jpg'?'jpeg':ext);
  if(!bytes.length||bytes.length>IMAGE_MAX_BYTES||bytes.toString('base64')!==b)fail('이미지 용량과 인코딩을 확인합니다.');
  try{imageFormat(bytes,mime);}catch{fail('확장자와 실제 이미지 형식이 일치하는지 확인합니다.');}
  return {bytes,mime,extension:ext==='jpeg'?'jpg':ext,sha256:hash(bytes)};
}
export function inspectTransferTest(target,action,upload){
  const {table,basePath,controllerDigest}=target;
  if(!table||basePath!=='/api/'+table||!controllerDigest)conflict('등록한 업무 API를 확인합니다.');
  const streaming=action==='events',sending=action==='upload';
  if(streaming?!target.realtime:!target.fileTransfer)fail(table+' 컨트롤러에 '+(streaming?'실시간 알림':'파일 전송')+' 기능을 먼저 추가합니다.');
  const path=basePath+(streaming?'/events':sending?'/files/multipart?profile=image':'/files/?profile=image');
  const blob=sending?attachment(upload):null;
  const spec={table,basePath,controllerDigest,path,action,sha256:blob?.sha256};
  return {spec,blob,fingerprint:digest(spec),routes:[{method:sending?'POST':'GET',path}],
    operations:sending?[blob.mime+' · '+blob.bytes.length.toLocaleString('en-US')+' bytes','파일을 한 번 업로드하고 다시 내려받아 원본과 SHA-256 값을 비교합니다.']:
      [streaming?'실시간 연결의 시작 이벤트를 확인하고 시험 연결을 닫습니다.':'저장한 이미지 목록을 조회합니다.'],
    warnings:sending?['실제 파일이 서버의 비공개 폴더에 남습니다.']:[]};
}
export async function runTransferTest(spec,ctx){
  const {expected,req}=ctx;
  if(expected?.fingerprint!==digest(spec))conflict('승인한 시험 요청이 변경됐습니다.');
  const {action,basePath,path}=spec;
  const signal=AbortSignal.any([ctx.signal,AbortSignal.timeout(20000)]);
  try{
    if(action!=='upload'){
      const apiResult=await requestHere(req,'GET',path,null,signal,{stream:action==='events'});
      if(apiResult.statusCode!==200)fail('연결에 실패했습니다. HTTP '+apiResult.statusCode+' 응답과 권한을 확인합니다.');
      return {apiResult,routes:expected.routes,operations:expected.operations};
    }
    const {bytes,mime,extension}=expected.blob;
    if(hash(bytes)!==spec.sha256)conflict('첨부 이미지가 변경됐습니다.');
    const boundary='Aidot'+randomUUID();
    const data=Buffer.concat([Buffer.from('--'+boundary+'\r\nContent-Disposition: form-data; name="file"; filename="image.'+extension+'"\r\nContent-Type: '+mime+'\r\n\r\n'),bytes,Buffer.from('\r\n--'+boundary+'--\r\n')]);
    await ctx.progress?.('transfer_test','현재 서버로 이미지 한 장을 보냅니다.');
    const sent=await requestHere(req,'POST',path,null,signal,{multipart:{data,type:'multipart/form-data; boundary='+boundary}});
    const fileName=sent.body?.data?.fileName;
    if(sent.statusCode!==200||typeof fileName!=='string'||!name.test(fileName))fail('업로드 응답을 확인합니다. HTTP '+sent.statusCode+'입니다. 다시 보내기 전에 파일 목록을 조회합니다.');
    await ctx.progress?.('transfer_test','저장한 파일을 다시 받아 원본과 비교합니다.');
    const url=basePath+'/files/'+fileName;
    const received=await requestHere(req,'GET',url,null,signal,{binary:true});
    if(received.statusCode!==200||!received.bytes?.equals(bytes))fail('저장 후 원본과 동일한 파일을 확인하지 못했습니다. 파일 목록을 확인합니다.');
    return {routes:[...expected.routes,{method:'GET',path:url}],operations:['업로드 및 다운로드 완료 · 원본과 일치합니다.'],
      apiResult:{...sent,elapsedMs:sent.elapsedMs+received.elapsedMs,body:{fileName,url,size:bytes.length,sha256:spec.sha256,verified:true,downloadStatus:received.statusCode}}};
  }catch(e){
    if(e.studio)throw e;
    fail(action==='upload'?'전송 결과를 확인할 수 없습니다. 다시 보내기 전에 파일 목록을 확인합니다.':'연결 응답을 확인하지 못했습니다. 현재 서버의 접속 상태와 설정을 확인합니다.',502);
  }
}
