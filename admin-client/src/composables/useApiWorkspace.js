import {computed, reactive, ref, nextTick, onBeforeUnmount, watch} from 'vue';
import {useAuthStore} from '../stores/auth';
import {locale} from './useI18n';
import {confirmDialog} from './useConfirm';
import {catalogRoutes, hasSnackExample, appendEntries, loadContracts, initialVariables, reviewEntries,
  entrySummary, checkEntry, checkResponse} from '../utils/collectionPlan.js';
import {FORMAT, newKey, safeEntry, safeGroup, safeRule, snackSample, isTestPath, evaluateResult, varName} from '../utils/apiCollections';

export const tr = (ko,en) => locale.value === 'ko' ? ko : en;
const copy = o => JSON.parse(JSON.stringify(o));
const blank = () => ({status:'',path:'',expected:'',from:'',as:''});
const keyOf = r => [r.method,r.fullPath,r.controllerName,r.historyId].join(' ');
const isRule = r => r.status || r.path || r.expected || r.from || r.as || r.checks?.length;
export function useApiWorkspace(controllers,record,fetchParams) {
  const auth = useAuthStore();
  const key = computed(()=> 'aidot:requests:v1:'+encodeURIComponent(auth.user?.username || auth.user?.sub || auth.user?.id || 'guest'));
  const tabs = ref([]), current = ref(''), active = computed(()=>tabs.value.find(t=>t.id===current.value));
  const forms = new Map(), groups = ref([]), pane = ref(''), notice=ref(''), problem=ref('');
  const vars = ref([]), variables = computed(()=>Object.fromEntries(vars.value.filter(v=>varName(v.key)).map(v=>[v.key,v.value])));
  const method=ref('GET'), url=ref('/api/'), label=ref(''), folder=ref(''), run=ref(null), runner=ref(null), running=ref(false);
  const catalog=computed(()=>catalogRoutes(controllers.value));
  const isSnack=computed(()=>hasSnackExample(catalog.value));
  const target=ref(''), review=ref(null), checking=ref(false);
  const groupLabel=ref('');
  const busy=computed(()=>running.value||checking.value);
  let disposed=false, stop=false, timer;
  let session=0;
  const expired = start => disposed || session!==start;
  function setForm(id,el) { if (el) forms.set(id,el); else forms.delete(id); }
  function info(message='') {
    problem.value=''; notice.value=message; clearTimeout(timer);
    timer=setTimeout(()=>{notice.value=''},3800);
  }
  function fail(e) {
    const msg = {
      path:tr('경로는 /api/로 시작해야 합니다. 쿼리는 아래에서 입력하세요.','Start with /api/ and use the query editor for parameters.'),
      secret:tr('민감한 값은 저장하지 않습니다. {{token}} 같은 변수를 사용하세요.','Use variables such as {{token}} for credentials and custom headers.'),
      json:tr('저장하려면 JSON과 필드 값을 확인하세요.','Check JSON and field values before saving.'),
      rule:tr('HTTP 상태, 응답 경로와 변수 이름을 확인하세요.','Check status, response path and variable name.'),
      quota:tr('브라우저 저장 공간을 확인하세요.','Browser storage is unavailable or full.'),
      duplicate:tr('같은 이름의 컬렉션이 있습니다. 다른 이름을 입력하세요.','This collection name is already in use.'),
      stale:tr('컬렉션이 변경됐습니다. 다시 확인해 주세요.','The collection changed. Please review it again.'),
      limit:tr('열린 요청 중 하나를 먼저 닫아 주세요.','Close a tab first.'),
      file:tr('Aidot 컬렉션 JSON 파일을 선택하세요. 최대 1 MB입니다.','Select an Aidot collection JSON file up to 1 MB.')
    };
    problem.value=Object.hasOwn(msg,e.message)?msg[e.message]:tr('이름과 요청 형식을 확인하세요. 컬렉션당 최대 50건입니다.','Check the name and request format. Maximum 50 requests per collection.');
  }
  function guarded(fn){return async(...args)=>{try{problem.value='';await fn(...args)}catch(e){fail(e)}}}
  function restore() {
    groups.value=[];
    try {
      const saved=JSON.parse(localStorage.getItem(key.value)||'[]');
      groups.value=saved.map(safeGroup);
    } catch {problem.value=tr('저장한 컬렉션을 읽을 수 없습니다.','Cannot read saved collections.')}
  }
  restore();
  watch(key,()=>{session++;cancelRun();tabs.value=[];current.value='';vars.value=[];pane.value='';run.value=null;review.value=null;target.value='';info();restore()},{flush:'sync'});
  function persist(list) {
    const checked=list.map(safeGroup);
    const text=JSON.stringify(checked);
    if (checked.some(g=>new Blob([JSON.stringify(g,null,2)]).size>1000000)) throw Error('file');
    try{localStorage.setItem(key.value,text)}catch{throw Error('quota')}
    groups.value=checked;
    review.value=null;
    if(!running.value)run.value=null;
    if(pane.value==='review')pane.value='';
  }
  function select(t){current.value=t.id;pane.value='';info();nextTick(()=>document.getElementById('request-'+t.id)?.scrollIntoView({block:'nearest',inline:'nearest'}))}
  function snapshot(t) {return JSON.stringify([forms.get(t.id)?.getDraft(),t.rule])}
  function open(route,prefill=null,options={}) {
    const previous=options.key && tabs.value.find(t=>t.key===options.key);
    if(previous){select(previous);return}
    if(tabs.value.length>=12){fail(Error('limit'));return}
    const t=reactive({id:newKey(),route:{...route},prefill:prefill?copy(prefill):null,key:options.key,saved:!!options.saved,
      name:options.name||route.handler||route.fullPath,group:options.group||'',rule:copy(options.rule||blank()),result:null,follow:null});
    tabs.value.push(t);select(t);nextTick(()=>{t.baseline=snapshot(t)});
  }
  function openRoute(route,controllerName){
    const r={...route,controllerName};open(r,null,{key:keyOf(r)});
  }
  function openStored(group,item){
    open({method:item.method,fullPath:item.fullPath,controllerName:group.name,handler:item.name},item.draft,
      {name:item.name,rule:item.rule,group:group.name,key:JSON.stringify([group.name,item]),saved:true});
  }
  function manual(){
    const fullPath=url.value.trim();
    if(!isTestPath(fullPath)){fail(Error('path'));return}
    open({method:method.value,fullPath,controllerName:tr('직접 입력','Custom'),handler:fullPath},{useAdminToken:false});
  }
  function duplicate(t){
    open(t.route,forms.get(t.id).getDraft(),{name:t.name+tr(' 복사',' copy'),rule:t.rule,group:t.group});
  }
  async function close(t) {
    if(forms.get(t.id)?.sending || t.baseline!==snapshot(t)){
      const ok=await confirmDialog({title:tr('요청을 닫을까요?','Close this request?'),message:tr('저장하지 않은 변경 내용은 사라집니다.','Unsaved changes will be lost.'),detail:t.name,confirmText:tr('닫기','Close')});
      if(!ok)return;
    }
    const i=tabs.value.indexOf(t); if(i<0)return;
    tabs.value.splice(i,1);
    if(current.value===t.id){current.value=tabs.value[i]?.id||tabs.value.at(-1)?.id||'';pane.value=''}
  }
  function toggle(name){
    problem.value='';
    pane.value=pane.value===name?'':name;
    if(pane.value==='save'){
      label.value=active.value.name;
      folder.value=active.value.group || groups.value[0]?.name || tr('내 요청','My requests');
    }
    if(pane.value==='vars'&&!vars.value.length)vars.value.push({key:'',value:''});
  }
  function setVar(name,value) {
    const row=vars.value.find(r=>r.key===name);
    if(row)row.value=value;
    else if(value!==undefined)vars.value.push({key:name,value});
  }
  function updateVars(){
    const valid=vars.value.filter(v=>v.value||v.key);
    if(valid.some(v=>!varName(v.key)) || new Set(valid.map(v=>v.key)).size!==valid.length){
      problem.value=tr('영문으로 시작하는 서로 다른 변수 이름을 입력하세요.','Use unique variable names starting with a letter.');return;
    }
    vars.value=valid;pane.value='';info(tr('변수를 적용했습니다.','Variables applied.'));
  }
  function afterCall(t,call) {
    if(disposed || !tabs.value.includes(t))return;
    t.follow=null;t.result=null;
    if(isRule(t.rule)){
      if(varName(t.rule.as))setVar(t.rule.as,'');
      try {
        const rule=safeRule(t.rule),result=evaluateResult(rule,call);
        t.result=result;
        if(result.capture) setVar(rule.as,result.capture[rule.as]);
      }catch(e){fail(e)}
    }
    if(call.method==='POST' && call.status>=200 && call.status<300 && !call.error){
      let id;try{id=JSON.parse(call.responseBody)?.data?.insertId}catch{}
      const path=call.fullPath.replace(/\/$/,'')+'/:id';
      const ctrl=controllers.value.find(c=>c.routes.some(r=>r.method==='GET'&&r.fullPath===path));
      if(ctrl && /^[1-9]\d*$/.test(String(id))) {
        t.follow={route:{...ctrl.routes.find(r=>r.method==='GET'&&r.fullPath===path),controllerName:ctrl.controllerName},id:String(id)};
      }
    }
    record(call);
  }
  function follow(t){
    const {route,id}=t.follow;
    open(route,{pathParams:{id},useAdminToken:forms.get(t.id).getDraft().useAdminToken},{name:route.handler+' #'+id});
  }
  const save=guarded(async()=>{
    const start=session;
    const t=active.value;
    const entry=safeEntry({...t.route,name:label.value,draft:forms.get(t.id).getDraft(),rule:t.rule});
    const group=folder.value.trim(),list=copy(groups.value);
    let g=list.find(g=>g.name===group);
    if(!g){g={format:FORMAT,name:group,requests:[]};list.push(g)}
    const i=g.requests.findIndex(r=>r.name===entry.name);
    if(i!==-1){
      if(!await confirmDialog({title:tr('저장한 요청을 바꿀까요?','Replace saved request?'),message:group+' / '+entry.name,confirmText:tr('덮어쓰기','Replace')}))return;
      if(expired(start))return;
      g.requests[i]=entry;
    }else g.requests.push(entry);
    persist(list);
    for(const other of tabs.value)if(other!==t && other.saved && other.group===group && other.name===entry.name)detach(other);
    t.group=group;t.name=entry.name;t.baseline=snapshot(t);
    t.key=JSON.stringify([group,entry]);t.saved=true;
    pane.value='';info(tr('저장했습니다. 컬렉션에서 다시 열 수 있습니다.','Saved. Open it from Collections.'));
  });
  const remove=guarded(async(g,i)=>{
    const start=session;
    if(!await confirmDialog({title:tr('저장한 요청 삭제','Delete request'),message:g.requests[i].name,confirmText:tr('삭제','Delete'),variant:'danger'}))return;
    if(expired(start))return;
    const list=copy(groups.value);list.find(x=>x.name===g.name).requests.splice(i,1);
    persist(list.filter(x=>x.requests.length));
    for(const t of tabs.value)if(t.saved && t.group===g.name && t.name===g.requests[i].name)detach(t);
    if(target.value===g.name && !groups.value.some(x=>x.name===g.name))pane.value='';
  });
  const move=guarded((g,i,step)=>{
    const list=copy(groups.value),a=list.find(x=>x.name===g.name).requests;
    a.splice(i+step,0,...a.splice(i,1));persist(list);
  });
  function addGroup(g){
    const label=g.name.slice(0,52);let index=1;
    while(groups.value.some(x=>x.name===g.name)) g.name=label+' ('+(++index)+')';
    persist([...groups.value,g]);info(tr('컬렉션을 추가했습니다.','Collection added.'));
  }
  const example=guarded(async()=>{
    if(busy.value)return;
    const group=snackSample(locale.value==='ko');
    addGroup(group);
    await inspect(group);
  });
  const loadFile=guarded(async event=>{
    const start=session;
    const file=event.target.files[0];event.target.value='';
    if(!file)return;
    if(file.size>1000000)throw Error('file');
    let raw;try{raw=JSON.parse(await file.text())}catch{throw Error('file')}
    if(!expired(start))addGroup(safeGroup(raw));
  });
  function download(group){
    const file=new Blob([JSON.stringify(safeGroup(group),null,2)],{type:'application/json'});
    const link=document.createElement('a');link.href=URL.createObjectURL(file);
    link.download=group.name.replace(/[^\p{L}\d_-]/gu,'_')+'.aidot.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function manage(g){
    if(busy.value)return;
    target.value=groupLabel.value=g.name;
    pane.value='manage';run.value=null;info();
  }
  function detach(t){
    t.group='';t.key=undefined;t.saved=false;
  }
  const renameGroup=guarded(()=>{
    if(busy.value)return;
    const old=target.value,name=groupLabel.value.trim(),list=copy(groups.value);
    if(!name||old===name)return;
    if(list.some(x=>x.name===name))throw Error('duplicate');
    const g=list.find(x=>x.name===old);
    if(!g)throw Error('stale');
    g.name=name;
    persist(list);
    for(const t of tabs.value.filter(t=>t.group===old)){
      t.group=name;
      if(t.route.controllerName===old)t.route.controllerName=name;
      if(t.saved){
        const item=g.requests.find(r=>JSON.stringify([old,r])===t.key);
        if(item)t.key=JSON.stringify([name,item]);
        else detach(t);
      }
    }
    pane.value='';info(tr('컬렉션 이름을 변경했습니다.','Collection renamed.'));
  });
  const deleteGroup=guarded(async()=>{
    if(busy.value)return;
    const start=session,old=target.value,list=groups.value;
    const group=list.find(g=>g.name===old);
    if(!group)return;
    if(!await confirmDialog({title:tr('컬렉션을 삭제할까요?','Delete this collection?'),
      message:old+' · '+group.requests.length+tr('개 요청',' requests'),
      detail:tr('이 브라우저에 저장한 요청 묶음만 삭제합니다. 서버 데이터는 유지됩니다.','Removes this saved collection in the browser. Server data is kept.'),
      variant:'danger',confirmText:tr('삭제','Delete')}))return;
    if(expired(start)||busy.value)return;
    if(groups.value!==list)throw Error('stale');
    persist(list.filter(g=>g.name!==old));
    for(const t of tabs.value)if(t.group===old)detach(t);
    pane.value='';info(tr('컬렉션을 삭제했습니다.','Collection deleted.'));
  });
  function showBuilder(name=''){
    if(busy.value)return;
    target.value=name;pane.value='builder';run.value=null;info();
  }
  const appendRoutes=guarded(async(name,routes)=>{
    if(busy.value||!routes.length)return;
    name=name.trim();
    const list=copy(groups.value);
    let g=list.find(item=>item.name===name);
    if(target.value && (!g || name!==target.value))throw Error('stale');
    if(!target.value && g)throw Error('duplicate');
    if(!g){g={format:FORMAT,name,requests:[]};list.push(g)}
    g.requests=appendEntries(g.requests,routes);
    persist(list);
    await inspect(g);
  });
  function dirty(group,entry){
    return tabs.value.find(t=>t.saved && t.group===group.name && t.name===entry.name &&
      forms.has(t.id) && t.baseline!==snapshot(t));
  }
  function editStep(group,entry){
    const pending=dirty(group,entry);
    if(pending)select(pending);
    else openStored(group,entry);
  }
  function cancelRun(){stop=true;runner.value?.cancel()}
  async function prepare(group,executeNow){
    if(busy.value)return;
    const start=session,g=safeGroup(group),original=groups.value;
    const local=initialVariables(g.requests,variables.value);
    checking.value=true;run.value=null;info();
    try{
      const contracts=await loadContracts(g.requests,catalog.value,fetchParams);
      if(expired(start))return;
      if(original!==groups.value)throw Error('stale');
      const steps=reviewEntries(g.requests,contracts,local);
      for(const step of steps)if(dirty(g,step.entry))step.issues.unshift({reason:'unsaved'});
      const blocked=steps.some(s=>s.issues.length);
      review.value={group:g,steps,blocked};pane.value='review';
      if(!executeNow)return;
      if(blocked){
        problem.value=tr('입력 또는 저장이 필요한 요청이 있습니다. 전송한 요청은 없습니다.','Check flagged requests. Nothing was sent.');
        return;
      }
      const writes=g.requests.some(r=>!['GET','HEAD','OPTIONS'].includes(r.method));
      const consent=await confirmDialog({title:g.name+' · '+tr('순서대로 실행','Run collection'),icon:'bi-play-circle',
        message:tr('저장한 값으로 실행합니다. 실패하면 멈추며 앞서 처리한 변경은 유지됩니다.','Runs saved values. Stops on failure without rolling back earlier changes.'),
        detail:[location.origin,...steps.map(({entry:r,negative},i)=>[
          (i+1)+'. '+r.method+' '+r.fullPath,entrySummary(r),
          negative?tr('오류 응답 시험 ','Error test ')+r.rule.status:''
        ].filter(Boolean).join(' · '))].join('\n'),
        confirmText:writes?tr('데이터 변경 포함 실행','Run with writes'):tr('실행','Run'),variant:writes?'danger':'primary'});
      if(!consent||expired(start))return;
      if(original!==groups.value || g.requests.some(r=>dirty(g,r)))throw Error('stale');
      return {start,g,contracts,local};
    }finally{checking.value=false}
  }
  const inspect=guarded(group=>prepare(group,false));
  const execute=guarded(async group=>{
    const plan=await prepare(group,true);
    if(!plan||expired(plan.start)||running.value)return;
    const {start,g,contracts,local}=plan;
    running.value=true;stop=false;pane.value='';
    const batch=reactive({name:g.name,results:[],total:g.requests.length,entry:null,vars:local});
    run.value=batch;
    try{
      for(const [i,entry] of g.requests.entries()){
        if(stop||expired(start))break;
        if(entry.rule.as)delete batch.vars[entry.rule.as];
        // Generated IDs and other captured fields can only be validated now.
        const issues=checkEntry(entry,contracts[i],batch.vars);
        if(issues.length){
          batch.results.push({entry,check:{ok:false,reason:'input'},issues});
          break;
        }
        batch.entry=entry;
        await nextTick();if(stop||expired(start))break;
        const call=await runner.value.send();
        if(expired(start))break;
        const check=checkResponse(entry,call);
        if(check.capture) Object.assign(batch.vars,check.capture);
        const {capture,...outcome}=check;
        batch.results.push({entry,check:outcome,status:call?.status,transport:call?.transport,ms:call?.timeMs,error:call?.error});
        if(stop||!check.ok)break;
      }
    }finally{batch.entry=null;batch.vars={};running.value=false}
  });
  onBeforeUnmount(()=>{disposed=true;cancelRun();clearTimeout(timer)});
  return reactive({tabs,active,groups,pane,notice,problem,vars,variables,method,url,label,folder,run,running,isSnack,
    catalog,review,checking,busy,target,showBuilder,appendRoutes,inspect,editStep,manage,groupLabel,renameGroup,deleteGroup,
    setForm,select,open,openRoute,openStored,manual,duplicate,close,toggle,updateVars,afterCall,follow,save,remove,move,example,loadFile,download,execute,cancelRun,
    setRunner:el=>{runner.value=el}});
}
