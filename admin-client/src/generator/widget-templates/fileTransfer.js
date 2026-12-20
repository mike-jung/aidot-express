import { escapeAttr } from '../screens/helpers.js';


const managedRoute = /^\/api\/([a-z][a-z0-9]*(?:_[a-z0-9]+)*)\/files$/;
const reservedRoute = /^(?:admin|aidot|auth|oauth|internal|system|config|health|metrics|workspace|api|mci|eai|uploads?|events|users?|security|secure|session|backup|license|lab|sse|ai_studio|constructor|prototype)(?:_|$)/;
export function validTransferApi(value) {
  if (value === '/api/note-files' || value === '/api/uploads') return true;
  const table = typeof value === 'string' && value.length <= 59 && managedRoute.exec(value)?.[1];
  return !!table && table.length <= 48 && !reservedRoute.test(table);
}

export const hasFileTransfer = project => (project?.screens || []).some(screen =>
  screen?.rows?.some(row=>row?.widgets?.some(widget=>widget?.kind==='fileTransfer')));

export function fileTransferMarkup(widget) {
  const config = escapeAttr(JSON.stringify(widget.config || {}));
  return `<FileTransferWidget title="${escapeAttr(widget.title || '')}" :config="${config}" />`;
}

// One browser implementation for Vue, React and both console previews.
// No File, token, server response or object URL belongs in a saved project.
const english = lang => String(lang || '').startsWith('en');
// Older saved projects already contain the Korean default labels. Leave custom
// captions and the original project untouched when exporting in English.
export function withTransferLabels(project, lang) {
  if (!english(lang) || !hasFileTransfer(project)) return project;
  const localize = widget => {
    if (widget?.kind !== 'fileTransfer') return widget;
    const config = { ...widget.config };
    if (config.chooseLabel === '이미지 선택') config.chooseLabel = 'Choose an image';
    if (config.submitLabel === '업로드') config.submitLabel = 'Upload';
    return { ...widget, config };
  };
  const screens = project.screens.map(screen => !screen?.rows ? screen : {
    ...screen, rows: screen.rows.map(row => !row?.widgets ? row : {
      ...row, widgets: row.widgets.map(localize),
    }),
  });
  return { ...project, screens };
}

