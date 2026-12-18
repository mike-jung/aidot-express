import { escapeAttr } from '../screens/helpers.js';

export const hasFileTransfer = project => (project?.screens || []).some(screen =>
  screen?.rows?.some(row=>row?.widgets?.some(widget=>widget?.kind==='fileTransfer')));

export function fileTransferMarkup(widget) {
  const config = escapeAttr(JSON.stringify(widget.config || {}));
  return `<FileTransferWidget title="${escapeAttr(widget.title || '')}" :config="${config}" />`;
}

// One browser implementation for Vue, React and both console previews.
// No File, token, server response or object URL belongs in a saved project.
export const transferSource = String.raw`
const IMAGE_PATH = /^\/uploads\/images\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:jpg|png|webp)$/;
const MAX_BYTES = 5 * 1024 * 1024;
const types = ['image/jpeg', 'image/png', 'image/webp'];

function imageUrl(value, origin) {
  const input=String(value || '').trim();
  const path=input.startsWith(origin+'/') ? input.slice(origin.length) : input;
  if (!IMAGE_PATH.test(path)) throw Error('이 서버의 /uploads/images/ 이미지 주소를 입력하세요.');
  return path;
}

function transferPanel(root, config, endpoint, session, canLogin) {
  const api = config.api === '/api/uploads' ? '/api/uploads' : '/api/note-files';
  const url = path => new URL(endpoint(path), document.baseURI);
  const base = url(api);
  const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname);
  const maxMB = Math.max(1, Math.min(5, Math.floor(+config.maxMB || 5)));
  const format = n=>n.toLocaleString('ko-KR')+' B';
  let current = null, token = '', localUrl = '', serverUrl = '', stopped=false;
  let operation;

  function node(parent, tag, text='', cls='') {
    const el=document.createElement(tag);
    el.className=cls;
    if (text) el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(parent, label, click, style='outline-primary') {
    const el=node(parent,'button',label,'btn btn-sm btn-'+style);
    el.type='button';
    el.onclick=click;
    return el;
  }
  function field(parent, label, type='text') {
    const wrap=node(parent,'label',label,'flex-grow-1 small fw-semibold');
    const el=node(wrap,'input','','form-control mt-1');
    el.type=type;
    return el;
  }
  function picture(parent, label) {
    const card=node(parent,'section','','border rounded-3 p-3');
    node(card,'strong',label,'d-block mb-2');
    const panel=node(card,'div','','rounded-3 bg-body-tertiary text-secondary');
    panel.style.cssText='display:grid;place-items:center;min-height:138px;border:1px dashed var(--bs-border-color,#cbd5e1)';
    const placeholder=node(panel,'small','이미지 없음');
    const img=node(panel,'img');
    img.alt=label;
    img.hidden=true;
    img.style.cssText='width:100%;height:155px;object-fit:contain';
    const caption=node(card,'div','','small pt-2 text-break');
    return (src, name='')=>{
      img.hidden=!src;
      placeholder.hidden=!!src;
      if(src)img.src=src;else img.removeAttribute('src');
      img.alt=label+' '+name;
      caption.textContent=name;
    };
  }
  const panel=node(root,'div','','d-grid gap-3');
  panel.style.gridTemplateColumns='minmax(0,1fr)';
  const auth=node(panel,'details','','border rounded-3 p-2');
  const summary=node(auth,'summary','업무 계정 로그인 · 관리자 권한 필요','small fw-semibold');
  const login=node(auth,'form','','d-flex flex-wrap gap-2 align-items-end p-2');
  const username=field(login,'아이디');
  const password=field(login,'비밀번호','password');
  username.autocomplete='username';
  password.autocomplete='current-password';
  username.required=password.required=true;
  const signIn=button(login,'로그인',null,'primary');
  signIn.type='submit';
  const signOut=button(auth,'인증 해제',()=>{ token=''; resetPrivate(); authState(); message('인증을 해제했습니다.'); });
  function authState(){
    auth.hidden=!canLogin || !!session();
    auth.open=!auth.hidden && !token;
    login.hidden=!!token;
    login.classList.toggle('d-flex',!token);
    signOut.hidden=!token;
    summary.textContent=token?'업무 계정 로그인 완료':'업무 계정 로그인 · 관리자 권한 필요';
  }
  authState();
  const choose=field(panel,config.chooseLabel || '이미지 선택','file');
  choose.accept=types.join(',');
  const hint=node(panel,'small','PNG · JPEG · WebP 한 장, 최대 '+maxMB+' MB. 공개 주소로 저장되므로 개인정보가 없는 이미지만 선택하세요.','text-body-secondary');
  hint.id='image-hint-'+Math.random().toString(36).slice(2);
  choose.setAttribute('aria-describedby',hint.id);
  const pics=node(panel,'div','','d-grid gap-2');
  pics.style.gridTemplateColumns='repeat(auto-fit,minmax(min(212px,100%),1fr))';
  const preview=picture(pics,'선택한 이미지');
  const stored=picture(pics,'서버 이미지');
  const actions=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const upload=button(actions,config.submitLabel || '업로드',()=>run(send),'primary');
  const reset=button(actions,'선택 해제',()=>{resetPrivate(); message('');choose.focus();},'outline-secondary');
  const cancel=button(actions,'전송 취소',()=>operation?.abort(),'outline-danger');
  const status=node(panel,'div','','small fw-semibold');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.setAttribute('aria-atomic','true');
  const row=node(panel,'div','','d-flex flex-wrap align-items-end gap-2');
  const location=field(row,'이미지 주소');
  location.placeholder='/uploads/images/…';
  location.autocomplete='off';
  const view=button(row,'주소로 조회',()=>run(signal=>retrieve(location.value,signal)));
  const download=node(row,'a','내려받기','btn btn-sm btn-success');
  const server=node(panel,'div','','d-grid gap-2');
  server.hidden=config.showList===false;
  server.classList.toggle('d-grid',!server.hidden);
  const list=button(server,'서버 목록',()=>run(loadList),'outline-secondary');
  const items=node(server,'div','','list-group overflow-auto');
  items.style.maxHeight='210px';
  function message(text,error=false){
    status.classList.toggle('text-danger',error);
    status.classList.toggle('text-primary',!error);
    status.textContent=text;
  }
  function busy(on){
    panel.setAttribute('aria-busy',String(on));
    for(const el of panel.querySelectorAll('button,input'))el.disabled=on;
    upload.disabled=on || !current;
    cancel.hidden=!on;
    cancel.disabled=false;
    view.disabled=on || !location.value.trim();
    download.hidden=on || !serverUrl;
  }
  function clearServer(){
    if(serverUrl)URL.revokeObjectURL(serverUrl);
    stored('');
    serverUrl='';
    download.hidden=true;
    download.removeAttribute('href');
  }
  function resetPrivate(){
    if(localUrl)URL.revokeObjectURL(localUrl);
    localUrl='';
    current=null;
    preview('');
    clearServer();
    items.replaceChildren();
    choose.value=location.value='';
    busy(false);
  }
  location.oninput=()=>{clearServer();message('');view.disabled=!location.value.trim();};
  location.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();view.click();}};
  choose.onchange=()=>{
    const file=choose.files?.[0];
    if(localUrl)URL.revokeObjectURL(localUrl);
    localUrl='';
    current=null;
    preview('');
    clearServer();
    location.value='';
    message('');
    if(file){
      if(!types.includes(file.type)||!file.size||file.size>maxMB*1024*1024){
        choose.value='';
        message('PNG, JPEG, WebP 중 '+maxMB+' MB 이하의 이미지 한 장을 선택하세요.',true);
      }else{
        current=file;
        localUrl=URL.createObjectURL(file);
        preview(localUrl,file.name+' · '+format(file.size));
        message('선택한 이미지를 확인하고 업로드하세요.');
      }
    }
    busy(false);
  };
  busy(false);

  async function run(fn){
    if(operation || stopped)return;
    const task=operation=new AbortController();
    busy(true);
    const timeout=setTimeout(()=>task.abort('timeout'),45000);
    try{
      if(base.protocol!=='https:' && !(local && base.protocol==='http:'))throw Error('HTTPS 연결을 사용하세요.');
      await fn(task.signal);
    }catch(error){
      if(!stopped)message(task.signal.aborted
        ? (task.signal.reason==='timeout'?'요청 시간이 지났습니다.':'요청을 취소했습니다.')+' 전송 여부는 서버 목록에서 확인하세요.'
        : error instanceof TypeError ? '서버 주소와 인증서, 연결 상태를 확인하세요.' : error.message,true);
    }finally{
      clearTimeout(timeout);
      operation=null;
      if(!stopped)busy(false);
    }
  }
  async function request(path, signal, body, sign=false){
    const authToken=session()||token;
    if(!authToken && !sign) {
      authState();
      throw Error('관리자 권한이 있는 업무 계정으로 먼저 로그인하세요.');
    }
    const headers=sign ? {'Content-Type':'application/json'} : {Authorization:'Bearer '+authToken};
    const response=await fetch(url(path),{method:body?'POST':'GET',headers,body,signal,redirect:'error',credentials:'omit',cache:'no-store'});
    if(response.status===401){token='';authState();throw Error(sign?'로그인 정보를 확인하세요.':'로그인을 다시 확인하세요.');}
    if(response.status===403)throw Error(sign?'로그인하려면 이 앱과 API를 같은 HTTPS 주소에서 여세요.':'관리자 권한과 서버의 허용 출처를 확인하세요.');
    if(response.status===404)throw Error('API 경로를 확인하세요. NoteFileController 또는 내장 업로드 API가 필요합니다.');
    if(response.status===413)throw Error('서버의 허용 용량을 초과했습니다.');
    if(response.status===415)throw Error('이미지 형식과 파일 내용을 확인하세요.');
    if(!response.ok)throw Error('요청 실패 (HTTP '+response.status+')');
    const value=await response.json();
    return value?.data?.data ?? value?.data ?? value;
  }
  login.onsubmit=e=>{
    e.preventDefault();
    run(async signal=>{
      message('로그인 중…');
      const payload=JSON.stringify({username:username.value.trim(),password:password.value,requestCode:crypto.randomUUID()});
      password.value='';
      const data=await request('/api/auth/login',signal,payload,true);
      if(!data?.accessToken)throw Error('추가 인증이 필요한 계정입니다. 앱에서 로그인한 뒤 다시 시도하세요.');
      token=data.accessToken;
      username.value='';
      authState();
      message('로그인했습니다.');
    });
  };

  async function retrieve(value,signal,original){
    const path=imageUrl(value,base.origin);
    clearServer();
    location.value=path;
    message('서버에서 이미지 확인 중…');
    // Only a public image path on the same API server is allowed. Never forward credentials.
    const response=await fetch(new URL(path,base.origin),{signal,redirect:'error',credentials:'omit',cache:'no-store'});
    const mime=response.headers.get('content-type')?.split(';')[0];
    if(!response.ok || !types.includes(mime) || +response.headers.get('content-length')>MAX_BYTES)
      throw Error('서버 이미지 경로와 파일 형식을 확인하세요.');
    const reader=response.body.getReader();
    let size=0;
    const chunks=[];
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX_BYTES){await reader.cancel();throw Error('내려받기 허용 용량을 초과했습니다.');}
      chunks.push(value);
    }
    const blob=new Blob(chunks,{type:mime});
    if(!size)throw Error('서버 파일이 비어 있습니다.');
    if(original){
      const bytes=new Uint8Array(await original.arrayBuffer());
      const result=new Uint8Array(await blob.arrayBuffer());
      if(bytes.length!==result.length || bytes.some((b,i)=>b!==result[i]))throw Error('원본과 서버 파일이 일치하지 않습니다.');
    }
    signal.throwIfAborted();
    serverUrl=URL.createObjectURL(blob);
    download.download=path.split('/').pop();
    download.href=serverUrl;
    stored(serverUrl,download.download+' · '+format(size));
    message(original?'업로드 완료 · 원본과 서버 파일 일치':'서버 이미지 확인 완료');
  }
  async function send(signal){
    if(!current)return;
    const file=current;
    clearServer();location.value='';
    message('업로드 중…');
    const form=new FormData();
    form.append('file',file,file.name);
    const result=await request(api+'/multipart?profile=image',signal,form);
    const path=imageUrl(result?.url,base.origin);
    if(result.fileName!==path.split('/').pop()||result.size!==file.size)throw Error('서버가 반환한 파일 정보가 일치하지 않습니다.');
    await retrieve(path,signal,file);
  }
  async function loadList(signal){
    items.replaceChildren();
    message('서버 목록 조회 중…');
    const rows=await request(api+'/?profile=image',signal);
    if(!Array.isArray(rows))throw Error('서버 목록 응답을 확인하세요.');
    const images=rows.filter(row=>IMAGE_PATH.test(row?.url) && row.size>0 && row.size<=MAX_BYTES);
    for(const row of images){
      const el=button(items,'',()=>run(task=>retrieve(row.url,task)));
      el.className='list-group-item list-group-item-action small text-break';
      node(el,'span',row.url.split('/').pop());
      node(el,'small',' · '+format(row.size),'text-secondary');
    }
    message('서버 이미지 '+images.length+'개'+(images.length?' · 선택하면 확인할 수 있습니다.':''));
  }
  return ()=>{
    stopped=true;
    operation?.abort();
    token='';
    password.value='';
    resetPrivate();
    root.replaceChildren();
  };
}
`;

