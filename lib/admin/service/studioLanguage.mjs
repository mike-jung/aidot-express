// The display language is not an authorization signal. Keep stored plans,
// business values and confirmation fingerprints untouched.
export function replyInEnglish(req,text){
  const selected=req.body?.locale;
  // A bare HTTP request has no natural language. Use the selected UI language.
  if(selected==='ko' && typeof text==='string' &&
    /^\s*(?:GET|POST|PUT|PATCH|DELETE)\s+\/api\/[^\s{}]+(?:\s+\{[\s\S]*\})?\s*$/i.test(text))return false;
  return selected==='en'||(typeof text==='string'&&/[A-Za-z]/.test(text)&&!/[가-힣]/.test(text));
}
const stages={review:'Rechecking the approved plan and current state.',plan:'Checking the requested work and its scope.',
  db:'Checking the business database.',controller:'Comparing the SQL, service and controller with the registered routes.',
  console:'Checking your permissions and the scope of the request.',api_test:'Checking the request and API route.',
  screen_designer:'Checking the list endpoint and the fields to display.',
  screen_edit:'Checking the saved screen and the registered API.'};
export const progressText=stage=>stages[stage]||'Checking the selected operation.';
const titles={
  'inspect.controller':'Controller inputs','inspect.sql':'SQL inputs','inspect.service':'Service inputs',
  'inspect.route':'API inputs','inspect.table':'Database columns','inspect.screen':'Screen bindings',
  'inspect.feature':'Server features','inspect.security':'Authentication and HTTPS','help.guide':'How to use this feature',
  'observe.controllerCount':'Controller status','observe.metrics':'Server metrics','observe.dashboard':'Server dashboard',
  'observe.access':'Access statistics','observe.sessions':'Active sessions','observe.health':'Database health','observe.alerts':'Alerts','observe.performance':'API performance',
  'tester.collection':'Saved collections','tester.code':'Request correlation','settings.https':'HTTPS certificate',
  'edition.enterprise':'Edition','manage.eaiQuestion':'Interface field mapping','manage.reviewQuestion':'Security review',
  'manage.reviewArchive':'Encrypted log archive','manage.reviewAdminSignup':'Admin enrollment','manage.reviewSignup':'Member enrollment',
  'manage.reviewMonth':'Monthly access summary','manage.reviewActions':'Security controls','manage.reviewLength':'Minimum length','manage.reviewHistory':'Passphrase history',
  'manage.reviewFailures':'Failed login limit','manage.reviewLock':'Account lockout','manage.reviewIdle':'Idle timeout',
  'manage.reviewAccess':'Access log retention','manage.reviewTrace':'Trace retention',
  'manage.reviewFix':'Review action','intent.help':'Available actions',
};
const actions={db:'Business database',controller:'Business API',api_test:'API test',screen_designer:'Screen designer',
  screen_edit:'Screen editor',transfer:'File transfer and live updates',source_edit:'Source editor',
  console:'AI Studio',eai_controller:'External interface',enterprise_ops:'Operations',deploy:'Deployment'};
const label={항목:'Item',값:'Value',구분:'Type',상태:'Status',변경전:'Before',변경후:'After',설정:'Setting',실행:'Runtime',
  재시작:'Restart',기능:'Feature',설명:'Details',이름:'Name',경로:'Path',폴더:'Folder',파일:'Files',결과:'Result',시간:'Time',
  업무스키마:'Schema',테이블수:'Tables',연결:'Protocol',웹포트:'Server port',관리포트:'Control port',만료일UTC:'Expires (UTC)',
  테이블:'Table',테이블명:'Table',열:'Column',컬럼:'Column',열수:'Columns',행수:'Rows',자료형:'Type',필수:'Required',
  대상:'Target',설치:'Installed',모델:'Model',현재:'Current',권한:'Permissions',요약:'Summary',점검:'Check'};