function transferSourceFor(lang) {
  // Quotes in a translation must remain data in the generated JavaScript.
  const tr = (ko, en) => JSON.stringify(english(lang) ? en : ko);
  return String.raw`
const MANAGED_ROUTE = ${managedRoute};
const RESERVED_ROUTE = ${reservedRoute};
const IMAGE_NAME = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.(?:jpg|png|webp)$/;
const MAX_BYTES = 5 * 1024 * 1024;
const types = ['image/jpeg', 'image/png', 'image/webp'];

function transferPanel(root, config, endpoint, session, canLogin) {
  const api = config.api ?? '/api/note-files';
  const table = typeof api==='string' && api.length<=59 && MANAGED_ROUTE.exec(api)?.[1];
  const managed = !!table && table.length<=48 && !RESERVED_ROUTE.test(table);
  if (!managed && api !== '/api/note-files' && api !== '/api/uploads') {
    root.textContent=${tr('파일 전송 API 경로를 확인합니다. 예시 /api/product/files', 'Check the file transfer API path, for example /api/product/files.')};
    return ()=>root.replaceChildren();
  }
  const folder = managed ? api+'/' : '/uploads/images/';
  function validImage(path){
    return typeof path==='string' && path.startsWith(folder) && IMAGE_NAME.test(path.slice(folder.length));
  }
  function imageUrl(value, origin){
    const input=String(value || '').trim();
    const path=input.startsWith(origin+'/') ? input.slice(origin.length) : input;
    if(!validImage(path)) throw Error(${tr('이 서버의 ', 'Enter an image URL under ')}+folder+${tr(' 이미지 주소를 입력합니다.', ' on this server.')});
    return path;
  }
  const url = path => new URL(endpoint(path), document.baseURI);
  const base = url(api);
  const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname);
  const maxMB = Math.max(1, Math.min(5, Math.floor(+config.maxMB || 5)));
  const format = n=>n.toLocaleString(${tr('ko-KR', 'en-US')})+' B';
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
    const placeholder=node(panel,'small',${tr('이미지 없음', 'No image')});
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
  const summary=node(auth,'summary',${tr('업무 계정 로그인 · 관리자 권한 필요', 'Sign in with an application account · Admin role required')},'small fw-semibold');
  const login=node(auth,'form','','d-flex flex-wrap gap-2 align-items-end p-2');
  const username=field(login,${tr('아이디', 'Username')});
  const password=field(login,${tr('비밀번호', 'Password')},'password');
  username.autocomplete='username';
  password.autocomplete='current-password';
  username.required=password.required=true;
  const signIn=button(login,${tr('로그인', 'Sign in')},null,'primary');
  signIn.type='submit';
  const signOut=button(auth,${tr('인증 해제', 'Clear credentials')},()=>{ token=''; resetPrivate(); authState(); message(${tr('인증을 해제했습니다.', 'Credentials cleared.')}); });
  function authState(){
    auth.hidden=!canLogin || !!session();
    auth.open=!auth.hidden && !token;
    login.hidden=!!token;
    login.classList.toggle('d-flex',!token);
    signOut.hidden=!token;
    summary.textContent=token?${tr('업무 계정 로그인 완료', 'Signed in with an application account')}:${tr('업무 계정 로그인 · 관리자 권한 필요', 'Sign in with an application account · Admin role required')};
  }
  authState();
  const choose=field(panel,config.chooseLabel || ${tr('이미지 선택', 'Choose an image')},'file');
  choose.accept=types.join(',');
  const privacy=managed
    ? ${tr(' MB. 목록, 미리보기와 내려받기에는 관리자 인증이 필요합니다.', ' MB. The list, preview and download all require administrator access.')}
    : ${tr(' MB. 공개 주소로 저장되므로 개인정보가 없는 이미지만 선택합니다.', ' MB. The image URL will be public. Choose a file with no personal information.')};
  const hint=node(panel,'small',${tr('PNG · JPEG · WebP 한 장, 최대 ', 'One PNG, JPEG or WebP image, up to ')}+maxMB+privacy,'text-body-secondary');
  hint.id='image-hint-'+Math.random().toString(36).slice(2);
  choose.setAttribute('aria-describedby',hint.id);
  const pics=node(panel,'div','','d-grid gap-2');
  pics.style.gridTemplateColumns='repeat(auto-fit,minmax(min(212px,100%),1fr))';
  const preview=picture(pics,${tr('선택한 이미지', 'Selected image')});
  const stored=picture(pics,${tr('서버 이미지', 'Server image')});
  const actions=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const upload=button(actions,config.submitLabel || ${tr('업로드', 'Upload')},()=>run(send),'primary');
  const reset=button(actions,${tr('선택 해제', 'Clear selection')},()=>{resetPrivate(); message('');choose.focus();},'outline-secondary');
  const cancel=button(actions,${tr('전송 취소', 'Cancel transfer')},()=>operation?.abort(),'outline-danger');
  const status=node(panel,'div','','small fw-semibold');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.setAttribute('aria-atomic','true');
  const row=node(panel,'div','','d-flex flex-wrap align-items-end gap-2');
  const location=field(row,${tr('이미지 주소', 'Image URL')});
  location.placeholder=folder+'…';
  location.autocomplete='off';
  const view=button(row,${tr('주소로 조회', 'View by URL')},()=>run(signal=>retrieve(location.value,signal)));
  const download=node(row,'a',${tr('내려받기', 'Download')},'btn btn-sm btn-success');
  const server=node(panel,'div','','d-grid gap-2');
  server.hidden=config.showList===false;
  server.classList.toggle('d-grid',!server.hidden);
  const list=button(server,${tr('서버 목록', 'List server images')},()=>run(loadList),'outline-secondary');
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
        message(${tr('PNG, JPEG, WebP 중 ', 'Choose one PNG, JPEG or WebP image, up to ')}+maxMB+${tr(' MB 이하의 이미지 한 장을 선택하세요.', ' MB.')},true);
      }else{
        current=file;
        localUrl=URL.createObjectURL(file);
        preview(localUrl,file.name+' · '+format(file.size));
        message(${tr('선택한 이미지를 확인하고 업로드하세요.', 'Check the selected image before uploading.')});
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
      if(base.protocol!=='https:' && !(local && base.protocol==='http:'))throw Error(${tr('HTTPS 연결을 사용하세요.', 'Use an HTTPS connection.')});
      await fn(task.signal);
    }catch(error){
      if(!stopped)message(task.signal.aborted
        ? (task.signal.reason==='timeout'?${tr('요청 시간이 지났습니다.', 'The request timed out.')}:${tr('요청을 취소했습니다.', 'Request canceled.')})+${tr(' 전송 여부는 서버 목록에서 확인하세요.', ' Check the server list to see if the transfer completed.')}
        : error instanceof TypeError ? ${tr('서버 주소와 인증서, 연결 상태를 확인하세요.', 'Check the server address, certificate and network connection.')} : error.message,true);
    }finally{
      clearTimeout(timeout);
      operation=null;
      if(!stopped)busy(false);
    }
  }
  async function request(path,signal,body,sign=false,binary=false){
    const authToken=session()||token;
    if(!authToken && !sign) {
      authState();
      throw Error(${tr('관리자 권한이 있는 업무 계정으로 먼저 로그인하세요.', 'Sign in with an application account that has the admin role.')});
    }
    const target=url(path);
    if(target.origin!==base.origin || target.username || target.password || target.hash ||
       (binary && (!managed || !validImage(path))))throw Error(${tr('파일 서버 주소를 확인합니다.', 'Check the file server address.')});
    const headers=sign ? {'Content-Type':'application/json'} : {Authorization:'Bearer '+authToken};
    const response=await fetch(target,{method:body?'POST':'GET',headers,body,signal,redirect:'error',credentials:'omit',cache:'no-store'});
    if(response.status===401){token='';resetPrivate();authState();throw Error(sign?${tr('로그인 정보를 확인하세요.', 'Check your username and password.')}:${tr('로그인을 다시 확인하세요.', 'Sign in again.')});}
    if(response.status===403)throw Error(sign?${tr('로그인하려면 이 앱과 API를 같은 HTTPS 주소에서 여세요.', 'To sign in, serve the app and API from the same HTTPS origin.')}:${tr('관리자 권한과 서버의 허용 출처를 확인하세요.', 'Check your admin role and the allowed origins on the server.')});
    if(response.status===404 && managed)throw Error(${tr('등록한 파일 전송 주소와 파일 이름을 확인합니다.', 'Check the registered file API path and file name.')});
    if(response.status===404)throw Error(${tr('API 경로를 확인하세요. NoteFileController 또는 내장 업로드 API가 필요합니다.', 'Check the API path. Enable NoteFileController or the built-in upload API.')});
    if(response.status===413)throw Error(${tr('서버의 허용 용량을 초과했습니다.', 'The file exceeds the server size limit.')});
    if(response.status===415)throw Error(${tr('이미지 형식과 파일 내용을 확인하세요.', 'Check the image format and file contents.')});
    if(!response.ok)throw Error(${tr('요청 실패 (HTTP ', 'Request failed (HTTP ')}+response.status+')');
    if(binary)return response;
    const value=await response.json();
    return value?.data?.data ?? value?.data ?? value;
  }
  login.onsubmit=e=>{
    e.preventDefault();
    run(async signal=>{
      message(${tr('로그인 중…', 'Signing in…')});
      const payload=JSON.stringify({username:username.value.trim(),password:password.value,requestCode:crypto.randomUUID()});
      password.value='';
      const data=await request('/api/auth/login',signal,payload,true);
      if(!data?.accessToken)throw Error(${tr('추가 인증이 필요한 계정입니다. 앱에서 로그인한 뒤 다시 시도하세요.', 'This account requires additional verification. Sign in through the app and try again.')});
      token=data.accessToken;
      username.value='';
      authState();
      message(${tr('로그인했습니다.', 'Signed in.')});
    });
  };

  async function retrieve(value,signal,original){
    const path=imageUrl(value,base.origin);
    clearServer();
    location.value=path;
    message(${tr('서버에서 이미지 확인 중…', 'Checking the image on the server…')});
    // Authenticate only the validated path under this specific private file API.
    // Public images never receive credentials.
    const response=managed ? await request(path,signal,undefined,false,true) : await fetch(new URL(path,base.origin),{signal,redirect:'error',credentials:'omit',cache:'no-store'});
    const mime=response.headers.get('content-type')?.split(';')[0];
    if(!response.ok || !types.includes(mime) || +response.headers.get('content-length')>MAX_BYTES)
      throw Error(${tr('서버 이미지 경로와 파일 형식을 확인하세요.', 'Check the server image path and file type.')});
    const reader=response.body.getReader();
    let size=0;
    const chunks=[];
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX_BYTES){await reader.cancel();throw Error(${tr('내려받기 허용 용량을 초과했습니다.', 'The file exceeds the download size limit.')});}
      chunks.push(value);
    }
    const blob=new Blob(chunks,{type:mime});
    if(!size)throw Error(${tr('서버 파일이 비어 있습니다.', 'The server file is empty.')});
    if(original){
      const bytes=new Uint8Array(await original.arrayBuffer());
      const result=new Uint8Array(await blob.arrayBuffer());
      if(bytes.length!==result.length || bytes.some((b,i)=>b!==result[i]))throw Error(${tr('원본과 서버 파일이 일치하지 않습니다.', 'The server file differs from the original.')});
    }
    signal.throwIfAborted();
    serverUrl=URL.createObjectURL(blob);
    download.download=path.split('/').pop();
    download.href=serverUrl;
    stored(serverUrl,download.download+' · '+format(size));
    message(original?${tr('업로드 완료 · 원본과 서버 파일 일치', 'Upload complete · The server file matches the original.')}:${tr('서버 이미지 확인 완료', 'Server image verified.')});
  }
  async function send(signal){
    if(!current)return;
    const file=current;
    clearServer();location.value='';
    message(${tr('업로드 중…', 'Uploading…')});
    const form=new FormData();
    form.append('file',file,file.name);
    const result=await request(api+'/multipart?profile=image',signal,form);
    const path=imageUrl(result?.url,base.origin);
    if(result.fileName!==path.split('/').pop()||result.size!==file.size)throw Error(${tr('서버가 반환한 파일 정보가 일치하지 않습니다.', 'The server returned inconsistent file details.')});
    await retrieve(path,signal,file);
  }
  async function loadList(signal){
    items.replaceChildren();
    message(${tr('서버 목록 조회 중…', 'Loading the server list…')});
    const rows=await request(api+'/?profile=image',signal);
    if(!Array.isArray(rows))throw Error(${tr('서버 목록 응답을 확인하세요.', 'Check the server list response.')});
    const images=rows.filter(row=>validImage(row?.url) && (!managed || row.url===folder+row.fileName) && Number.isSafeInteger(row.size) && row.size>0 && row.size<=MAX_BYTES);
    for(const row of images){
      const el=button(items,'',()=>run(task=>retrieve(row.url,task)));
      el.className='list-group-item list-group-item-action small text-break';
      node(el,'span',row.url.split('/').pop());
      node(el,'small',' · '+format(row.size),'text-secondary');
    }
    message(${tr('서버 이미지 ', 'Images on the server: ')}+images.length+${tr('개', '')}+(images.length?${tr(' · 선택하면 확인할 수 있습니다.', ' · Select an image to view it.')}:''));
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
}

export const transferSource = transferSourceFor('ko');
export const transferModuleFor = lang => `import { apiUrl, getAccessToken, onAccessTokenChange } from '@/api/axios';
${transferSourceFor(lang)}
export function attachImageTransfer(root,config){
  const attach=()=>transferPanel(root,config,apiUrl,getAccessToken,true);
  let dispose=attach();
  const unsubscribe=onAccessTokenChange(()=>{ dispose(); dispose=attach(); });
  return ()=>{ unsubscribe(); dispose(); };
}
`;

export const transferVueFor = lang => `<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { attachImageTransfer } from '@/api/imageTransfer';
const props=defineProps({title:String,config:Object});
const panel=ref(null);
let dispose;
onMounted(()=>{dispose=attachImageTransfer(panel.value,props.config);});
onBeforeUnmount(()=>dispose?.());
</script>
<template>
  <section class="card p-3" :aria-label="title || '${english(lang) ? 'File transfer' : '파일 전송'}'">
    <h3 v-if="title" class="h6 mb-3">{{title}}</h3>
    <div ref="panel"></div>
  </section>
</template>
`;

export const transferModule = transferModuleFor('ko');
export const transferVue = transferVueFor('ko');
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

export function transferHelp(project, lang) {
  if (!hasFileTransfer(project)) return '';
  const en = english(lang);
  const privateApis = [...new Set((project.screens || []).flatMap(screen => (screen.rows || []).flatMap(row =>
    (row.widgets || []).filter(w => w.kind === 'fileTransfer' && validTransferApi(w.config?.api) &&
      managedRoute.test(w.config.api)).map(w => w.config.api))))];
  const endpoints=privateApis.join(', ');
  const safety = !privateApis.length ? '' : en ? `
## Private image API

The following paths require administrator access for uploads, lists and downloads: ${endpoints}.
Sign in using an application account with the admin role. Upload one PNG, JPEG or WebP image within the widget limit.
Compare the server preview to the selected image. Download the verified image using the widget.
The image address alone does not grant access. The public image examples below use different endpoints.
` : `
## 비공개 이미지 전송

업로드, 목록, 내려받기에 관리자 인증이 필요한 주소는 ${endpoints}입니다.
관리자 역할의 업무 계정으로 로그인하고 설정한 용량 안에서 PNG, JPEG, WebP 중 한 장을 올립니다.
서버 미리보기와 원본이 일치하는지 확인한 다음 위젯에서 내려받습니다.
주소만으로는 이미지를 열 수 없습니다. 아래 공개 이미지 예시는 다른 주소를 사용합니다.
`;
  const instructions = en ? `
## File transfer

### Public image examples (/api/note-files, /api/uploads)

Use only test images that are safe to share. Image URLs are public.

1. Register NoteFileController on the server or select the built-in /api/uploads endpoint in the widget settings.
2. Sign in with an **application account** that has the admin role. If there is no app session, sign in through the widget.
   Never store usernames or passwords in environment files or source code.
3. Choose and upload one PNG, JPEG or WebP image of up to 5 MB.
4. Check that the server file matches the original and review the image URL.
   Open it from the server list or by URL to download it again.

## Deploy to a test server

The console preview uses the current admin session. The server may reject sign-in
from a separate development port. On a Windows test server, use a new directory
to serve the app and API from the same HTTPS origin.
` : `
## 파일 전송

### 공개 이미지 실습 (/api/note-files, /api/uploads)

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

`;
  const script = String.raw`~~~powershell
$root = Read-Host '${en ? 'AidotExpress installation directory' : 'AidotExpress 설치 폴더 경로'}'
$public = Join-Path $root 'app\public'
if (!(Test-Path -LiteralPath $public -PathType Container)) { throw '${en ? 'Check the installation directory.' : '설치 경로를 확인하세요.'}' }
$dest = Join-Path $public 'transfer-lab'
if (Test-Path -LiteralPath $dest) { throw '${en ? 'The destination already exists.' : '이미 사용 중인 경로입니다.'}' }
$env:VITE_APP_BASE = '/public/transfer-lab/'
npm.cmd install
if ($LASTEXITCODE -ne 0) { throw '${en ? 'Dependency installation failed.' : '의존성 설치 실패'}' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw '${en ? 'Build failed.' : '빌드 실패'}' }
Copy-Item -LiteralPath '.\dist' -Destination $dest -Recurse
~~~
`;
  const after = en ? `
Open https://127.0.0.1:7901/public/transfer-lab/index.html in your browser.
Adjust the installation path and port to match your server. Use index.html for direct visits.
Before building another app, close PowerShell or restore the previous VITE_APP_BASE value.
In production, forward /api/ and /uploads/images/ on the same HTTPS origin to Aidot Express.
Route only app pages to index.html. Keep the original admin console files intact.
` : `
브라우저에서 https://127.0.0.1:7901/public/transfer-lab/index.html 을 엽니다.
설치 경로와 포트는 환경에 맞추세요. 경로에 직접 다시 접속할 때는 index.html로 시작하세요.
다른 앱을 빌드하기 전 PowerShell을 닫거나 VITE_APP_BASE 값을 원래대로 복원하세요.
운영 배포는 같은 HTTPS 주소의 /api/와 /uploads/images/를 Aidot Express로 전달하고,
앱 화면 경로만 index.html로 연결합니다. 관리자 콘솔의 원래 파일은 교체하지 마세요.
`;
  return safety + instructions + script + after;
}