export const transferModule = `import { apiUrl, getAccessToken } from '@/api/axios';
${transferSource}
export function attachImageTransfer(root,config){
  return transferPanel(root, config, apiUrl, getAccessToken, true);
}
`;

export const transferVue = `<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { attachImageTransfer } from '@/api/imageTransfer';
const props=defineProps({title:String,config:Object});
const panel=ref(null);
let dispose;
onMounted(()=>{dispose=attachImageTransfer(panel.value,props.config);});
onBeforeUnmount(()=>dispose?.());
</script>
<template>
  <section class="card p-3" :aria-label="title || '파일 전송'">
    <h3 v-if="title" class="h6 mb-3">{{title}}</h3>
    <div ref="panel"></div>
  </section>
</template>
`;

export const transferReact = `import {useRef,useEffect} from 'react';
import {attachImageTransfer} from '@/api/imageTransfer';
export default function FileTransferWidget({config}){
  const panel=useRef(null);
  useEffect(()=>attachImageTransfer(panel.current,config),[config]);
  return <div ref={panel} />;
}
`;

export const transferPreview = `${transferSource}
const FileTransferWidget={
  props:{title:String,config:Object},
  mounted(){
    this.dispose=transferPanel(this.$refs.root,this.config,path=>path,()=>window.__previewToken,false);
  },
  beforeUnmount(){this.dispose?.();},
  template:'<section class="card p-3"><h3 v-if="title" class="h6 mb-3">{{title}}</h3><div ref="root"></div></section>'
};
`;