const fields={켜짐:'On',꺼짐:'Off',사용:'Enabled',미사용:'Disabled',있음:'Yes',없음:'None',미확인:'Unknown',필요:'Required',기본값:'Default'};
const isKorean=v=>typeof v==='string'&&/[가-힣]/.test(v);
function englishMessage(t){
  const code=t.apiResult?.statusCode;
  if(!isKorean(t.message))return t.message;
  if(t.status==='cancelled')return 'The plan was cancelled. Nothing was changed.';
  if(t.status==='ready'&&!t.action)return 'Review the changes below. Type “Apply” to proceed or “Cancel” to discard this plan.';
  if(t.status==='needs_input'&&t.workflow)return 'Complete the secure form below. Keep passwords, keys and verification codes out of chat.';
  if(t.link)return 'Open the requested page below. No settings were changed.';
  if(t.action==='observe.health'){
    const r=t.rows?.[0];
    if(r)return 'System database: '+(r.systemDb?'connected':'connection failed')+'. Business database: '+(r.businessDb?'connected':'connection failed')+'.';
  }
  if(t.action==='observe.alerts')return 'Alerts in this view: '+(t.rows?.length||0)+'.';
  if(t.action==='observe.performance')return 'The table shows up to 20 routes with traffic during the selected period.';
  if(t.action==='settings.https')return 'Here are the active connection settings and the certificate expiration date.';
  if(t.action==='observe.workspace')return 'Matching workspace files: '+(t.rows?.length||0)+'.';
  if(!t.action){
    if(t.tools?.includes('eai_controller')&&t.status==='done')return (t.message.split(' · ')[0]||'Controller')+' was registered at POST '+t.basePath+'. No data was sent to the external server.';
    if(t.status==='needs_input'&&t.tools?.includes('eai_controller'))return 'Attach an .xlsx or .xls workbook with a TO sheet.';
    if(t.status==='needs_input'&&t.tools?.includes('db'))return 'Enter the columns to include, for example name, price and memo.';
    if(t.status==='done'&&t.tools?.includes('transfer'))return 'Check the registered routes and the updated settings below.';
    if(t.status==='done'&&t.tools?.includes('transfer_test')&&t.apiResult?.body?.verified)return 'The downloaded image matches the original.';
    if(code)return 'The API returned HTTP '+code+'. Check the response below.';
    if(t.status==='done'&&t.tools?.includes('screen_designer'))return 'Your screen was saved. Open it in the screen designer to preview or edit it.';
    if(t.status==='done'&&t.tools?.includes('screen_edit')){
      if(!t.screen)return 'Choose a screen project by name or number and describe your changes.';
      return t.warnings?.some(w=>w.startsWith('These settings already match')||w.startsWith('이미 같은 설정'))?
        'The saved screen already has these settings.':'Your screen changes were saved. Open the preview to check them.';
    }
    if(t.status==='done'&&t.tools?.includes('controller'))return 'Verified the table and API registration for '+t.table+'.';
    if(t.status==='done'&&t.tools?.includes('db')){
      if(/아직 없습니다/.test(t.message))return 'The table does not exist yet.';
      if(/최대 100개/.test(t.message))return 'Up to 100 business tables are shown below.';
      if(Number.isSafeInteger(t.verification?.rows))return 'Row count for '+t.table+': '+t.verification.rows+'.';
    }
  }
  // Preserve unrecognized operational details rather than replacing an important
  // constraint or error with a generic success message.
  return t.message;
}
// Translate fixed status messages only. Never edit data, prompts or saved plans.
const crudNotes=new Map([
  ['공개할 파일만 visibility=public을 지정합니다. 공개 주소를 가진 사람은 로그인 없이 해당 파일을 받습니다.','Set visibility=public only for files you want to share. Anyone with the link can download that file without signing in.'],
  ['회원 공유 공간에서는 공개 링크가 없어도 로그인한 일반 회원끼리 파일을 볼 수 있습니다.','Signed-in app users can see files in shared storage even without a public link.'],
  ['공개 설정을 바꾸어도 기존 링크는 영구 삭제되지 않습니다. 필요한 링크는 먼저 해제합니다.','Changing the policy does not permanently revoke old links. Revoke individual links first.'],
  ['EAI 컨트롤러와 전문 매핑 설정을 새로 저장합니다.','Save the EAI controller and its field mappings.'],
  ['기존 컨트롤러와 겹치지 않도록 새 이름과 주소를 제안했습니다. 저장 전에 현재 설정을 확인합니다.','The original name or route is taken. Review the proposed alternative.'],
  ['이 API는 로그인하지 않은 사용자도 호출할 수 있습니다.','Anyone can call this API without signing in.'],
  ['등록 단계에서는 외부 서버로 요청을 보내지 않습니다. 호출 전에 예시 값을 확인합니다.','Registration sends no external requests. Check the example values before testing.'],
  ['업무 데이터 API는 로그인 없이 호출할 수 있습니다. 공개할 데이터와 변경 권한을 확인합니다.','This API allows access without signing in. Check who should be able to read and change this data.'],
  ['실시간 알림은 이 서버 프로세스에서 처리된 변경만 전달합니다.','Live events cover changes handled by this server process only.'],
  ['PNG, JPEG, WebP 한 장을 최대 5MB까지 전송합니다. 서버별 비공개 저장소에 보관하며 다른 노드로 자동 복사하지 않습니다.','Upload one PNG, JPEG or WebP image up to 5 MB. Private storage is local to this server and is not replicated to other nodes.'],
  ['선택에서 제외한 기존 요청 경로가 해제됩니다.','Existing routes omitted from your selection will be unregistered.'],
  ['직접 만든 기존 업무 테이블을 사용합니다. 데이터와 공개 범위를 먼저 확인합니다.','This uses an existing table. Review its data and access policy first.'],
  ['SQL · 서비스 · 컨트롤러 생성 또는 갱신','Create or update the SQL file, service and controller'],
  ['SQL · 서비스 · 컨트롤러 재사용','Reuse the SQL file, service and controller'],
]);
function taskNote(value){
  if(!isKorean(value))return value;
  return crudNotes.get(value)??value
    .replace(/^([\w.-]+) 테이블 생성$/,'Create table $1')
    .replace(/^([\w.-]+) 테이블 재사용$/,'Reuse table $1')
    .replace(/^(GET|POST) (\/api\/\S+) 시험 요청$/,'Test request · $1 $2')
    .replace(/^기존 업무 컨트롤러 설정 · /,'Configure existing controller · ')
    .replace(/^페이지 조회 · GET /,'Paged results · GET ')
    .replace(/^실시간 알림 · GET (\S+) · 하트비트 (\d+)초 · /,'Live updates · GET $1 · heartbeat every $2 seconds · ')
    .replace(/^파일 전송 · /,'File transfer · ')
    .replace(/^이미지 전송 · 관리자 전용 업로드, 목록, 다운로드 · /,'Image upload, list and download for administrators · ')
    .replace(/^이미지 전송 경로 해제 · 저장한 파일은 유지$/,'Disable image routes and keep saved files')
    .replace(/^실시간 알림 해제 및 구독 종료$/,'Disable live updates and close subscriptions')
    .replace(/^선택 입력 컬럼 추가 · /,'Add optional columns · ')
    .replace(/^POST (\/api\/\S+) 경로를 등록하고 로그인 설정을 확인합니다\.$/,'Register POST $1 and verify sign-in requirements.')
    .replace(/^API (\d+)개 등록 및 확인$/,'Register and verify $1 routes');
}
export function presentTask(t){
  if(!t)return t;
  let title=titles[t.action]||actions[t.tools?.at(-1)]||'AI Studio';
  if(t.status==='cancelled')title='Cancelled';
  if(t.apiResult?.statusCode)title='API test · HTTP '+t.apiResult.statusCode;
  const view={...t,title,message:englishMessage(t)};
  if(Array.isArray(t.operations))view.operations=t.operations.map(taskNote);
  if(Array.isArray(t.warnings))view.warnings=t.warnings.map(taskNote);
  if(Array.isArray(t.rows)&&t.action&&!t.action.startsWith('manage.review')){
    view.rows=t.rows.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[
      Object.hasOwn(label,k)?label[k]:k,typeof v==='string'&&Object.hasOwn(fields,v)&&Object.hasOwn(label,k)?fields[v]:v
    ])));
  }
  return view;
}
export function englishError(e) {
  if(e.status===403)return 'Your account or the current settings do not permit this action.';
  if(e.status===426)return 'Connect to the administrator console over HTTPS and try again.';
  if(e.status===409)return 'The plan or its target is no longer current. Check the current state and request a new plan.';
  if(e.status===429)return 'A request is already in progress. Wait for it to finish and try again.';
  if(e.status===400)return 'Check the request and its required fields. Use the secure form for confidential values.';
  return 'The operation could not be completed. Check the server and the requested settings.';
}
