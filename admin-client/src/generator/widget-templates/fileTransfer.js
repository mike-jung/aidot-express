import { escapeAttr } from '../screens/helpers.js';


const managedRoute = /^\/api\/([A-Za-z][A-Za-z0-9_-]{0,47})\/files$/;
const reservedRoute = /^(?:admin|aidot|auth|oauth|internal|system|config|health|metrics|workspace|api|mci|eai|uploads?|events|users?|security|secure|session|backup|license|lab|sse|ai_studio|constructor|prototype)(?:[-_]|$)|^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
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
    if (config.chooseLabel === '파일 선택') config.chooseLabel = 'Choose a file';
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
const FILE_NAME = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\.[a-z0-9]{1,12}$/;
const SHARE_ID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const types = ['image/jpeg', 'image/png', 'image/webp'];

function transferPanel(root, config, endpoint, session, canLogin) {
  const api = config.api ?? '/api/note-files';
  const table = typeof api==='string' && api.length<=59 && MANAGED_ROUTE.exec(api)?.[1];
  const notes = api === '/api/note-files';
  const managed = notes || !!table && table.length<=48 && !RESERVED_ROUTE.test(table);
  if (!managed && api !== '/api/note-files' && api !== '/api/uploads') {
    root.textContent=${tr('파일 전송 API 경로를 확인합니다. 예시 /api/product/files', 'Check the file transfer API path, for example /api/product/files.')};
    return ()=>root.replaceChildren();
  }
  const attachment=managed && config.profile==='file';
  const profile=attachment ? notes ? '' : '?profile=file' : '?profile=image';
  const MAX_BYTES=(attachment?20:5)*1024*1024;
  const folder = notes ? api+'/download/' : managed ? api+'/' : '/uploads/images/';
  function validFilePath(path){
    return typeof path==='string' && path.startsWith(folder) && (attachment?FILE_NAME:IMAGE_NAME).test(path.slice(folder.length));
  }
  function verifiedPath(value, origin){
    const input=String(value || '').trim();
    const path=input.startsWith(origin+'/') ? input.slice(origin.length) : input;
    if(!validFilePath(path)) throw Error(${tr('이 서버의 ', 'Enter a file URL under ')}+folder+${tr(' 파일 주소를 입력합니다.', ' on this server.')});
    return path;
  }
  const url = path => new URL(endpoint(path), document.baseURI);
  const base = url(api);
  const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname);
  const maxMB = Math.max(1, Math.min(attachment?20:5, Math.floor(+config.maxMB || (attachment?20:5))));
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
    const placeholder=node(panel,'small',attachment ? ${tr('파일 없음', 'No file')} : ${tr('이미지 없음', 'No image')});
    const img=node(panel,'img');
    img.alt=label;
    img.hidden=true;
    img.style.cssText='width:100%;height:155px;object-fit:contain';
    const caption=node(card,'div','','small pt-2 text-break');
    return (src, name='')=>{
      img.hidden=!src;
      placeholder.hidden=!!src;
      if(attachment)placeholder.textContent=name ? ${tr('첨부 파일', 'Attachment')} : ${tr('파일 없음', 'No file')};
      if(src)img.src=src;else img.removeAttribute('src');
      img.alt=label+' '+name;
      caption.textContent=name;
    };
  }
  const panel=node(root,'div','','d-grid gap-3');
  panel.style.gridTemplateColumns='minmax(0,1fr)';
  const auth=node(panel,'details','','border rounded-3 p-2');
  const signInLabel=managed
    ? ${tr('업무 계정 로그인 · 서버에서 허용한 계정', 'Sign in with an app account allowed by the server')}
    : ${tr('업무 계정 로그인 · 관리자 권한 필요', 'Sign in with an application account · Admin role required')};
  const summary=node(auth,'summary',signInLabel,'small fw-semibold');
  const login=node(auth,'form','','d-flex flex-wrap gap-2 align-items-end p-2');
  const username=field(login,${tr('아이디', 'Username')});
  const password=field(login,${tr('비밀번호', 'Password')},'password');
  login.autocomplete=username.autocomplete=password.autocomplete='off';
  username.required=password.required=true;
  const signIn=button(login,${tr('로그인', 'Sign in')},null,'primary');
  signIn.type='submit';
  const signOut=button(auth,${tr('인증 해제', 'Clear credentials')},()=>{ token=''; resetPrivate(); resetPolicy(); authState(); message(${tr('인증을 해제했습니다.', 'Credentials cleared.')}); });
  function authState(){
    auth.hidden=!canLogin || !!session();
    auth.open=!auth.hidden && !token;
    login.hidden=!!token;
    login.classList.toggle('d-flex',!token);
    signOut.hidden=!token;
    summary.textContent=token?${tr('업무 계정 로그인 완료', 'Signed in with an application account')}:signInLabel;
  }
  authState();
  const accessInfo=node(panel,'strong','','small text-primary');
  accessInfo.setAttribute('aria-live','polite');
  const picker=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const choose=node(picker,'input');
  choose.type='file';
  choose.hidden=true;
  const pick=button(picker,config.chooseLabel || (attachment?${tr('파일 선택', 'Choose a file')}:${tr('이미지 선택', 'Choose an image')}),()=>choose.click());
  const noSelection=${tr('선택한 파일 없음', 'No file selected')};
  const selectedName=node(picker,'span',noSelection,'small text-break');
  selectedName.setAttribute('aria-live','polite');
  if(!attachment)choose.accept=types.join(',');
  const privacy=managed
    ? ${tr(' MB. 서버가 허용한 계정으로 로그인합니다.', ' MB. Sign in with an account allowed by the server.')}
    : ${tr(' MB. 공개 주소로 저장되므로 개인정보가 없는 이미지만 선택합니다.', ' MB. The image URL will be public. Choose a file with no personal information.')};
  const limitText=attachment ? ${tr('첨부 파일 한 개, 최대 ', 'One attachment, up to ')} : ${tr('PNG · JPEG · WebP 한 장, 최대 ', 'One PNG, JPEG or WebP image, up to ')};
  const hint=node(panel,'small',limitText+maxMB+privacy,'text-body-secondary');
  hint.id='image-hint-'+Math.random().toString(36).slice(2);
  pick.setAttribute('aria-describedby',hint.id);
  const pics=node(panel,'div','','d-grid gap-2');
  pics.style.gridTemplateColumns='repeat(auto-fit,minmax(min(212px,100%),1fr))';
  const preview=picture(pics,attachment?${tr('선택한 파일','Selected file')}:${tr('선택한 이미지', 'Selected image')});
  const stored=picture(pics,attachment?${tr('서버 파일','Server file')}:${tr('서버 이미지', 'Server image')});
  // A checked box applies to a single upload. Server policy and file ownership
  // are resolved for the current session and never persisted in the screen.
  const sharing=node(panel,'label','','small border rounded-3 p-2');
  const publishOnUpload=node(sharing,'input','','form-check-input me-2');
  publishOnUpload.type='checkbox';
  publishOnUpload.autocomplete='off';
  node(sharing,'span',${tr('이 파일을 업로드할 때 공개 링크를 만듭니다. 링크가 있으면 로그인 없이 받을 수 있습니다.', 'Create a public link for this upload. Anyone with the link can download this file without signing in.')});
  sharing.hidden=true;
  let canShare=false;
  function resetPolicy(){
    accessInfo.textContent='';
    canShare=false;
    sharing.hidden=true;
    publishOnUpload.checked=false;
  }
  async function readPolicy(signal){
    resetPolicy();
    if(!managed)return;
    const policy=await request(api+'/access',signal);
    signal.throwIfAborted();
    if(!policy)return;
    const label={admin:${tr('관리자 전용', 'Admin files')},owner:${tr('내 파일', 'My files')},members:${tr('회원 공유 파일', 'Shared member files')}};
    if(!Object.hasOwn(label,policy.scope))return;
    const scope=label[policy.scope];
    if(token)summary.textContent=${tr('업무 계정 로그인 완료', 'Signed in with an application account')}+' · '+scope;
    const validScope=Object.hasOwn(label,policy.access)&&(policy.scope==='admin'||policy.scope===policy.access);
    const allowed=validScope&&(policy.publicLinks==='owner'||(policy.publicLinks==='admin'&&policy.scope==='admin'));
    canShare=config.showPublicLinks!==false && allowed && policy.canPublish===true;
    const notices=token ? [] : [scope];
    if(canShare)notices.push(${tr('파일별 공개 가능', 'You can share individual files')});
    else if(config.showPublicLinks!==false)notices.push(${tr('공개 링크 사용 불가', 'Public links unavailable')});
    if(policy.scope==='members')notices.push(${tr('링크가 없어도 로그인한 회원은 파일을 볼 수 있습니다.', 'Signed-in members can open files even without a public link.')});
    accessInfo.textContent=notices.join(' · ');
    sharing.hidden=!canShare;
  }
  function checkedLink(record,name,required){
    const raw=record?.publicUrl;
    if(record?.fileName===name && !required && raw==null)return null;
    if(record?.fileName===name && required && typeof raw==='string'){
      const id=raw.slice(api.length+'/public/'.length).split('/')[0];
      if(SHARE_ID.test(id)&&raw===api+'/public/'+id+'/'+name){
        const target=url(raw);
        if(target.origin===base.origin&&!target.username&&!target.password&&!target.search&&!target.hash)return target.href;
      }
    }
    throw Error(${tr('공개 링크 응답을 확인할 수 없습니다. 서버 목록을 다시 조회합니다.', 'Could not verify the public link. Refresh the server list.')});
  }
  function showSharing(record){
    sharingTools.replaceChildren();
    sharingTools.hidden=true;
    if(!canShare||record?.canPublish!==true||!validFilePath(record.url)||record.url!==folder+record.fileName)return;
    const name=record.fileName;
    const link=checkedLink(record,name,record.publicUrl!=null);
    sharingTools.hidden=false;
    const box=node(sharingTools,'div','','d-flex flex-wrap align-items-center gap-2 border rounded-3 p-2');
    node(box,'strong',link ? ${tr('공개 링크 사용 중', 'Public link active')} : ${tr('공개 링크 없음', 'No public link')},'small');
    const change=publish=>run(async signal=>{
      const action=publish?'/publish/':'/unpublish/';
      const data=await request(api+action+name,signal,undefined,false,false,true);
      signal.throwIfAborted();
      checkedLink(data,name,publish);
      record.publicUrl=data.publicUrl;
      showSharing(record);
      message(publish?${tr('공개 링크를 만들었습니다.', 'Public link created.')} : ${tr('공개를 해제했습니다. 이미 받은 사본은 남습니다.', 'Public link revoked. Existing copies remain.')});
    });
    if(!link){
      const confirm=button(box,${tr('공개 링크 만들기', 'Create public link')},()=>{
        confirm.hidden=true;
        node(box,'span',${tr('이 파일은 링크가 있는 누구나 로그인 없이 받을 수 있습니다.', 'Anyone with this link can download the file without signing in.')},'small text-danger');
        button(box,${tr('이 파일 공개', 'Share this file')},()=>change(true),'primary');
        button(box,${tr('취소', 'Cancel')},()=>showSharing(record),'outline-secondary');
      });
      return;
    }
    button(box,${tr('링크 복사', 'Copy link')},()=>run(async signal=>{
      try{await navigator.clipboard.writeText(link);}
      catch{throw Error(${tr('브라우저의 클립보드 권한을 확인합니다.', 'Allow clipboard access in your browser.')});}
      signal.throwIfAborted();
      message(${tr('공개 링크를 복사했습니다. 공유할 사람에게만 보냅니다.', 'Link copied. Send it only to the intended recipients.')});
    }));
    button(box,${tr('공개 해제', 'Revoke link')},()=>change(false),'outline-danger');
  }

  const actions=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const upload=button(actions,config.submitLabel || ${tr('업로드', 'Upload')},()=>run(send),'primary');
  const reset=button(actions,${tr('선택 해제', 'Clear selection')},()=>{resetPrivate(); message('');pick.focus();},'outline-secondary');
  const cancel=button(actions,${tr('전송 취소', 'Cancel transfer')},()=>operation?.abort(),'outline-danger');
  const status=node(panel,'div','','small fw-semibold');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.setAttribute('aria-atomic','true');
  const row=node(panel,'div','','d-flex flex-wrap align-items-end gap-2');
  const location=field(row,attachment?${tr('파일 주소','File URL')}:${tr('이미지 주소', 'Image URL')});
  location.placeholder=folder+'…';
  location.autocomplete='off';
  const view=button(row,${tr('주소로 조회', 'View by URL')},()=>run(signal=>retrieve(location.value,signal)));
  const download=node(row,'a',${tr('내려받기', 'Download')},'btn btn-sm btn-success');
  const sharingTools=node(panel,'div');
  sharingTools.hidden=true;
  const server=node(panel,'div','','d-grid gap-2');
  server.hidden=config.showList===false;
  server.classList.toggle('d-grid',!server.hidden);
  const list=button(server,attachment?${tr('서버 목록','List server files')}:${tr('서버 목록', 'List server images')},()=>run(loadList),'outline-secondary');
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
    publishOnUpload.disabled=on||!canShare||!current;
    cancel.hidden=!on;
    cancel.disabled=false;
    view.disabled=on || !location.value.trim();
    download.hidden=on || !serverUrl;
  }
  function clearServer(){
    sharingTools.replaceChildren();
    sharingTools.hidden=true;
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
    publishOnUpload.checked=false;
    preview('');
    clearServer();
    items.replaceChildren();
    selectedName.textContent=noSelection;
    choose.value=location.value='';
    busy(false);
  }
  location.oninput=()=>{clearServer();message('');view.disabled=!location.value.trim();};
  location.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();view.click();}};
  choose.onchange=()=>{
    const file=choose.files?.[0];
    selectedName.textContent=noSelection;
    if(localUrl)URL.revokeObjectURL(localUrl);
    localUrl='';
    current=null;
    publishOnUpload.checked=false;
    preview('');
    clearServer();
    location.value='';
    message('');
    if(file){
      if((!attachment&&!types.includes(file.type))||!file.size||file.size>maxMB*1024*1024){
        choose.value='';
        message(limitText+maxMB+${tr(' MB입니다. 빈 파일은 사용할 수 없습니다.', ' MB. Empty files are not supported.')},true);
      }else{
        selectedName.textContent=file.name;
        current=file;
        if(!attachment)localUrl=URL.createObjectURL(file);
        preview(localUrl,file.name+' · '+format(file.size));
        message(${tr('선택한 파일을 확인하고 업로드합니다.', 'Check the selected file before uploading.')});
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
  async function request(path,signal,body,sign=false,binary=false,post=false){
    const authToken=session()||token;
    if(!authToken && !sign) {
      authState();
      throw Error(managed
        ? ${tr('서버에서 허용한 업무 계정으로 먼저 로그인합니다.', 'Sign in with an app account allowed by the server.')}
        : ${tr('관리자 권한이 있는 업무 계정으로 먼저 로그인하세요.', 'Sign in with an application account that has the admin role.')});
    }
    const target=url(path);
    if(target.origin!==base.origin || target.username || target.password || target.hash ||
       (binary && (!managed || !validFilePath(path))))throw Error(${tr('파일 서버 주소를 확인합니다.', 'Check the file server address.')});
    const headers=sign ? {'Content-Type':'application/json'} : {Authorization:'Bearer '+authToken};
    const response=await fetch(target,{method:post||body?'POST':'GET',headers,body,signal,redirect:'error',credentials:'omit',cache:'no-store'});
    if(response.status===401){token='';resetPrivate();resetPolicy();authState();throw Error(sign?${tr('로그인 정보를 확인하세요.', 'Check your username and password.')}:${tr('로그인을 다시 확인하세요.', 'Sign in again.')});}
    if(response.status===403)throw Error(sign
      ? ${tr('로그인하려면 이 앱과 API를 같은 HTTPS 주소에서 여세요.', 'To sign in, serve the app and API from the same HTTPS origin.')}
      : notes
        ? ${tr('이 계정에 파일 접근 권한이 없습니다. 서버의 NOTE_FILES_ACCESS 설정을 확인합니다.', 'This account cannot access these files. Check NOTE_FILES_ACCESS on the server.')}
        : ${tr('이 계정으로 요청할 수 없습니다. 파일 접근 및 공개 권한을 확인합니다.', 'Check the file access and sharing permissions for this account.')});
    // Older private controllers have no access endpoint. Every file operation
    // still checks the private response header, including the pre-upload list.
    if(managed && response.status===404 && path===api+'/access')return null;
    if(response.status===404 && managed)throw Error(${tr('등록한 파일 전송 주소와 파일 이름을 확인합니다.', 'Check the registered file API path and file name.')});
    if(response.status===404)throw Error(${tr('API 경로를 확인하세요. NoteFileController 또는 내장 업로드 API가 필요합니다.', 'Check the API path. Enable NoteFileController or the built-in upload API.')});
    if(response.status===413)throw Error(${tr('서버의 허용 용량을 초과했습니다.', 'The file exceeds the server size limit.')});
    if(response.status===415)throw Error(${tr('이미지 형식과 파일 내용을 확인하세요.', 'Check the image format and file contents.')});
    if(!response.ok)throw Error(${tr('요청 실패 (HTTP ', 'Request failed (HTTP ')}+response.status+')');
    if((notes||path===api+'/access'||post||canShare) && !sign && response.headers.get('X-Aidot-File-Access') !== 'private')
      throw Error(notes ? ${tr('최신 비공개 NoteFileController를 서버에 등록합니다.', 'Install the current private NoteFileController on the server.')} : ${tr('서버가 비공개 파일 API를 지원하는지 확인합니다.', 'Check that the server supports private files.')});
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
      try{
        authState();
        await readPolicy(signal);
      }catch(error){
        resetPolicy();
        token='';
        authState();
        throw error;
      }
      message(${tr('로그인했습니다.', 'Signed in.')});
    });
  };

  async function retrieve(value,signal,original,record){
    const path=verifiedPath(value,base.origin);
    clearServer();
    location.value=path;
    message(${tr('서버에서 파일 확인 중…', 'Checking the file on the server…')});
    // Authenticate only the validated path under this specific private file API.
    // Public images never receive credentials.
    const response=managed ? await request(path,signal,undefined,false,true) : await fetch(new URL(path,base.origin),{signal,redirect:'error',credentials:'omit',cache:'no-store'});
    const mime=response.headers.get('content-type')?.split(';')[0];
    if(!response.ok || !(types.includes(mime)||(attachment&&mime==='application/octet-stream')) || +response.headers.get('content-length')>MAX_BYTES)
      throw Error(${tr('서버 파일 경로와 형식을 확인합니다.', 'Check the server file path and file type.')});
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
    const blob=new Blob(chunks,{type:attachment?'application/octet-stream':mime});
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
    stored(attachment?'':serverUrl,download.download+' · '+format(size));
    if(record)showSharing(record);
    message(original?${tr('업로드 완료 · 원본과 서버 파일 일치', 'Upload complete · The server file matches the original.')}:${tr('서버 파일 확인 완료', 'Server file verified.')});
  }
  async function send(signal){
    if(!current)return;
    const file=current;
    clearServer();location.value='';
    message(${tr('업로드 중…', 'Uploading…')});
    const publish=canShare && publishOnUpload.checked;
    publishOnUpload.checked=false;
    // Older NoteFileController versions expose a static image directory.
    // Verify that this is a private server before sending even the first byte.
    if(notes)await request(api+'/'+profile,signal);
    const form=new FormData();
    form.append('file',file,file.name);
    const query=profile+(publish?(profile?'&':'?')+'visibility=public':'');
    const result=await request(api+'/multipart'+query,signal,form);
    try{
      const path=verifiedPath(result?.url,base.origin);
      if(result.fileName!==path.split('/').pop()||result.size!==file.size)throw Error(${tr('서버가 반환한 파일 정보가 일치하지 않습니다.', 'The server returned inconsistent file details.')});
      if(managed)checkedLink(result,result.fileName,publish);
      await retrieve(path,signal,file,{...result,canPublish:canShare&&result.canPublish!==false});
    }catch(error){
      if(publish&&!signal.aborted)throw Error(${tr('공개 링크 응답 또는 파일을 확인할 수 없습니다. 서버 목록에서 공개 여부를 확인합니다.', 'Could not verify the public link or file. Check the sharing status in the server list.')});
      throw error;
    }
    if(publish)message(${tr('원본과 서버 파일 일치 · 공개 링크를 만들었습니다.', 'The server file matches the original. Public link created.')});
  }
  async function loadList(signal){
    items.replaceChildren();
    clearServer();
    location.value='';
    message(${tr('서버 목록 조회 중…', 'Loading the server list…')});
    const rows=await request(api+'/'+profile,signal);
    if(!Array.isArray(rows))throw Error(${tr('서버 목록 응답을 확인합니다.', 'Check the server list response.')});
    const files=rows.filter(row=>validFilePath(row?.url) && (!managed || row.url===folder+row.fileName) && Number.isSafeInteger(row.size) && row.size>0 && row.size<=MAX_BYTES);
    for(const row of files){
      const el=button(items,'',()=>run(task=>retrieve(row.url,task,undefined,row)));
      el.className='list-group-item list-group-item-action small text-break';
      node(el,'span',row.url.split('/').pop());
      node(el,'small',' · '+format(row.size),'text-secondary');
    }
    const caption=attachment?${tr('서버 파일 ', 'Files on the server: ')}:${tr('서버 이미지 ', 'Images on the server: ')};
    message(caption+files.length+${tr('개', '')}+(files.length?${tr(' · 확인할 파일을 선택합니다.', ' · Select a file to view it.')}:''));
  }
  if(managed && session() && config.showPublicLinks!==false)run(readPolicy);

  return ()=>{
    stopped=true;
    operation?.abort();
    token='';
    password.value='';
    resetPolicy();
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

export const transferPreviewFor = lang => `${transferSourceFor(lang)}
const FileTransferWidget={
  props:{title:String,config:Object},
  mounted(){
    this.dispose=transferPanel(this.$refs.root,this.config,path=>path,()=>window.__previewToken,false);
  },
  beforeUnmount(){this.dispose?.();},
  template:'<section class="card p-3"><h3 v-if="title" class="h6 mb-3">{{title}}</h3><div ref="root"></div></section>'
};
`;

export const transferPreview = transferPreviewFor('ko');
export const transferProxy=project=>hasFileTransfer(project)
  ? "        '/uploads/images/': { target, changeOrigin: true, secure: true },\n" : '';

export function transferHelp(project, lang) {
  if (!hasFileTransfer(project)) return '';
  const en = english(lang);
  const privateApis = [...new Set((project.screens || []).flatMap(screen => (screen.rows || []).flatMap(row =>
    (row.widgets || []).filter(w => w.kind === 'fileTransfer').map(w => w.config?.api ?? '/api/note-files')
      .filter(api => validTransferApi(api) && api !== '/api/uploads'))))];
  const endpoints=privateApis.join(', ');
  const safety = !privateApis.length ? '' : en ? `
## Private file API

This app uses ${endpoints}. Sign in with an app account allowed to use the selected
controller. Admins, individual app users and shared members can have separate folders.
For /api/note-files, NOTE_FILES_ACCESS defaults to admin. Set it to owner for personal
folders or members to let signed-in app users share one folder. For a generated
controller, use its own file access and public link settings.

A public link applies to one file. It never opens the private list. If the server lets
you share, check the box before uploading to send visibility=public. Otherwise there
is no public link. Members can still access the shared folder. To share a file later,
select your file in the server list and confirm Create public link. Copy and test the
link in a private browser window. Revoke the link to close it. Existing downloads remain.
Hiding sharing controls in the designer does not revoke links or change the server policy.
` : `
## 비공개 파일 전송

이 앱은 ${endpoints} 주소를 사용합니다. 서버가 허용한 업무 계정으로 로그인합니다.
관리자 전용, 개인별, 회원 공유 공간은 서로 분리됩니다. /api/note-files에서
NOTE_FILES_ACCESS의 기본값은 admin입니다. owner는 개인 공간, members는 회원 공유 공간입니다.
일반 컨트롤러는 해당 컨트롤러의 파일 접근 및 공개 링크 설정을 사용합니다.

서버가 허용한 경우 업로드 전 공개 옵션을 체크하면 visibility=public을 전송합니다.
체크하지 않으면 비로그인 링크를 만들지 않습니다. 회원 공유 공간에서는 다른 회원도 볼 수 있습니다.
나중에 공유하려면 서버 목록에서 내가 올린 파일을 선택하고 공개 링크 만들기를 눌러 확인합니다.
링크를 복사한 뒤 시크릿 창에서 확인합니다. 해당 파일 한 개만 열립니다.
공개를 해제해도 이미 받은 사본은 남습니다. 화면에서 도구를 숨겨도 기존 링크와 서버 권한은 유지됩니다.
`;
  const instructions = en ? `
## File transfer

The separate /api/uploads example requires an administrator and always publishes images.

1. In the file widget, select a registered file API. For /api/note-files, install the current NoteFileController from the training folder.
2. Use your existing app session or sign in through the widget. Never store credentials in the project.
3. Choose an image (one PNG, JPEG or WebP, up to 5 MB) or an attachment (up to 20 MB, subject to lower limits on the server or widget).
4. Upload, check the byte comparison and download from the server list or the private file URL. General attachments are download-only.

## Deploy to a test server

The console preview uses the current admin session. The server may reject sign-in
from a separate development port. On a Windows test server, use a new directory
to serve the app and API from the same HTTPS origin.
` : `
## 파일 전송

별도 공개 예제 /api/uploads는 관리자만 업로드할 수 있고 사진이 항상 공개됩니다.

1. 파일 전송 위젯에서 등록한 파일 API를 선택합니다. /api/note-files를 쓰려면 실습자료의 최신 NoteFileController를 등록합니다.
2. 기존 앱 세션을 사용하거나 위젯에서 로그인합니다. 계정 정보는 프로젝트에 저장하지 않습니다.
3. 이미지 모드에서는 PNG, JPEG, WebP 한 장을 최대 5 MB까지 올립니다. 일반 첨부 모드의 최대 용량은 20 MB입니다. 서버나 위젯의 제한이 더 낮으면 해당 값을 따릅니다.
4. 업로드 후 원본 일치 표시와 파일 주소를 확인합니다. 서버 목록이나 주소로 다시 조회해 내려받습니다. 일반 첨부는 미리보기 없이 다운로드합니다.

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
Forward /api/ on the same HTTPS origin to Aidot Express. Only the public /api/uploads example needs /uploads/images/.
Route only app pages to index.html. Keep the original admin console files intact.
` : `
브라우저에서 https://127.0.0.1:7901/public/transfer-lab/index.html 을 엽니다.
설치 경로와 포트는 환경에 맞추세요. 경로에 직접 다시 접속할 때는 index.html로 시작하세요.
다른 앱을 빌드하기 전 PowerShell을 닫거나 VITE_APP_BASE 값을 원래대로 복원하세요.
같은 HTTPS 주소의 /api/를 Aidot Express로 전달합니다. 공개 예제 /api/uploads만 /uploads/images/를 사용합니다.
앱 화면 경로만 index.html로 연결합니다. 관리자 콘솔의 원래 파일은 교체하지 마세요.
`;
  return safety + instructions + script + after;
}