export const transferProxy=project=>hasFileTransfer(project)
  ? "        '/uploads/images/': { target, changeOrigin: true, secure: true },\n" : '';

export const transferHelp=project=>hasFileTransfer(project)?String.raw`
## 파일 전송

내부 시험용 이미지만 사용하세요. 이미지 주소는 공개됩니다.

1. 서버에 NoteFileController를 등록하거나 속성에서 내장 /api/uploads를 선택하세요.
2. 관리자 역할이 있는 **업무 계정**으로 로그인합니다. 앱 세션이 없으면 위젯의 업무 로그인에서 입력합니다.
   아이디와 비밀번호는 환경 파일이나 소스 코드에 저장하지 마세요.
3. 공개 가능한 PNG, JPEG 또는 WebP 한 장을 선택하고 업로드하세요. 최대 5 MB입니다.
4. 원본 일치 표시와 이미지 주소를 확인하세요. 서버 목록이나 주소로 다시 조회한 뒤 내려받을 수 있습니다.

## 시험용 서버에 배포하기

콘솔의 화면 미리보기에서는 현재 관리자 세션을 사용합니다. 별도 개발 포트에서 실행하면
서버가 로그인 출처를 거부할 수 있습니다. 다음은 Windows 시험 서버에서 앱과 API를
같은 HTTPS 주소로 여는 방법입니다. 새 폴더에서만 진행하세요.

~~~powershell
$root = Read-Host 'AidotExpress 설치 폴더 경로'
$public = Join-Path $root 'app\public'
if (!(Test-Path -LiteralPath $public -PathType Container)) { throw '설치 경로를 확인하세요.' }
$dest = Join-Path $public 'transfer-lab'
if (Test-Path -LiteralPath $dest) { throw '이미 사용 중인 경로입니다.' }
$env:VITE_APP_BASE = '/public/transfer-lab/'
npm.cmd install
if ($LASTEXITCODE -ne 0) { throw '의존성 설치 실패' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw '빌드 실패' }
Copy-Item -LiteralPath '.\dist' -Destination $dest -Recurse
~~~

브라우저에서 https://127.0.0.1:7901/public/transfer-lab/index.html 을 엽니다.
설치 경로와 포트는 환경에 맞추세요. 경로에 직접 다시 접속할 때는 index.html로 시작하세요.
다른 앱을 빌드하기 전 PowerShell을 닫거나 VITE_APP_BASE 값을 원래대로 복원하세요.
운영 배포는 같은 HTTPS 주소의 /api/와 /uploads/images/를 Aidot Express로 전달하고,
앱 화면 경로만 index.html로 연결합니다. 관리자 콘솔의 원래 파일은 교체하지 마세요.
`:'';
