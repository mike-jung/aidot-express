import{s as j,P as V}from"./pageRows-CJnBtpE5.js";const B=[{id:"stat",labelKey:"sch_stat",descKey:"sch_stat_d",category:"data",icon:"stat",allowedSources:["storeCompute","storeState","customVar","endpoint"],defaultConfig:{format:"number",color:"primary"}},{id:"list",labelKey:"sch_list",descKey:"sch_list_d",category:"data",icon:"list",allowedSources:["endpoint","storeState","customVar"],rowClickable:!0,defaultConfig:{maxRows:5,columns:null}},{id:"listPaged",labelKey:"sch_listPaged",descKey:"sch_listPaged_d",category:"data",icon:"list-paged",allowedSources:["endpoint"],rowClickable:!0,defaultConfig:{perPage:10,columns:null}},{id:"detail",labelKey:"sch_detail",descKey:"sch_detail_d",category:"data",icon:"detail",allowedSources:["storeState","customVar","endpoint"],defaultConfig:{fields:null}},{id:"text",labelKey:"sch_text",descKey:"sch_text_d",category:"data",icon:"text",allowedSources:["storeState","storeCompute","customVar"],defaultConfig:{format:"auto"}},{id:"markdown",labelKey:"sch_markdown",descKey:"sch_markdown_d",category:"data",icon:"markdown",allowedSources:[],defaultConfig:{body:""}},{id:"chart",labelKey:"sch_chart",descKey:"sch_chart_d",category:"viz",icon:"chart",allowedSources:["endpoint","storeState","customVar"],defaultConfig:{chartType:"bar"}},{id:"progress",labelKey:"sch_progress",descKey:"sch_progress_d",category:"viz",icon:"progress",allowedSources:["storeState","storeCompute","customVar"],defaultConfig:{max:100}},{id:"calendar",label:"일정 달력",description:"날짜별 일정을 월 단위로 표시합니다.",category:"viz",icon:"calendar",allowedSources:["endpoint","storeState","customVar"],defaultConfig:{dateField:"date",labelField:"title"}},{id:"timeline",labelKey:"sch_timeline",descKey:"sch_timeline_d",category:"viz",icon:"timeline",allowedSources:["endpoint","storeState","customVar"],rowClickable:!0,defaultConfig:{}},{id:"form",labelKey:"sch_form",descKey:"sch_form_d",category:"action",icon:"form",allowedSources:["endpoint"],defaultConfig:{fields:[]}},{id:"queryForm",labelKey:"sch_queryForm",descKey:"sch_queryForm_d",category:"action",icon:"form-query",allowedSources:["endpoint"],defaultConfig:{fields:[],submitLabel:"조회",targetWidgetId:null}},{id:"formDialog",labelKey:"sch_formDialog",descKey:"sch_formDialog_d",category:"action",icon:"form-dialog",allowedSources:["endpoint"],defaultConfig:{buttonLabel:"실행",buttonVariant:"primary",dialogTitle:"",fields:[],confirmBeforeSubmit:!1,refreshTargetWidgetId:null}},{id:"button",labelKey:"sch_button",descKey:"sch_button_d",category:"action",icon:"button",allowedSources:["endpoint"],defaultConfig:{label:"버튼",variant:"primary"},rowClickable:!0},{id:"search",labelKey:"sch_search",descKey:"sch_search_d",category:"action",icon:"search",allowedSources:[],defaultConfig:{placeholder:"검색어 입력…"}},{id:"fileTransfer",label:"파일 전송",description:"사진과 첨부 파일을 올리고 확인합니다. 서버가 허용하면 파일별로 공개 링크를 만듭니다.",category:"media",icon:"fileTransfer",allowedSources:[],defaultConfig:{api:"/api/note-files",profile:"image",showPublicLinks:!0,maxMB:5,chooseLabel:"이미지 선택",submitLabel:"업로드",showList:!0}},{id:"image",labelKey:"sch_image",descKey:"sch_image_d",category:"media",icon:"image",allowedSources:["storeState","customVar"],defaultConfig:{alt:""}}];function S(t){return B.find(e=>e.id===t)||null}const N=[{id:"page-title",labelKey:"sch_page_title",descKey:"sch_page_title_d"},{id:"crumbs",labelKey:"sch_crumbs",descKey:"sch_crumbs_d"},{id:"stat-hero",labelKey:"sch_stat_hero",descKey:"sch_stat_hero_d"},{id:"tabs",labelKey:"sch_tabs",descKey:"sch_tabs_d"},{id:"none",labelKey:"sch_none",descKey:"sch_none_d"}];function fe(t){return N.find(e=>e.id===t)||N[0]}let A=Date.now();function g(t="id"){return A++,`${t}_${A.toString(36)}`}function L(t){const e=[],a=new Set,r=/(?:^|\/)(?::([A-Za-z_][A-Za-z0-9_]*)(\?)?|\{([A-Za-z_][A-Za-z0-9_]*)\})/g;let o;for(;(o=r.exec(String(t||"")))!==null;){const n=o[1]||o[3];!n||a.has(n)||(a.add(n),e.push({name:n,required:!o[2]}))}return e}function _(t){return Array.isArray(t==null?void 0:t.params)&&t.params.length?t.params:L(t==null?void 0:t.path)}function G({title:t="새 화면",path:e="/screen"}={}){return{id:g("composite"),kind:"composite",title:t,path:e,header:{kind:"page-title",title:t,subtitle:""},rows:[],params:L(e),customVars:[],customFns:[]}}function H({action:t="none",target:e="",params:a={}}={}){return{action:t,target:e,params:{...a}}}const me=[{id:"none",labelKey:"sch_none",descKey:"sch_none_d"},{id:"navigate",labelKey:"sch_navigate",descKey:"sch_navigate_d"}];function J(t){var e;return!!((e=S(t))!=null&&e.rowClickable)}function Y(t){const e=/^row\.([\w$]+)$/.exec(String(t||""));return e?e[1]:null}function ge(t,{title:e,path:a}={}){const r=G({title:e,path:a});switch(r.screenKind=t,t){case"list":r.rows.push(v("list",{title:e||"목록"}));break;case"detail":{const o=f({kind:"detail"});o.title=e?e+" 결과":"상세";const n=f({kind:"queryForm"});n.title=e?e+" 조회":"조회",n.config={fields:[{name:"id",label:"ID",type:"number",required:!0,default:""}],submitLabel:"조회",targetWidgetId:o.id},r.rows.push({id:g("row"),widths:[12],widgets:[n],style:{...h}}),r.rows.push({id:g("row"),widths:[12],widgets:[o],style:{...h}});break}case"form-new":{const o=f({kind:"formDialog"});o.title=e||"신규 등록",o.config={buttonLabel:"+ 신규 등록",buttonVariant:"success",dialogTitle:e||"신규 등록",fields:[],confirmBeforeSubmit:!1,refreshTargetWidgetId:null},r.rows.push({id:g("row"),widths:[12],widgets:[o],style:{...h}});break}case"form-edit":{const o=f({kind:"formDialog"});o.title=e||"수정",o.config={buttonLabel:"수정",buttonVariant:"primary",dialogTitle:e||"수정",fields:[],confirmBeforeSubmit:!1,refreshTargetWidgetId:null};const n=f({kind:"formDialog"});n.title="삭제",n.config={buttonLabel:"삭제",buttonVariant:"danger",dialogTitle:"삭제 확인",fields:[{name:"id",label:"ID",type:"number",required:!0,default:""}],confirmBeforeSubmit:!0,refreshTargetWidgetId:null};const s=f({kind:"detail"});s.title=e?e+" — 현재 값":"현재 값",r.rows.push({id:g("row"),widths:[12],widgets:[s],style:{...h}}),r.rows.push({id:g("row"),widths:[6,6],widgets:[o,n],style:{...h}});break}case"dashboard":r.rows.push(y([3,3,3,3],[{kind:"stat",title:"지표 1",config:{color:"primary"}},{kind:"stat",title:"지표 2",config:{color:"success"}},{kind:"stat",title:"지표 3",config:{color:"warning"}},{kind:"stat",title:"지표 4",config:{color:"danger"}}])),r.rows.push(y([8,4],[{kind:"chart",title:"추이"},{kind:"list",title:"최근"}]));break;case"kanban":r.rows.push(y([4,4,4],[{kind:"list",title:"To Do"},{kind:"list",title:"In Progress"},{kind:"list",title:"Done"}]));break;case"fileTransfer":r.rows.push(v("fileTransfer",{title:e||"파일 전송"}));break;case"calendar":r.rows.push(v("calendar",{title:e||"일정"}));break;case"chart":r.rows.push(y([4,4,4],[{kind:"stat",title:"총계"},{kind:"stat",title:"평균"},{kind:"stat",title:"최대"}])),r.rows.push(v("chart",{title:"분포"}));break;case"report":r.rows.push(v("markdown",{title:"리포트 제목",config:{body:"리포트 개요 / 요약문…"}})),r.rows.push(v("list",{title:"상세 내역"}));break;case"empty":break;default:console.warn(`[compositeSchema] createCompositeSpecForKind: unknown kind "${t}", falling back to empty composite. Expected one of: list | detail | form-new | form-edit | dashboard | kanban | calendar | chart | report | empty`);break}return r}function v(t,{title:e="",config:a={}}={}){const r={id:g("row"),widths:[12],widgets:[f({kind:t})],style:{...h}};return e&&(r.widgets[0].title=e),a&&(r.widgets[0].config={...r.widgets[0].config,...a}),r}function y(t,e){if(t.length!==e.length)throw new Error("widths 와 widgetSpecs 길이 불일치");const a=e.map(r=>{const o=f({kind:r.kind});return r.title&&(o.title=r.title),r.config&&(o.config={...o.config,...r.config}),o});return{id:g("row"),widths:[...t],widgets:a,style:{...h}}}function Z({widths:t=[12],widgets:e=null}={}){if(!U(t))throw new Error(`Row widths 는 합이 12 여야 합니다; 받은 값 [${t.join(",")}]`);let a;if(Array.isArray(e)){if(e.length!==t.length)throw new Error(`Row 의 widgets 개수 (${e.length}) 와 widths 개수 (${t.length}) 가 일치해야 합니다.`);a=e}else a=t.map(()=>f({kind:"text"}));return{id:g("row"),widths:[...t],widgets:a,style:{...h}}}const h=Object.freeze({gap:16,padding:0,bgColor:"transparent"});function he(t){return t&&(t.style={...h,...t.style||{}},t)}function f({kind:t="text"}={}){const e=S(t)||S("text");return{id:g("wdg"),kind:e.id,title:"",source:null,config:JSON.parse(JSON.stringify(e.defaultConfig)),style:{...O},...e.rowClickable?{onRowClick:H()}:{}}}const O=Object.freeze({height:"auto",padding:16,border:!0,shadow:"none",bgColor:"#ffffff"}),be=[{id:"none",label:"없음"},{id:"sm",label:"약함"},{id:"md",label:"중간"}];function ve(t){return t&&(t.style={...O,...t.style||{}},t)}function we(t,e={}){switch(t){case"endpoint":return{type:"endpoint",method:e.method||"GET",path:e.path||null,resultKey:e.resultKey||null,controllerId:e.controllerId??null};case"storeState":return{type:"storeState",resourceKey:e.resourceKey||null,stateName:e.stateName||null};case"storeCompute":return{type:"storeCompute",resourceKey:e.resourceKey||null,stateName:e.stateName||null,op:e.op||"count",field:e.field||null,value:e.value??null,fnName:e.fnName||null};case"customVar":return{type:"customVar",varName:e.varName||null};default:throw new Error(`Unknown data source type: ${t}`)}}const ye=[{labelKey:"rp_1",widths:[12]},{labelKey:"rp_2eq",widths:[6,6]},{labelKey:"rp_3eq",widths:[4,4,4]},{label:"2:1",widths:[8,4]},{label:"1:2",widths:[4,8]},{label:"1:2:1",widths:[3,6,3]},{labelKey:"rp_4eq",widths:[3,3,3,3]}];function U(t){if(!Array.isArray(t)||t.length===0||t.length>12)return!1;for(const e of t)if(!Number.isInteger(e)||e<1||e>12)return!1;return t.reduce((e,a)=>e+a,0)===12}function X(t,e=null){const a=[...t];if(a.length>=12)return a;let r=e??Math.max(1,Math.floor(12/(a.length+1)));const o=a.reduce((c,d)=>c+Math.max(0,d-1),0);if(r=Math.min(r,o,12-a.length),r<1)return a;let n=r;const s=a.map((c,d)=>({w:c,i:d})).sort((c,d)=>d.w-c.w);let i=0;for(;n>0;){const c=s[i%s.length];if(a[c.i]>1&&(a[c.i]--,n--),i++,i>1e3)break}return a.push(r),a}function Q(t,e){if(t.length<=1)return t;const a=t[e],r=t.filter((s,i)=>i!==e);let o=a,n=Math.min(e,r.length-1);for(;o>0;)r[n%r.length]++,o--,n++;return r}function xe(t,e,a){const r=[...t],o=r[e];return r[e]=r[a],r[a]=o,r}function ee(t,e){if((t==null?void 0:t.kind)==="button")return _(e).map(n=>n.name);const a=(t==null?void 0:t.config)||{},r=a.columns||a.fields||a.keys,o=Array.isArray(r)?r.map(n=>typeof n=="string"?n:(n==null?void 0:n.key)||(n==null?void 0:n.name)).filter(Boolean):[];return[...new Set(["id",...o])]}function ke(t){var i,c,d;const e=[];if(!t)return e;const r=(t.rows||[]).flatMap(l=>l.widgets||[]);if(!r.length)return e;const o=_(t).length>0,n=new Set(["detail","form","formDialog","queryForm"]);r.some(l=>{var u,b,p;return n.has(l.kind)&&(l.kind==="detail"||l.kind==="queryForm"&&!l.source||["PUT","PATCH","DELETE"].includes((u=l.source)==null?void 0:u.method))&&!((p=(b=l.config)==null?void 0:b.fields)!=null&&p.some(w=>w.name==="id"))})&&!o&&e.push({level:"warn",message:"이 화면은 항목 하나를 다루는데 경로에 :id 같은 파라미터가 없습니다. 목록에서 값을 넘길 통로가 없어 빈 화면이 됩니다."});for(const l of r)if(!(l.kind==="fileTransfer"||l.kind==="markdown"||l.kind==="image"&&((i=l.config)!=null&&i.src)||l.kind==="button"&&((c=l.onRowClick)==null?void 0:c.action)==="navigate")){if(!l.source){e.push({level:"warn",widgetId:l.id,message:`'${l.title||l.kind}' 에 데이터 소스가 없습니다. 카드의 [데이터 소스] 딱지를 눌러 API 를 고르세요.`});continue}["queryForm","formDialog","form"].includes(l.kind)&&((Array.isArray((d=l.config)==null?void 0:d.fields)?l.config.fields:[]).filter(p=>(p==null?void 0:p.name)&&p.name!=="id").length||e.push({level:"warn",widgetId:l.id,message:`'${l.title||l.kind}' 에 입력란이 없습니다. [데이터 소스] 딱지를 눌러 API 를 다시 고르면 입력란을 다시 분석합니다. 그래도 비어 있으면 그 API 가 받는 입력이 없거나, 서비스에서 SQL 을 따라가지 못한 경우입니다.`}))}return e}function Se(t,e=[],a=null){var n;const r=t==null?void 0:t.onRowClick,o=[];if(!r||r.action==="none")return o;if(!J(t.kind))return o.push({level:"warn",message:`'${t.kind}' 위젯에는 행이 없어 클릭 설정이 동작하지 않습니다. 지워도 됩니다.`}),o;if(r.action==="navigate"){if(!r.target)return o.push({level:"error",message:"이동할 화면을 고르세요."}),o;if(a&&r.target===a)return o.push({level:"error",message:"자기 자신으로 이동하면 무한 루프가 됩니다."}),o;const s=e.find(d=>d.id===r.target);if(!s)return o.push({level:"error",message:`이동할 화면을 찾을 수 없습니다 (${r.target}). 화면이 지워졌을 수 있습니다.`}),o;for(const d of _(s)){if(!d.required)continue;((n=r.params)==null?void 0:n[d.name])||o.push({level:"error",message:`'${s.title||s.id}' 화면이 요구하는 '${d.name}' 이(가) 비어 있습니다.`})}const i=t.kind==="button"?e.find(d=>d.id===a):null,c=ee(t,i);for(const[d,l]of Object.entries(r.params||{})){if(!l)continue;const u=Y(l);u?i&&!c.includes(u)?o.push({level:"error",message:`'${d}' ← row.${u} — 현재 화면에서 '${u}' 파라미터를 받지 않습니다.`}):c.length&&!c.includes(u)&&o.push({level:"warn",message:`'${d}' ← row.${u} — 이 위젯의 열 목록에 '${u}' 가 없습니다. 오타가 아닌지 확인하세요.`}):o.push({level:"error",message:`'${d}' 의 값 '${l}' 은 row.필드 형식이어야 합니다.`})}}return o}function te(t){return String(t||"").replace(/(?:^|[-_\s])(.)/g,(e,a)=>a.toUpperCase())}function I(t){const e=te(t);return e.charAt(0).toLowerCase()+e.slice(1)}function Ce(t){return String(t||"").replace(/[^a-zA-Z0-9_\-.]/g,"")||"screen"}function re(t,e="  "){return String(t||"").split(`
`).map(a=>a.length?e+a:a).join(`
`)}function m(t){return String(t??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function ae(t){if(!t)return"item";const e=String(t).split("/").filter(Boolean);for(let a=e.length-1;a>=0;a--){const r=e[a];if(!r||r.startsWith(":")||r.startsWith("{")||/^(api|admin|v\d+|auth|internal)$/i.test(r)||/^(paged|search|count|summary|export|import|batch|bulk|new|edit)$/i.test(r)||!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(r))continue;let o=r.toLowerCase();return o.endsWith("ies")?o=o.slice(0,-3)+"y":o.endsWith("s")&&!o.endsWith("ss")&&(o=o.slice(0,-1)),o||"item"}return"item"}function Pe({imports:t=[],setup:e="",template:a="",style:r=""}={}){const n=[t.filter(Boolean).join(`
`),e].filter(Boolean).join(`

`),s=[];return s.push("<script setup>"),s.push(n),s.push("<\/script>"),s.push(""),s.push("<template>"),s.push(re(a,"  ")),s.push("</template>"),r&&r.trim()&&(s.push(""),s.push("<style scoped>"),s.push(r.trim()),s.push("</style>")),s.push(""),s.join(`
`)}const M=/^\/api\/([A-Za-z][A-Za-z0-9_-]{0,47})\/files$/,K=/^(?:admin|aidot|auth|oauth|internal|system|config|health|metrics|workspace|api|mci|eai|uploads?|events|users?|security|secure|session|backup|license|lab|sse|ai_studio|constructor|prototype)(?:[-_]|$)|^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;function oe(t){var a;if(t==="/api/note-files"||t==="/api/uploads")return!0;const e=typeof t=="string"&&t.length<=59&&((a=M.exec(t))==null?void 0:a[1]);return!!e&&e.length<=48&&!K.test(e)}const $=t=>((t==null?void 0:t.screens)||[]).some(e=>{var a;return(a=e==null?void 0:e.rows)==null?void 0:a.some(r=>{var o;return(o=r==null?void 0:r.widgets)==null?void 0:o.some(n=>(n==null?void 0:n.kind)==="fileTransfer")})});function Te(t){const e=m(JSON.stringify(t.config||{}));return`<FileTransferWidget title="${m(t.title||"")}" :config="${e}" />`}const x=t=>String(t||"").startsWith("en");function _e(t,e){if(!x(e)||!$(t))return t;const a=o=>{if((o==null?void 0:o.kind)!=="fileTransfer")return o;const n={...o.config};return n.chooseLabel==="이미지 선택"&&(n.chooseLabel="Choose an image"),n.chooseLabel==="파일 선택"&&(n.chooseLabel="Choose a file"),n.submitLabel==="업로드"&&(n.submitLabel="Upload"),{...o,config:n}},r=t.screens.map(o=>o!=null&&o.rows?{...o,rows:o.rows.map(n=>n!=null&&n.widgets?{...n,widgets:n.widgets.map(a)}:n)}:o);return{...t,screens:r}}function E(t){const e=(a,r)=>JSON.stringify(x(t)?r:a);return String.raw`
const MANAGED_ROUTE = ${M};
const RESERVED_ROUTE = ${K};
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
    root.textContent=${e("파일 전송 API 경로를 확인합니다. 예시 /api/product/files","Check the file transfer API path, for example /api/product/files.")};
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
    if(!validFilePath(path)) throw Error(${e("이 서버의 ","Enter a file URL under ")}+folder+${e(" 파일 주소를 입력합니다."," on this server.")});
    return path;
  }
  const url = path => new URL(endpoint(path), document.baseURI);
  const base = url(api);
  const local = ['127.0.0.1','localhost','[::1]'].includes(base.hostname);
  const maxMB = Math.max(1, Math.min(attachment?20:5, Math.floor(+config.maxMB || (attachment?20:5))));
  const format = n=>n.toLocaleString(${e("ko-KR","en-US")})+' B';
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
    const placeholder=node(panel,'small',attachment ? ${e("파일 없음","No file")} : ${e("이미지 없음","No image")});
    const img=node(panel,'img');
    img.alt=label;
    img.hidden=true;
    img.style.cssText='width:100%;height:155px;object-fit:contain';
    const caption=node(card,'div','','small pt-2 text-break');
    return (src, name='')=>{
      img.hidden=!src;
      placeholder.hidden=!!src;
      if(attachment)placeholder.textContent=name ? ${e("첨부 파일","Attachment")} : ${e("파일 없음","No file")};
      if(src)img.src=src;else img.removeAttribute('src');
      img.alt=label+' '+name;
      caption.textContent=name;
    };
  }
  const panel=node(root,'div','','d-grid gap-3');
  panel.style.gridTemplateColumns='minmax(0,1fr)';
  const auth=node(panel,'details','','border rounded-3 p-2');
  const signInLabel=managed
    ? ${e("업무 계정 로그인 · 서버에서 허용한 계정","Sign in with an app account allowed by the server")}
    : ${e("업무 계정 로그인 · 관리자 권한 필요","Sign in with an application account · Admin role required")};
  const summary=node(auth,'summary',signInLabel,'small fw-semibold');
  const login=node(auth,'form','','d-flex flex-wrap gap-2 align-items-end p-2');
  const username=field(login,${e("아이디","Username")});
  const password=field(login,${e("비밀번호","Password")},'password');
  login.autocomplete=username.autocomplete=password.autocomplete='off';
  username.required=password.required=true;
  const signIn=button(login,${e("로그인","Sign in")},null,'primary');
  signIn.type='submit';
  const signOut=button(auth,${e("인증 해제","Clear credentials")},()=>{ token=''; resetPrivate(); resetPolicy(); authState(); message(${e("인증을 해제했습니다.","Credentials cleared.")}); });
  function authState(){
    auth.hidden=!canLogin || !!session();
    auth.open=!auth.hidden && !token;
    login.hidden=!!token;
    login.classList.toggle('d-flex',!token);
    signOut.hidden=!token;
    summary.textContent=token?${e("업무 계정 로그인 완료","Signed in with an application account")}:signInLabel;
  }
  authState();
  const accessInfo=node(panel,'strong','','small text-primary');
  accessInfo.setAttribute('aria-live','polite');
  const picker=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const choose=node(picker,'input');
  choose.type='file';
  choose.hidden=true;
  const pick=button(picker,config.chooseLabel || (attachment?${e("파일 선택","Choose a file")}:${e("이미지 선택","Choose an image")}),()=>choose.click());
  const noSelection=${e("선택한 파일 없음","No file selected")};
  const selectedName=node(picker,'span',noSelection,'small text-break');
  selectedName.setAttribute('aria-live','polite');
  if(!attachment)choose.accept=types.join(',');
  const privacy=managed
    ? ${e(" MB. 서버가 허용한 계정으로 로그인합니다."," MB. Sign in with an account allowed by the server.")}
    : ${e(" MB. 공개 주소로 저장되므로 개인정보가 없는 이미지만 선택합니다."," MB. The image URL will be public. Choose a file with no personal information.")};
  const limitText=attachment ? ${e("첨부 파일 한 개, 최대 ","One attachment, up to ")} : ${e("PNG · JPEG · WebP 한 장, 최대 ","One PNG, JPEG or WebP image, up to ")};
  const hint=node(panel,'small',limitText+maxMB+privacy,'text-body-secondary');
  hint.id='image-hint-'+Math.random().toString(36).slice(2);
  pick.setAttribute('aria-describedby',hint.id);
  const pics=node(panel,'div','','d-grid gap-2');
  pics.style.gridTemplateColumns='repeat(auto-fit,minmax(min(212px,100%),1fr))';
  const preview=picture(pics,attachment?${e("선택한 파일","Selected file")}:${e("선택한 이미지","Selected image")});
  const stored=picture(pics,attachment?${e("서버 파일","Server file")}:${e("서버 이미지","Server image")});
  // A checked box applies to a single upload. Server policy and file ownership
  // are resolved for the current session and never persisted in the screen.
  const sharing=node(panel,'label','','small border rounded-3 p-2');
  const publishOnUpload=node(sharing,'input','','form-check-input me-2');
  publishOnUpload.type='checkbox';
  publishOnUpload.autocomplete='off';
  node(sharing,'span',${e("이 파일을 업로드할 때 공개 링크를 만듭니다. 링크가 있으면 로그인 없이 받을 수 있습니다.","Create a public link for this upload. Anyone with the link can download this file without signing in.")});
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
    const label={admin:${e("관리자 전용","Admin files")},owner:${e("내 파일","My files")},members:${e("회원 공유 파일","Shared member files")}};
    if(!Object.hasOwn(label,policy.scope))return;
    const scope=label[policy.scope];
    if(token)summary.textContent=${e("업무 계정 로그인 완료","Signed in with an application account")}+' · '+scope;
    const validScope=Object.hasOwn(label,policy.access)&&(policy.scope==='admin'||policy.scope===policy.access);
    const allowed=validScope&&(policy.publicLinks==='owner'||(policy.publicLinks==='admin'&&policy.scope==='admin'));
    canShare=config.showPublicLinks!==false && allowed && policy.canPublish===true;
    const notices=token ? [] : [scope];
    if(canShare)notices.push(${e("파일별 공개 가능","You can share individual files")});
    else if(config.showPublicLinks!==false)notices.push(${e("공개 링크 사용 불가","Public links unavailable")});
    if(policy.scope==='members')notices.push(${e("링크가 없어도 로그인한 회원은 파일을 볼 수 있습니다.","Signed-in members can open files even without a public link.")});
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
    throw Error(${e("공개 링크 응답을 확인할 수 없습니다. 서버 목록을 다시 조회합니다.","Could not verify the public link. Refresh the server list.")});
  }
  function showSharing(record){
    sharingTools.replaceChildren();
    sharingTools.hidden=true;
    if(!canShare||record?.canPublish!==true||!validFilePath(record.url)||record.url!==folder+record.fileName)return;
    const name=record.fileName;
    const link=checkedLink(record,name,record.publicUrl!=null);
    sharingTools.hidden=false;
    const box=node(sharingTools,'div','','d-flex flex-wrap align-items-center gap-2 border rounded-3 p-2');
    node(box,'strong',link ? ${e("공개 링크 사용 중","Public link active")} : ${e("공개 링크 없음","No public link")},'small');
    const change=publish=>run(async signal=>{
      const action=publish?'/publish/':'/unpublish/';
      const data=await request(api+action+name,signal,undefined,false,false,true);
      signal.throwIfAborted();
      checkedLink(data,name,publish);
      record.publicUrl=data.publicUrl;
      showSharing(record);
      message(publish?${e("공개 링크를 만들었습니다.","Public link created.")} : ${e("공개를 해제했습니다. 이미 받은 사본은 남습니다.","Public link revoked. Existing copies remain.")});
    });
    if(!link){
      const confirm=button(box,${e("공개 링크 만들기","Create public link")},()=>{
        confirm.hidden=true;
        node(box,'span',${e("이 파일은 링크가 있는 누구나 로그인 없이 받을 수 있습니다.","Anyone with this link can download the file without signing in.")},'small text-danger');
        button(box,${e("이 파일 공개","Share this file")},()=>change(true),'primary');
        button(box,${e("취소","Cancel")},()=>showSharing(record),'outline-secondary');
      });
      return;
    }
    button(box,${e("링크 복사","Copy link")},()=>run(async signal=>{
      try{await navigator.clipboard.writeText(link);}
      catch{throw Error(${e("브라우저의 클립보드 권한을 확인합니다.","Allow clipboard access in your browser.")});}
      signal.throwIfAborted();
      message(${e("공개 링크를 복사했습니다. 공유할 사람에게만 보냅니다.","Link copied. Send it only to the intended recipients.")});
    }));
    button(box,${e("공개 해제","Revoke link")},()=>change(false),'outline-danger');
  }

  const actions=node(panel,'div','','d-flex flex-wrap align-items-center gap-2');
  const upload=button(actions,config.submitLabel || ${e("업로드","Upload")},()=>run(send),'primary');
  const reset=button(actions,${e("선택 해제","Clear selection")},()=>{resetPrivate(); message('');pick.focus();},'outline-secondary');
  const cancel=button(actions,${e("전송 취소","Cancel transfer")},()=>operation?.abort(),'outline-danger');
  const status=node(panel,'div','','small fw-semibold');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.setAttribute('aria-atomic','true');
  const row=node(panel,'div','','d-flex flex-wrap align-items-end gap-2');
  const location=field(row,attachment?${e("파일 주소","File URL")}:${e("이미지 주소","Image URL")});
  location.placeholder=folder+'…';
  location.autocomplete='off';
  const view=button(row,${e("주소로 조회","View by URL")},()=>run(signal=>retrieve(location.value,signal)));
  const download=node(row,'a',${e("내려받기","Download")},'btn btn-sm btn-success');
  const sharingTools=node(panel,'div');
  sharingTools.hidden=true;
  const server=node(panel,'div','','d-grid gap-2');
  server.hidden=config.showList===false;
  server.classList.toggle('d-grid',!server.hidden);
  const list=button(server,attachment?${e("서버 목록","List server files")}:${e("서버 목록","List server images")},()=>run(loadList),'outline-secondary');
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
        message(limitText+maxMB+${e(" MB입니다. 빈 파일은 사용할 수 없습니다."," MB. Empty files are not supported.")},true);
      }else{
        selectedName.textContent=file.name;
        current=file;
        if(!attachment)localUrl=URL.createObjectURL(file);
        preview(localUrl,file.name+' · '+format(file.size));
        message(${e("선택한 파일을 확인하고 업로드합니다.","Check the selected file before uploading.")});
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
      if(base.protocol!=='https:' && !(local && base.protocol==='http:'))throw Error(${e("HTTPS 연결을 사용하세요.","Use an HTTPS connection.")});
      await fn(task.signal);
    }catch(error){
      if(!stopped)message(task.signal.aborted
        ? (task.signal.reason==='timeout'?${e("요청 시간이 지났습니다.","The request timed out.")}:${e("요청을 취소했습니다.","Request canceled.")})+${e(" 전송 여부는 서버 목록에서 확인하세요."," Check the server list to see if the transfer completed.")}
        : error instanceof TypeError ? ${e("서버 주소와 인증서, 연결 상태를 확인하세요.","Check the server address, certificate and network connection.")} : error.message,true);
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
        ? ${e("서버에서 허용한 업무 계정으로 먼저 로그인합니다.","Sign in with an app account allowed by the server.")}
        : ${e("관리자 권한이 있는 업무 계정으로 먼저 로그인하세요.","Sign in with an application account that has the admin role.")});
    }
    const target=url(path);
    if(target.origin!==base.origin || target.username || target.password || target.hash ||
       (binary && (!managed || !validFilePath(path))))throw Error(${e("파일 서버 주소를 확인합니다.","Check the file server address.")});
    const headers=sign ? {'Content-Type':'application/json'} : {Authorization:'Bearer '+authToken};
    const response=await fetch(target,{method:post||body?'POST':'GET',headers,body,signal,redirect:'error',credentials:'omit',cache:'no-store'});
    if(response.status===401){token='';resetPrivate();resetPolicy();authState();throw Error(sign?${e("로그인 정보를 확인하세요.","Check your username and password.")}:${e("로그인을 다시 확인하세요.","Sign in again.")});}
    if(response.status===403)throw Error(sign
      ? ${e("로그인하려면 이 앱과 API를 같은 HTTPS 주소에서 여세요.","To sign in, serve the app and API from the same HTTPS origin.")}
      : notes
        ? ${e("이 계정에 파일 접근 권한이 없습니다. 서버의 NOTE_FILES_ACCESS 설정을 확인합니다.","This account cannot access these files. Check NOTE_FILES_ACCESS on the server.")}
        : ${e("이 계정으로 요청할 수 없습니다. 파일 접근 및 공개 권한을 확인합니다.","Check the file access and sharing permissions for this account.")});
    // Older private controllers have no access endpoint. Every file operation
    // still checks the private response header, including the pre-upload list.
    if(managed && response.status===404 && path===api+'/access')return null;
    if(response.status===404 && managed)throw Error(${e("등록한 파일 전송 주소와 파일 이름을 확인합니다.","Check the registered file API path and file name.")});
    if(response.status===404)throw Error(${e("API 경로를 확인하세요. NoteFileController 또는 내장 업로드 API가 필요합니다.","Check the API path. Enable NoteFileController or the built-in upload API.")});
    if(response.status===413)throw Error(${e("서버의 허용 용량을 초과했습니다.","The file exceeds the server size limit.")});
    if(response.status===415)throw Error(${e("이미지 형식과 파일 내용을 확인하세요.","Check the image format and file contents.")});
    if(!response.ok)throw Error(${e("요청 실패 (HTTP ","Request failed (HTTP ")}+response.status+')');
    if((notes||path===api+'/access'||post||canShare) && !sign && response.headers.get('X-Aidot-File-Access') !== 'private')
      throw Error(notes ? ${e("최신 비공개 NoteFileController를 서버에 등록합니다.","Install the current private NoteFileController on the server.")} : ${e("서버가 비공개 파일 API를 지원하는지 확인합니다.","Check that the server supports private files.")});
    if(binary)return response;
    const value=await response.json();
    return value?.data?.data ?? value?.data ?? value;
  }
  login.onsubmit=e=>{
    e.preventDefault();
    run(async signal=>{
      message(${e("로그인 중…","Signing in…")});
      const payload=JSON.stringify({username:username.value.trim(),password:password.value,requestCode:crypto.randomUUID()});
      password.value='';
      const data=await request('/api/auth/login',signal,payload,true);
      if(!data?.accessToken)throw Error(${e("추가 인증이 필요한 계정입니다. 앱에서 로그인한 뒤 다시 시도하세요.","This account requires additional verification. Sign in through the app and try again.")});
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
      message(${e("로그인했습니다.","Signed in.")});
    });
  };

  async function retrieve(value,signal,original,record){
    const path=verifiedPath(value,base.origin);
    clearServer();
    location.value=path;
    message(${e("서버에서 파일 확인 중…","Checking the file on the server…")});
    // Authenticate only the validated path under this specific private file API.
    // Public images never receive credentials.
    const response=managed ? await request(path,signal,undefined,false,true) : await fetch(new URL(path,base.origin),{signal,redirect:'error',credentials:'omit',cache:'no-store'});
    const mime=response.headers.get('content-type')?.split(';')[0];
    if(!response.ok || !(types.includes(mime)||(attachment&&mime==='application/octet-stream')) || +response.headers.get('content-length')>MAX_BYTES)
      throw Error(${e("서버 파일 경로와 형식을 확인합니다.","Check the server file path and file type.")});
    const reader=response.body.getReader();
    let size=0;
    const chunks=[];
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>MAX_BYTES){await reader.cancel();throw Error(${e("내려받기 허용 용량을 초과했습니다.","The file exceeds the download size limit.")});}
      chunks.push(value);
    }
    const blob=new Blob(chunks,{type:attachment?'application/octet-stream':mime});
    if(!size)throw Error(${e("서버 파일이 비어 있습니다.","The server file is empty.")});
    if(original){
      const bytes=new Uint8Array(await original.arrayBuffer());
      const result=new Uint8Array(await blob.arrayBuffer());
      if(bytes.length!==result.length || bytes.some((b,i)=>b!==result[i]))throw Error(${e("원본과 서버 파일이 일치하지 않습니다.","The server file differs from the original.")});
    }
    signal.throwIfAborted();
    serverUrl=URL.createObjectURL(blob);
    download.download=path.split('/').pop();
    download.href=serverUrl;
    stored(attachment?'':serverUrl,download.download+' · '+format(size));
    if(record)showSharing(record);
    message(original?${e("업로드 완료 · 원본과 서버 파일 일치","Upload complete · The server file matches the original.")}:${e("서버 파일 확인 완료","Server file verified.")});
  }
  async function send(signal){
    if(!current)return;
    const file=current;
    clearServer();location.value='';
    message(${e("업로드 중…","Uploading…")});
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
      if(result.fileName!==path.split('/').pop()||result.size!==file.size)throw Error(${e("서버가 반환한 파일 정보가 일치하지 않습니다.","The server returned inconsistent file details.")});
      if(managed)checkedLink(result,result.fileName,publish);
      await retrieve(path,signal,file,{...result,canPublish:canShare&&result.canPublish!==false});
    }catch(error){
      if(publish&&!signal.aborted)throw Error(${e("공개 링크 응답 또는 파일을 확인할 수 없습니다. 서버 목록에서 공개 여부를 확인합니다.","Could not verify the public link or file. Check the sharing status in the server list.")});
      throw error;
    }
    if(publish)message(${e("원본과 서버 파일 일치 · 공개 링크를 만들었습니다.","The server file matches the original. Public link created.")});
  }
  async function loadList(signal){
    items.replaceChildren();
    clearServer();
    location.value='';
    message(${e("서버 목록 조회 중…","Loading the server list…")});
    const rows=await request(api+'/'+profile,signal);
    if(!Array.isArray(rows))throw Error(${e("서버 목록 응답을 확인합니다.","Check the server list response.")});
    const files=rows.filter(row=>validFilePath(row?.url) && (!managed || row.url===folder+row.fileName) && Number.isSafeInteger(row.size) && row.size>0 && row.size<=MAX_BYTES);
    for(const row of files){
      const el=button(items,'',()=>run(task=>retrieve(row.url,task,undefined,row)));
      el.className='list-group-item list-group-item-action small text-break';
      node(el,'span',row.url.split('/').pop());
      node(el,'small',' · '+format(row.size),'text-secondary');
    }
    const caption=attachment?${e("서버 파일 ","Files on the server: ")}:${e("서버 이미지 ","Images on the server: ")};
    message(caption+files.length+${e("개","")}+(files.length?${e(" · 확인할 파일을 선택합니다."," · Select a file to view it.")}:''));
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
`}E("ko");const ne=t=>`import { apiUrl, getAccessToken, onAccessTokenChange } from '@/api/axios';
${E(t)}
export function attachImageTransfer(root,config){
  const attach=()=>transferPanel(root,config,apiUrl,getAccessToken,true);
  let dispose=attach();
  const unsubscribe=onAccessTokenChange(()=>{ dispose(); dispose=attach(); });
  return ()=>{ unsubscribe(); dispose(); };
}
`,se=t=>`<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { attachImageTransfer } from '@/api/imageTransfer';
const props=defineProps({title:String,config:Object});
const panel=ref(null);
let dispose;
onMounted(()=>{dispose=attachImageTransfer(panel.value,props.config);});
onBeforeUnmount(()=>dispose?.());
<\/script>
<template>
  <section class="card p-3" :aria-label="title || '${x(t)?"File transfer":"파일 전송"}'">
    <h3 v-if="title" class="h6 mb-3">{{title}}</h3>
    <div ref="panel"></div>
  </section>
</template>
`;ne("ko");se("ko");const $e=`import {useRef,useEffect} from 'react';
import {attachImageTransfer} from '@/api/imageTransfer';
export default function FileTransferWidget({config}){
  const panel=useRef(null);
  useEffect(()=>attachImageTransfer(panel.current,config),[config]);
  return <div ref={panel} />;
}
`,ie=t=>`${E(t)}
const FileTransferWidget={
  props:{title:String,config:Object},
  mounted(){
    this.dispose=transferPanel(this.$refs.root,this.config,path=>path,()=>window.__previewToken,false);
  },
  beforeUnmount(){this.dispose?.();},
  template:'<section class="card p-3"><h3 v-if="title" class="h6 mb-3">{{title}}</h3><div ref="root"></div></section>'
};
`;ie("ko");const Ee=t=>$(t)?`        '/uploads/images/': { target, changeOrigin: true, secure: true },
`:"";function Ne(t,e){if(!$(t))return"";const a=x(e),r=[...new Set((t.screens||[]).flatMap(d=>(d.rows||[]).flatMap(l=>(l.widgets||[]).filter(u=>u.kind==="fileTransfer").map(u=>{var b;return((b=u.config)==null?void 0:b.api)??"/api/note-files"}).filter(u=>oe(u)&&u!=="/api/uploads"))))],o=r.join(", "),n=r.length?a?`
## Private file API

This app uses ${o}. Sign in with an app account allowed to use the selected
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
`:`
## 비공개 파일 전송

이 앱은 ${o} 주소를 사용합니다. 서버가 허용한 업무 계정으로 로그인합니다.
관리자 전용, 개인별, 회원 공유 공간은 서로 분리됩니다. /api/note-files에서
NOTE_FILES_ACCESS의 기본값은 admin입니다. owner는 개인 공간, members는 회원 공유 공간입니다.
일반 컨트롤러는 해당 컨트롤러의 파일 접근 및 공개 링크 설정을 사용합니다.

서버가 허용한 경우 업로드 전 공개 옵션을 체크하면 visibility=public을 전송합니다.
체크하지 않으면 비로그인 링크를 만들지 않습니다. 회원 공유 공간에서는 다른 회원도 볼 수 있습니다.
나중에 공유하려면 서버 목록에서 내가 올린 파일을 선택하고 공개 링크 만들기를 눌러 확인합니다.
링크를 복사한 뒤 시크릿 창에서 확인합니다. 해당 파일 한 개만 열립니다.
공개를 해제해도 이미 받은 사본은 남습니다. 화면에서 도구를 숨겨도 기존 링크와 서버 권한은 유지됩니다.
`:"",s=a?`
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
`:`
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

`,i=String.raw`~~~powershell
$root = Read-Host '${a?"AidotExpress installation directory":"AidotExpress 설치 폴더 경로"}'
$public = Join-Path $root 'app\public'
if (!(Test-Path -LiteralPath $public -PathType Container)) { throw '${a?"Check the installation directory.":"설치 경로를 확인하세요."}' }
$dest = Join-Path $public 'transfer-lab'
if (Test-Path -LiteralPath $dest) { throw '${a?"The destination already exists.":"이미 사용 중인 경로입니다."}' }
$env:VITE_APP_BASE = '/public/transfer-lab/'
npm.cmd install
if ($LASTEXITCODE -ne 0) { throw '${a?"Dependency installation failed.":"의존성 설치 실패"}' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw '${a?"Build failed.":"빌드 실패"}' }
Copy-Item -LiteralPath '.\dist' -Destination $dest -Recurse
~~~
`,c=a?`
Open https://127.0.0.1:7901/public/transfer-lab/index.html in your browser.
Adjust the installation path and port to match your server. Use index.html for direct visits.
Before building another app, close PowerShell or restore the previous VITE_APP_BASE value.
Forward /api/ on the same HTTPS origin to Aidot Express. Only the public /api/uploads example needs /uploads/images/.
Route only app pages to index.html. Keep the original admin console files intact.
`:`
브라우저에서 https://127.0.0.1:7901/public/transfer-lab/index.html 을 엽니다.
설치 경로와 포트는 환경에 맞추세요. 경로에 직접 다시 접속할 때는 index.html로 시작하세요.
다른 앱을 빌드하기 전 PowerShell을 닫거나 VITE_APP_BASE 값을 원래대로 복원하세요.
같은 HTTPS 주소의 /api/를 Aidot Express로 전달합니다. 공개 예제 /api/uploads만 /uploads/images/를 사용합니다.
앱 화면 경로만 index.html로 연결합니다. 관리자 콘솔의 원래 파일은 교체하지 마세요.
`;return n+s+i+c}const W=String.raw`
// YYYY-MM-DD의 일자는 서버가 제공한 표기 그대로 유지한다. UTC 변환으로 하루가 밀리지 않는다.
function calendarMonth(rows, config, selected) {
  const now = new Date();
  const current = now.getFullYear() * 12 + now.getMonth();
  const events = new Map();
  for (const row of rows) {
    const input = String(row?.[config.dateField || 'date'] || '');
    const match = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(?:[ T]|$)/.exec(input);
    if (!match) continue;
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) continue;
    const key = year * 12 + month - 1;
    if (!events.has(key)) events.set(key, new Map());
    const days = events.get(key);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push({ row, label: String(row[config.labelField || 'title'] ?? row.name ?? day) });
  }
  const start = events.has(current) || !events.size ? current : Math.min(...events.keys());
  const key = selected ?? start;
  const year = Math.floor(key / 12);
  const month = key - year * 12;
  const offset = new Date(year, month, 1).getDay();
  const last = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: Math.ceil((last + offset) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day < 1 || day > last ? null : {
      day, today: key === current && day === now.getDate(),
      events: events.get(key)?.get(day) || [],
    };
  });
  const title = new Intl.DateTimeFormat(globalThis.document?.documentElement?.lang || 'ko', {
    year: 'numeric', month: 'long',
  }).format(new Date(year, month, 1));
  return { key, title, days };
}
`,q=String.raw`
// HTML 태그·스크립트 삽입 없이 제목, 목록, 굵은 글씨를 처리한다.
function markdown(body) {
  return String(body || '').split(/\r?\n/).map(line => {
    const heading = /^(#{1,4})\s+/.exec(line);
    const bullet = /^[-*]\s+/.test(line);
    const text = line.replace(/^(?:#{1,4}|[-*])\s+/, '');
    const segments = text.split(/(\*\*[^*]+\*\*)/).map(s =>
      s.startsWith('**') && s.endsWith('**') ? h('strong', s.slice(2, -2)) : s);
    if (bullet) segments.unshift('• ');
    return h(heading ? 'h' + (heading[1].length + 1) : 'p', { class: 'mb-2' }, segments);
  });
}

function chart(rows, config, title) {
  const keys = Object.keys(rows[0] || {});
  const label = config.labelField || keys.find(k => typeof rows[0]?.[k] === 'string');
  const amount = config.valueField || keys.find(k => k !== 'id' && typeof rows[0]?.[k] === 'number') || keys[1];
  const palette = ['#315bb9', '#168b97', '#d56934', '#8752b5', '#db9e17', '#9b4372'];
  const values = rows.map((row, index) => {
    const number = Number(row?.[amount]);
    return { text: String(row?.[label] ?? index + 1), number: Number.isFinite(number) ? number : 0,
      color: palette[index % palette.length] };
  });
  const pieces = [];
  const round = ['pie', 'doughnut'].includes(config.chartType);
  if (round) {
    const total = values.reduce((sum, v) => sum + Math.max(v.number, 0), 0) || 1;
    const radius = config.chartType === 'pie' ? 44 : 68;
    let start = 0;
    for (const item of values) {
      const size = Math.max(item.number, 0) * 100 / total;
      pieces.push(h('circle', { cx: 180, cy: 96, r: radius, fill: 'none', stroke: item.color,
        'stroke-width': (88 - radius) * 2, pathLength: 100,
        'stroke-dasharray': size + ' ' + (100 - size), 'stroke-dashoffset': -start,
        transform: 'rotate(-90 180 96)' }, [h('title', item.text + ' ' + item.number)]));
      start += size;
    }
  } else {
    const low = values.reduce((n, v) => Math.min(n, v.number), 0);
    const high = values.reduce((n, v) => Math.max(n, v.number), 0);
    const y = n => 180 - (n - low) / (high - low || 1) * 164;
    const x = i => 10 + (i + 0.5) * 340 / values.length;
    const width = Math.min(45, 240 / values.length);
    const line = config.chartType === 'line';
    pieces.push(h('line', { x1: 6, x2: 354, y1: y(0), y2: y(0), stroke: '#c9d2e4' }));
    if (line) pieces.push(h('polyline', { points: values.map((v, i) => x(i) + ',' + y(v.number)).join(' '),
      fill: 'none', stroke: '#305cb3', 'stroke-width': 2 }));
    values.forEach((v, i) => {
      const shape = line ? { cx: x(i), cy: y(v.number), r: 4 } :
        { x: x(i) - width / 2, y: Math.min(y(0), y(v.number)), width,
          height: Math.abs(y(0) - y(v.number)), rx: 3 };
      pieces.push(h(line ? 'circle' : 'rect', { ...shape, fill: v.color }, [h('title', v.text + ' ' + v.number)]));
    });
  }
  return [
    h('svg', { viewBox: '0 0 360 192', role: 'img', 'aria-label': title || amount, width: '100%', height: 220 }, pieces),
    h('ul', { class: 'list-unstyled d-flex flex-wrap gap-3 small mb-0' }, values.map(v =>
      h('li', [h('span', { style: { color: v.color } }, '● '), v.text + ' ' + v.number.toLocaleString()]))),
  ];
}

function imageAddress(value) {
  const url = String(value || '');
  return /^(?:https?:\/\/|\/(?!\/)|(?:\.\/)?assets\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(url) && !url.includes('\\')
    ? url : null;
}
`,D=String.raw`
    const month = ref(null);
    const tr = (ko, en) => document.documentElement.lang === 'en' ? en : ko;
    function item(row, label) {
      return props.rowClickable
        ? h('button', { type: 'button', class: 'btn btn-link text-start p-0', onClick: () => emit('row-click', row) }, label)
        : h('span', label);
    }
    function calendar(rows, config) {
      const model = calendarMonth(rows, config, month.value);
      const button = (delta, text, label) => h('button', {
        type: 'button', class: 'btn btn-sm btn-outline-secondary', 'aria-label': label,
        onClick: () => { month.value = model.key + delta; },
      }, text);
      const weekdays = tr('일 월 화 수 목 금 토', 'Sun Mon Tue Wed Thu Fri Sat').split(' ');
      return [
        h('div', { class: 'd-flex justify-content-between align-items-center mb-2' }, [
          button(-1, '‹', tr('이전 달', 'Previous month')),
          h('strong', { 'aria-live': 'polite' }, model.title),
          button(1, '›', tr('다음 달', 'Next month')),
        ]),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' } }, [
          ...weekdays.map(day => h('div', { class: 'text-center small text-muted py-1' }, day)),
          ...model.days.map(cell => h('div', { class: 'border-top p-1 small',
            style: { minHeight: '3.6rem', overflowWrap: 'anywhere' } }, !cell ? [] : [
              h('span', { class: cell.today ? 'badge text-bg-primary' : '' }, String(cell.day)),
              ...cell.events.map(event => h('div', { class: 'rounded bg-primary-subtle mt-1 p-1' }, [item(event.row, event.label)])),
            ])),
        ]),
      ];
    }

    function content() {
      const config = props.config || {};
      const value = primary.value;
      const rows = Array.isArray(records.value) ? records.value : [];
      if (props.kind === 'markdown') return markdown(config.body);
      if (props.kind === 'image') {
        const src = imageAddress(config.src || config.url || value);
        const alt = config.alt || props.title || '';
        return src ? [h('img', { class: 'img-fluid', src, alt, referrerpolicy: 'no-referrer', loading: 'lazy' })] : [alt];
      }
      if (props.kind === 'progress') {
        const max = Math.max(1, Number(config.max) || 100);
        return [h('progress', { max, value: Number(value) || 0, class: 'w-100', 'aria-label': props.title }),
          (value ?? 0) + ' / ' + max];
      }
      if (props.kind === 'calendar') return calendar(rows, config);
      if (!rows.length) return [h('span', { class: 'text-muted' }, tr('데이터가 없습니다.', 'No data.'))];
      if (props.kind === 'chart') return chart(rows, config, props.title);
      return [h('ol', { class: 'border-start ps-4 mb-0' }, rows.map(row => {
        const when = row?.[config.timeField || 'date'];
        const label = String(row?.[config.labelField || 'title'] ?? row?.name ?? JSON.stringify(row));
        return h('li', { class: 'py-1' }, [
          when ? h('time', { class: 'd-block small text-secondary' }, String(when)) : null,
          item(row, label),
        ]);
      }))];
    }

    return () => h('article', { class: 'card h-100' }, [
      h('div', { class: 'card-body', style: { overflowWrap: 'anywhere' } }, [
        props.title ? h('h3', { class: 'h6 mb-3' }, props.title) : null,
        error.value ? h('p', { role: 'alert', class: 'text-danger' }, error.value)
          : loading.value ? h('p', { role: 'status' }, tr('불러오는 중…', 'Loading…')) : content(),
      ]),
    ]);
`,F=String.raw`  props: ['kind','config','title','rows','value','loading','error','endpoint','widgetId','rowClickable','source'],
  emits: ['row-click'],
  setup(props, { emit }) {`,Ae=`<script setup>
import { h, ref, computed } from 'vue';
defineOptions({ inheritAttrs: false });
${W}
${q}
const VisualContent = {
${F}
    const primary = computed(() => props.value);
    const records = computed(() => props.rows);
    const error = computed(() => props.error);
    const loading = computed(() => props.loading);
${D}
  },
};
<\/script>

<template>
  <VisualContent v-bind="$attrs" />
</template>
`,le=`
${W}
${q}
const VisualWidget = {
${F}
    const ctx = useRowContext();
    const loading = ref(false);
    const error = ref('');
    const result = ref(null);
    const records = computed(() => previewRows(result.value?.rows || props.rows || []));
    const primary = computed(() => {
      if (!result.value) return props.value;
      const { rows, data } = result.value;
      const source = props.source || {};
      const state = source.stateName === 'rows' ? rows
        : source.stateName === 'total' ? result.value.total : rows[0] ?? data;
      if (source.type !== 'storeCompute') return state;
      const numbers = rows.map(row => Number(row?.[source.field]) || 0);
      switch (source.op) {
        case 'pluck': return state?.[source.field];
        case 'filterCount': return rows.filter(row => String(row?.[source.field]) === String(source.value)).length;
        case 'min': return numbers.length ? numbers.reduce((a,b) => Math.min(a,b)) : 0;
        case 'max': return numbers.length ? numbers.reduce((a,b) => Math.max(a,b)) : 0;
        case 'sum': return numbers.reduce((a,b) => a+b, 0);
        case 'avg': return numbers.reduce((a,b) => a+b, 0) / (numbers.length || 1);
        default: return rows.length;
      }
    });
    if (props.endpoint?.path && String(props.endpoint.method || 'GET').toUpperCase() === 'GET') {
      watch(() => [JSON.stringify(ctx?.params), ctx?.refreshTokens[props.widgetId], __previewNav.version],
        async (_, __, cleanup) => {
          let current = true;
          cleanup(() => { current = false; });
          error.value = '';
          loading.value = true;
          try {
            const data = await fetchEndpoint(props.endpoint, {}, ctx);
            if (current) result.value = { ...resolveRows(data, props.endpoint.resultKey), data };
          } catch (cause) {
            if (current && cause.code !== INPUT_PENDING) error.value = cause.message;
          } finally {
            if (current) loading.value = false;
          }
        }, { immediate: true });
    }
${D}
  },
};
`,z=new Set(["chart","timeline","calendar","progress","image","markdown"]);function ce(t,{rows:e="[]",value:a="null",endpoint:r,click:o="",state:n=""}){if(!z.has(t.kind))return"";const s=c=>m(JSON.stringify(c||{})),i=r?`:endpoint="${r}" :source="${s(t.source)}"`:`:rows="${m(e)}" :value="${m(a)}"`;return`<VisualWidget kind="${t.kind}" title="${m(t.title)}" widget-id="${m(t.id)}" :config="${s(t.config)}" ${i}${n}${o} />`}function Ie(t,e){const a=t.source;return!z.has(t.kind)||!(a!=null&&a.resourceKey)?a:e.flatMap(r=>r.rows||[]).flatMap(r=>r.widgets||[]).map(r=>r.source).find(r=>(r==null?void 0:r.type)==="endpoint"&&r.path&&String(r.method||"GET").toUpperCase()==="GET"&&!/[{:]/.test(r.path)&&I(ae(r.path))===I(a.resourceKey))||a}function R(t,e=!1){const a=t.onRowClick;if((a==null?void 0:a.action)!=="navigate"||!a.target)return"";const r=i=>"'"+String(i).replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/[\n\r]/g," ")+"'",o=Object.entries(a.params||{}).filter(([i])=>/^[A-Za-z_]\w*$/.test(i)&&i!=="__proto__").map(([i,c])=>i+": "+r(c)).join(", "),s=("__previewNavigate("+r(a.target)+", { "+o+" }, "+(e?"null":"row")+")").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");return e?` @click="${s}"`:` :row-clickable="true" @row-click="(row) => ${s}"`}function de(t){var a;const e=m(((a=t.config)==null?void 0:a.placeholder)||"검색");return`<input type="search" class="form-control" aria-label="${m(t.title)||e}" placeholder="${e}" v-model="screenSearch" />`}function Re(t,e,a={}){var r,o;if(t.kind==="search")return de(t);if(t.kind==="button"){const n=m(JSON.stringify(String(t.title||((r=t.config)==null?void 0:r.label)||"버튼"))),s=m(((o=t.config)==null?void 0:o.variant)||"primary"),i=R(t,!0)||(e?` @click="runButton(${e})"`:"");return`<button type="button" class="btn btn-${s}"${i} v-text="${n}"></button>`}return ce(t,{endpoint:e,value:a.primary,rows:a.rowsExpr,click:R(t)})}const C=t=>Number.isInteger(t)&&t>=1&&t<=12;function k(t,e,a){var o,n,s;const r=(n=(o=t.responsive)==null?void 0:o[a])==null?void 0:n[e];return a!=="desktop"&&C(r)?r:a==="mobile"||!C((s=t.widths)==null?void 0:s[e])?12:t.widths[e]}function Le(t,e){const a=k(t,e,"desktop"),r=k(t,e,"tablet"),o=k(t,e,"mobile");return[o===12?"":"col-"+o,"col-md-"+r,r!==a?"col-lg-"+a:""].filter(Boolean).join(" ")}function Oe(t){const e=Number.isFinite(t)?Math.max(0,Math.min(240,t)):16;return"--bs-gutter-x:"+e+"px;--bs-gutter-y:"+e+"px"}function P(t,e,a,r=!1){var i;const o=e.map(c=>t.widgets[c]??f()),n=r?{...t,id:Z().id}:{...t},s={};for(const c of["mobile","tablet"])(i=t.responsive)!=null&&i[c]&&(s[c]=e.map(d=>t.responsive[c][d]??null));return{...n,widgets:o,widths:a,responsive:s}}function ue(t){return Array.from({length:t},(e,a)=>Math.floor(12/t)+(a<12%t?1:0))}function Ue(t,e,a){return U(a)?t.flatMap(r=>{if(r.id!==e)return[r];const o=P(r,a.map((i,c)=>c),[...a]),n=r.widgets.map((i,c)=>c).slice(a.length),s=[o];for(;n.length;){const i=n.splice(0,a.length);s.push(P(r,i,i.length===a.length?[...a]:ue(i.length),!0))}return s}):t}function T(t,e,a,r,o){const n={};for(const s of["mobile","tablet"]){const i=e.map(c=>{var l,u;const d=c===o?r:t;return((u=(l=d==null?void 0:d.responsive)==null?void 0:l[s])==null?void 0:u[d.widgets.indexOf(c)])??null});i.some(C)&&(n[s]=i)}return{...t,widths:a,widgets:e,responsive:n}}function Me(t,e,a,r){const o=t.find(p=>p.widgets.some(w=>w.id===e)),n=t.find(p=>p.id===a);if(!o||!n||e===r||o!==n&&n.widgets.length>=12)return t;const s=o.widgets.findIndex(p=>p.id===e),i=o.widgets[s],c=o.widgets.filter(p=>p!==i),d=o===n?[...c]:[...n.widgets],l=r==null?d.length:d.findIndex(p=>p.id===r);if(l<0)return t;const u=o===n?o.widths.filter((p,w)=>w!==s):X(n.widths),b=o===n?o.widths[s]:u.pop();return u.splice(l,0,b),d.splice(l,0,i),t.flatMap(p=>p===n?[T(p,d,u,o,i)]:p!==o?[p]:c.length?[T(p,c,Q(o.widths,s))]:[])}function Ke(t,e){return T(t,e.widgets,e.widths)}function We(t,e=null){const a=JSON.parse(JSON.stringify(t)),r=a.widgets.flatMap((n,s)=>e==null||e===n.id?[s]:[]);if(!r.length)throw new Error("Widget not found");const o=P(a,r,e==null?a.widths:[12],!0);for(const n of o.widgets)n.id=f().id;return o}const qe=`
${j}

function subscribeList(endpoint, reload) {
  const url = endpoint?.streamPath;
  if (!url || !/^\\/api\\/[a-z0-9_-]+(?:\\/[a-z0-9_-]+)*$/i.test(url) || /^\\/api\\/(?:admin|auth|control)\\//i.test(url)) return;
  let stream, timer, offline = false;
  onMounted(() => {
    stream = watchChanges(url, () => window.__previewToken);
    const refresh = () => { clearTimeout(timer); timer = setTimeout(reload, 180); };
    stream.addEventListener('change', refresh);
    stream.onerror = () => { offline = true; };
    stream.onopen = () => { if (offline) refresh(); offline = false; };
  });
  onBeforeUnmount(() => { clearTimeout(timer); stream?.close(); });
}

const screenSearch = ref('');
async function runButton(endpoint) {
  if (String(endpoint.method).toUpperCase() === 'DELETE' && !window.confirm('삭제할까요?')) return;
  try {
    await fetchEndpoint(endpoint, {});
    __previewToast('처리했습니다.');
  } catch (error) {
    __previewToast(error.message);
  }
}
function previewRows(rows) {
  const term = screenSearch.value.trim().toLocaleLowerCase();
  if (!Array.isArray(rows)) return [];
  return term ? rows.filter(row => JSON.stringify(row)?.toLocaleLowerCase().includes(term)) : rows;
}
// ============================ 공용 유틸 ============================

${V}
// envelope 벗김: { code, message, data } → data
function unwrapEnvelope(body) {
  if (body && typeof body === 'object' && 'code' in body && 'data' in body) return body.data;
  return body;
}

// resultKey 적용 — 우선순위: 명시된 resultKey > rows > data > items > 배열 자체
function resolveRows(data, resultKey) {
  if (data == null) return { rows: [], total: 0, page: 1, perPage: 20, totalPages: 1 };
  if (resultKey && typeof data === 'object') {
    const selected = resultKey.split('.').reduce((obj, key) => obj?.[key], data);
    if (Array.isArray(selected)) return pack(data, selected);
  }
  if (Array.isArray(data)) return pack(null, data);
  if (Array.isArray(data.rows)) return pack(data, data.rows);
  if (Array.isArray(data.data)) return pack(data, data.data);
  if (Array.isArray(data.items)) return pack(data, data.items);
  return pack(data, []);
}
function pack(meta, rows) {
  return {
    rows,
    total: (meta && meta.total) || rows.length,
    page: (meta && meta.page) || 1,
    perPage: (meta && meta.perPage) || rows.length || 20,
    totalPages: (meta && meta.totalPages) || 1,
  };
}

// 셀 포매터: object/array/date/boolean/null 안전하게
function formatCell(value) {
  if (value == null) return '—';
  if (typeof value === 'boolean') return value ? '✓' : '—';
  if (value instanceof Date) return value.toLocaleString('ko-KR');
  if (typeof value === 'object') {
    try { return JSON.stringify(value); } catch { return '[object]'; }
  }
  if (typeof value === 'string' && /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}/.test(value)) {
    // ISO timestamp
    return value.slice(0, 19).replace('T', ' ');
  }
  return String(value);
}

// fetch helper — same-origin cookie, envelope unwrap 포함.
//
// Phase 31 (patch-10): row-level 입력 파라미터 지원.
//  path 에 '{paramName}' 템플릿이 있으면 rowContext.params 에서 값을 꺼내 치환.
//  값이 없는 placeholder 가 하나라도 남아있으면 fetch 를 건너뛰고 INPUT_PENDING 신호를 던짐.
//  ':param' 형식 (기존) 은 하위 호환으로 계속 지원 (queryParams 에서만 꺼냄).
const INPUT_PENDING = Symbol('awaiting-input');
/* ★ v1.11.7 — 화면 이동으로 넘어온 파라미터. 전체 앱 미리보기에서 목록의 행을 누르면
   { id: 3 } 처럼 채워지고 version 이 오른다. 위젯은 이것을 지켜보다 다시 읽는다.
   (예전에는 넘어온 값을 보관만 하고 아무 위젯도 쓰지 않아 상세 화면이 비어 있었다) */
const __previewNav = reactive({ params: {}, version: 0 });
window.__previewNav = __previewNav;
function resolveParam(name, rowContext, queryParams) {
  const fromNav = __previewNav.params ? __previewNav.params[name] : null;
  if (fromNav != null && fromNav !== '') return fromNav;
  const fromRow = rowContext && rowContext.params ? rowContext.params[name] : null;
  if (fromRow != null && fromRow !== '') return fromRow;
  const fromQuery = queryParams ? queryParams[name] : null;
  if (fromQuery != null && fromQuery !== '') return fromQuery;
  return null;
}
async function fetchEndpoint(endpoint, queryParams, rowContext, { paged = false } = {}) {
  const method = (endpoint.method || 'GET').toUpperCase();
  let url = endpoint.path;
  if (!url?.startsWith('/') || url.includes('//') || url.includes('\\\\') || /[\\s#]/.test(url)) {
    throw new Error('API 경로를 확인하세요.');
  }
  const init = {
    method,
    credentials: 'same-origin',
    headers: { 'Accept': 'application/json' },
  };
  // 토큰이 있으면 붙인다 — 인증이 걸린 API 도 미리보기에서 열리게 (부모가 넣어 준다)
  if (window.__previewToken) init.headers['Authorization'] = 'Bearer ' + window.__previewToken;
  // {paramName} · :paramName — 화면에서 선택한 레코드의 경로 값을 우선한다.
  let missing = false;
  url = url.replace(/\\{([a-zA-Z_][a-zA-Z0-9_]*)\\}/g, (_, name) => {
    const v = resolveParam(name, rowContext, queryParams);
    if (v == null) { missing = true; return '{' + name + '}'; }
    return encodeURIComponent(String(v));
  });
  url = url.replace(/\\/:([a-zA-Z_][a-zA-Z0-9_]*)/g, (_, name) => {
    const v = resolveParam(name, rowContext, queryParams);
    if (v == null) { missing = true; return '/:' + name; }
    return '/' + encodeURIComponent(String(v));
  });
  if (missing) {
    const e = new Error('waiting for input parameters');
    e.code = INPUT_PENDING;
    throw e;
  }

  // GET 이면 path 에 안 쓰인 queryParams 를 URL 쿼리로
  if (method === 'GET' && queryParams) {
    const qp = new URLSearchParams();
    for (const [k, v] of Object.entries(queryParams)) {
      if (endpoint.path.includes(':' + k) || endpoint.path.includes('{' + k + '}')) continue;
      if (v != null && v !== '') qp.set(k, v);
    }
    const qs = qp.toString();
    if (qs) url += (url.includes('?') ? '&' : '?') + qs;
  } else if (queryParams) {
    init.headers['Content-Type'] = 'application/json';
    const payload = Object.fromEntries(Object.entries(queryParams).filter(([key]) =>
      !endpoint.path.split('/').some(part => part === ':' + key || part === '{' + key + '}')));
    init.body = JSON.stringify(payload);
  }
  const res = await fetch(url, { ...init, mode: 'same-origin', redirect: 'error' });
  const text = await res.text();
  let body;
  try { body = text ? JSON.parse(text) : null; }
  catch { body = text; }
  if (!res.ok) {
    const msg = (body && (body.message || body.error)) || 'HTTP ' + res.status;
    throw new Error(msg);
  }
  const data = unwrapEnvelope(body);
  return paged ? pageRows(data, body?.header) : data;
}

// row-level 공유 state 를 widget 들이 쓰도록 provide/inject 로 연결.
// rowContext = { params: reactive({}), setParams(obj), refreshTokens: reactive({<widgetId>: 0}), bumpRefresh(widgetId) }
const ROW_CONTEXT_KEY = Symbol('rowContext');
function createRowContext() {
  const params = reactive({});
  const refreshTokens = reactive({});
  const details = reactive(new Map());
  watch(() => __previewNav.version, () => {
    details.clear();
    for (const key of Object.keys(params)) delete params[key];
  }, { flush: 'sync' });
  return {
    details,
    params,
    setParams(obj) {
      Object.assign(params, obj || {});
    },
    refreshTokens,
    bumpRefresh(widgetId) {
      // null 이면 전체, 아니면 지정 widget 만
      if (widgetId == null) {
        for (const k of Object.keys(refreshTokens)) refreshTokens[k] = (refreshTokens[k] || 0) + 1;
      } else {
        refreshTokens[widgetId] = (refreshTokens[widgetId] || 0) + 1;
      }
    },
  };
}
function useRowContext() {
  return (typeof inject === 'function' ? inject(ROW_CONTEXT_KEY, null) : null);
}

// ============================ StatWidget ============================
const StatWidget = {
  props: ['label', 'value', 'format', 'color', 'endpoint', 'resultKey', 'widgetId'],
  setup(props) {
    const fetchedValue = ref(null);
    const loading = ref(false);
    const error = ref('');
    const awaitingInput = ref(false);
    const rowCtx = useRowContext();

    async function load() {
      if (!props.endpoint || !props.endpoint.path) return;
      loading.value = true;
      error.value = '';
      awaitingInput.value = false;
      try {
        const data = await fetchEndpoint(props.endpoint, {}, rowCtx);
        let v = data;
        if (props.resultKey && data && typeof data === 'object') {
          v = data[props.resultKey];
        }
        if (Array.isArray(v)) {
          fetchedValue.value = v.length;
        } else if (v && typeof v === 'object') {
          const keys = Object.keys(v);
          const preferred = keys.find((k) => /count|total|sum|avg|length/i.test(k) && typeof v[k] === 'number');
          const anyNum = keys.find((k) => typeof v[k] === 'number');
          const key = preferred || anyNum;
          fetchedValue.value = key ? v[key] : null;
        } else {
          fetchedValue.value = v;
        }
      } catch (e) {
        if (e.code === INPUT_PENDING) { awaitingInput.value = true; fetchedValue.value = null; }
        else error.value = e.message || String(e);
      } finally {
        loading.value = false;
      }
    }

    const effectiveValue = computed(() => props.endpoint ? fetchedValue.value : props.value);

    const displayValue = computed(() => {
      const v = effectiveValue.value;
      if (loading.value) return '…';
      if (error.value) return '!';
      if (v == null) return '—';
      // object 면 summary
      if (typeof v === 'object') {
        try { return Object.keys(v).length + ' fields'; } catch { return '[object]'; }
      }
      switch (props.format) {
        case 'currency': return '₩' + Number(v).toLocaleString('ko-KR');
        case 'percent':  return (Number(v) * 100).toFixed(1) + '%';
        case 'number':   return Number(v).toLocaleString('ko-KR');
        case 'raw':
        default:         return String(v);
      }
    });

    onMounted(load);
    watch(() => __previewNav.version, load);   // ★ v1.11.7 화면 이동 파라미터가 바뀌면 다시 읽는다
    if (rowCtx) {
      watch(() => JSON.stringify(rowCtx.params), load);
      watch(() => rowCtx.refreshTokens[props.widgetId], (v) => { if (v) load(); });
    }

    return { displayValue, error, awaitingInput };
  },
  template: \`<div class="card stat-widget" :class="'stat-' + (color || 'primary')">
    <div class="card-body">
      <div class="stat-label">{{ label }}</div>
      <div class="stat-value">{{ awaitingInput ? '…' : displayValue }}</div>
      <div v-if="error" class="stat-error" :title="error">{{ error }}</div>
    </div>
  </div>\`,
};

// ============================ ListWidget ============================
const ListWidget = {
  // ★ v1.9.1 — rowClickable: 화면 디자이너의 '눌렀을 때 → 화면 이동' 설정이 켜지면 true
  props: ['title', 'endpoint', 'resultKey', 'columns', 'maxRows', 'paginated', 'rows', 'loading', 'error', 'widgetId', 'rowClickable'],
  emits: ['row-click'],
  setup(props) {
    const rowsRef = ref(Array.isArray(props.rows) ? props.rows : []);
    const total = ref(rowsRef.value.length);
    const page = ref(1);
    const perPage = ref(Number(props.maxRows) || 20);
    const totalPages = ref(1);
    const loadingRef = ref(!!props.loading);
    const errorRef = ref(props.error || '');
    const awaitingInput = ref(false);
    const rowCtx = useRowContext();

    async function load(p) {
      if (!props.endpoint || !props.endpoint.path) return;
      loadingRef.value = true;
      errorRef.value = '';
      awaitingInput.value = false;
      try {
        const qp = {};
        if (props.paginated) {
          qp.page = p || page.value;
          qp.perPage = perPage.value;
        }
        const data = await fetchEndpoint(props.endpoint, qp, rowCtx, { paged: props.paginated });
        const packed = resolveRows(data, props.resultKey);
        rowsRef.value = packed.rows;
        total.value = packed.total;
        page.value = packed.page;
        perPage.value = packed.perPage;
        totalPages.value = packed.totalPages;
      } catch (e) {
        if (e.code === INPUT_PENDING) {
          awaitingInput.value = true;
          rowsRef.value = [];
        } else {
          errorRef.value = e.message || String(e);
          rowsRef.value = [];
        }
      } finally {
        loadingRef.value = false;
      }
    }

    const effectiveColumns = computed(() => {
      if (props.columns && props.columns.length) return props.columns;
      const first = rowsRef.value[0];
      if (!first || typeof first !== 'object') return [];
      return Object.keys(first).slice(0, 8).map((k) => ({ name: k, label: k }));
    });

    const displayRows = computed(() => {
      const rows = previewRows(rowsRef.value);
      return props.paginated ? rows : rows.slice(0, Number(props.maxRows) || 20);
    });

    const hasPrev = computed(() => page.value > 1);
    const hasNext = computed(() => page.value < totalPages.value);

    // endpoint 있으면 load, 없으면 props.rows 를 그대로
    if (props.endpoint && props.endpoint.path) {
      onMounted(() => load(1));
    subscribeList(props.endpoint, () => load(page.value));
      if (rowCtx) {
        watch(() => JSON.stringify(rowCtx.params), () => load(1));
        watch(() => rowCtx.refreshTokens[props.widgetId], (v) => { if (v) load(1); });
        watch(() => __previewNav.version, () => load(1));   // ★ v1.11.7
      }
    }

    return {
      rows: rowsRef, total, page, perPage, totalPages,
      loading: loadingRef, error: errorRef, awaitingInput,
      effectiveColumns, displayRows, hasPrev, hasNext,
      formatCell,
      reload: () => load(page.value),
      goPage: (p) => load(p),
    };
  },
  template: \`<div class="card list-widget">
    <div class="card-header d-flex align-items-center">
      <h3 class="card-title mb-0">{{ title }}</h3>
      <span v-if="total > 0" class="badge badge-light-primary ms-2">{{ total }}</span>
      <button class="btn-refresh" @click="reload()" title="Refresh">⟳</button>
    </div>
    <div class="card-body">
      <div v-if="awaitingInput" class="text-muted py-4 text-center">
        <i class="bi bi-cursor"></i> Fill in the form above.
      </div>
      <div v-if="error" class="alert alert-danger">{{ error }}</div>
      <div class="table-responsive">
        <table class="table table-row-dashed align-middle mb-0">
          <thead>
            <tr class="text-start text-muted fw-bold text-uppercase fs-7">
              <th v-for="c in effectiveColumns" :key="c.name">{{ c.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td :colspan="effectiveColumns.length || 1" class="text-center text-muted py-4">불러오는 중…</td>
            </tr>
            <tr v-else-if="!displayRows.length && !awaitingInput">
              <td :colspan="effectiveColumns.length || 1" class="text-center text-muted py-4">표시할 항목이 없습니다.</td>
            </tr>
            <tr v-else v-for="(row, i) in displayRows" :key="row.id != null ? row.id : i"
                :class="{ 'rt-clickable': rowClickable }"
                :tabindex="rowClickable ? 0 : undefined"
                :role="rowClickable ? 'button' : undefined"
                @click="rowClickable && $emit('row-click', row)"
                @keyup.enter="rowClickable && $emit('row-click', row)">
              <td v-for="c in effectiveColumns" :key="c.name">{{ formatCell(row[c.name]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="paginated && totalPages > 1" class="pager">
        <button :disabled="!hasPrev" @click="goPage(page - 1)">◀ Prev</button>
        <span class="pager-info">{{ page }} / {{ totalPages }}</span>
        <button :disabled="!hasNext" @click="goPage(page + 1)">Next ▶</button>
      </div>
    </div>
  </div>\`,
};

// ============================ DetailWidget ============================
const DetailWidget = {
  props: ['title', 'endpoint', 'resultKey', 'fields', 'widgetId'],
  setup(props) {
    const record = ref(null);
    const loading = ref(false);
    const error = ref('');
    const awaitingInput = ref(false);
    const rowCtx = useRowContext();

    async function load() {
      if (!props.endpoint || !props.endpoint.path) return;
      loading.value = true;
      error.value = '';
      awaitingInput.value = false;
      try {
        const version = __previewNav.version;
        const data = await fetchEndpoint(props.endpoint, {}, rowCtx);
        if (version !== __previewNav.version) return;
        let r = data;
        if (props.resultKey && data && typeof data === 'object') {
          r = data[props.resultKey];
        }
        if (Array.isArray(r)) r = r[0];
        record.value = r;
        if (rowCtx && String(props.endpoint.method || 'GET').toUpperCase() === 'GET') {
          rowCtx.details.set(props.endpoint.path, r);
        }
      } catch (e) {
        if (e.code === INPUT_PENDING) {
          awaitingInput.value = true;
          record.value = null;
        } else {
          error.value = e.message || String(e);
        }
      } finally {
        loading.value = false;
      }
    }

    const effectiveFields = computed(() => {
      if (props.fields && props.fields.length) return props.fields;
      const r = record.value;
      if (!r || typeof r !== 'object') return [];
      return Object.keys(r).slice(0, 20).map((k) => ({ name: k, label: k }));
    });

    onMounted(load);
    watch(() => __previewNav.version, load);   // ★ v1.11.7 화면 이동 파라미터(행 클릭 → 상세)가 바뀌면 다시 읽는다
    // rowContext 의 params 나 이 widget 의 refresh 토큰이 바뀌면 재로드
    if (rowCtx) {
      watch(() => JSON.stringify(rowCtx.params), load);
      watch(() => rowCtx.refreshTokens[props.widgetId], (v) => { if (v) load(); });
    }

    return { record, loading, error, awaitingInput, effectiveFields, formatCell };
  },
  template: \`<div class="card detail-widget">
    <div class="card-header"><h3 class="card-title mb-0">{{ title }}</h3></div>
    <div class="card-body">
      <div v-if="loading" class="text-muted py-4 text-center">불러오는 중…</div>
      <div v-else-if="awaitingInput" class="text-muted py-4 text-center">
        <i class="bi bi-cursor"></i> Fill in the form above.
      </div>
      <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
      <div v-else-if="!record" class="text-muted py-4 text-center">데이터 없음.</div>
      <dl v-else class="detail-list">
        <template v-for="f in effectiveFields" :key="f.name">
          <dt>{{ f.label }}</dt>
          <dd>{{ formatCell(record[f.name]) }}</dd>
        </template>
      </dl>
    </div>
  </div>\`,
};

// ============================ TextWidget ============================
const TextWidget = {
  props: ['label', 'value', 'format', 'endpoint', 'resultKey'],
  setup(props) {
    const fetchedValue = ref(null);
    const loading = ref(false);
    const error = ref('');

    async function load() {
      if (!props.endpoint || !props.endpoint.path) return;
      loading.value = true;
      error.value = '';
      try {
        const data = await fetchEndpoint(props.endpoint, {});
        let v = data;
        if (props.resultKey && data && typeof data === 'object') v = data[props.resultKey];
        fetchedValue.value = v;
      } catch (e) {
        error.value = e.message || String(e);
      } finally {
        loading.value = false;
      }
    }

    const effectiveValue = computed(() => props.endpoint ? fetchedValue.value : props.value);

    const displayValue = computed(() => {
      if (loading.value) return '…';
      if (error.value) return '⚠ ' + error.value;
      const v = effectiveValue.value;
      if (v == null) return '—';
      if (typeof v === 'object') return JSON.stringify(v);
      return String(v);
    });

    onMounted(load);
    watch(() => __previewNav.version, load);   // ★ v1.11.7
    return { displayValue };
  },
  template: \`<div class="card text-widget">
    <div class="card-body">
      <div v-if="label" class="text-label">{{ label }}</div>
      <div class="text-value">{{ displayValue }}</div>
    </div>
  </div>\`,
};

// ============================ MarkdownWidget ============================
const MarkdownWidget = {
  props: ['body'],
  template: \`<div class="card markdown-widget">
    <div class="card-body"><pre class="md-body">{{ body }}</pre></div>
  </div>\`,
};

// ============================ ListPagedWidget ============================
// Phase 9: full pagination 형태 (맨앞 / 이전 / 1~10 / 다음 / 맨뒤)
const ListPagedWidget = {
  props: ['title', 'endpoint', 'resultKey', 'perPage', 'columns', 'rowClickable', 'widgetId'],
  emits: ['row-click'],
  setup(props) {
    const context = useRowContext();
    const rows = ref([]);
    const total = ref(0);
    const page = ref(1);
    const effectivePerPage = ref(Number(props.perPage) || 10);
    const totalPages = ref(1);
    const loading = ref(false);
    const error = ref('');

    async function load(p) {
      if (!props.endpoint || !props.endpoint.path) return;
      loading.value = true;
      error.value = '';
      try {
        const qp = {
          page: p || page.value,
          perPage: effectivePerPage.value,
        };
        const data = await fetchEndpoint(props.endpoint, qp, context, { paged: true });
        const packed = resolveRows(data, props.resultKey);
        rows.value = packed.rows;
        total.value = packed.total;
        page.value = packed.page;
        effectivePerPage.value = packed.perPage;
        totalPages.value = packed.totalPages;
      } catch (e) {
        error.value = e.message || String(e);
        rows.value = [];
      } finally {
        loading.value = false;
      }
    }

    const effectiveColumns = computed(() => {
      if (props.columns && props.columns.length) return props.columns;
      const first = rows.value[0];
      if (!first || typeof first !== 'object') return [];
      return Object.keys(first).slice(0, 8).map((k) => ({ name: k, label: k }));
    });

    // Phase 10: 1페이지여도 [1] 반환 (UI 에서 항상 페이저 표시)
    const pageWindow = computed(() => {
      const tp = Math.max(1, totalPages.value);
      const windowSize = 10;
      const curr = page.value;
      let start = Math.max(1, curr - Math.floor(windowSize / 2));
      let end = start + windowSize - 1;
      if (end > tp) {
        end = tp;
        start = Math.max(1, end - windowSize + 1);
      }
      const arr = [];
      for (let i = start; i <= end; i++) arr.push(i);
      return arr;
    });

    const hasPrev = computed(() => page.value > 1);
    const hasNext = computed(() => page.value < totalPages.value);

    onMounted(() => load(1));
    subscribeList(props.endpoint, () => load(page.value));
    watch(() => __previewNav.version, () => load(1));
    if (context) {
      watch(() => JSON.stringify(context.params), () => load(1));
      watch(() => context.refreshTokens[props.widgetId], v => { if (v) load(page.value); });
    }

    return {
      rows: computed(() => previewRows(rows.value)), total, page, effectivePerPage, totalPages, loading, error,
      effectiveColumns, hasPrev, hasNext, pageWindow,
      formatCell,
      reload: () => load(page.value),
      goPage: (p) => {
        if (p < 1 || p > totalPages.value || p === page.value) return;
        load(p);
      },
      goFirst: () => load(1),
      goLast: () => load(totalPages.value),
      goPrev: () => { if (page.value > 1) load(page.value - 1); },
      goNext: () => { if (page.value < totalPages.value) load(page.value + 1); },
    };
  },
  template: \`<div class="card list-widget list-paged-widget">
    <div class="card-header d-flex align-items-center">
      <h3 class="card-title mb-0">{{ title }}</h3>
      <span v-if="total > 0" class="badge badge-light-primary ms-2">{{ total }}</span>
      <span v-if="totalPages > 1" class="badge badge-light-primary ms-1">
        {{ page }} / {{ totalPages }}
      </span>
      <button class="btn-refresh" @click="reload()" title="Refresh">⟳</button>
    </div>
    <div class="card-body">
      <div v-if="error" class="alert alert-danger">{{ error }}</div>
      <div class="table-responsive">
        <table class="table table-row-dashed align-middle mb-0">
          <thead>
            <tr class="text-start text-muted fw-bold text-uppercase fs-7">
              <th v-for="c in effectiveColumns" :key="c.name">{{ c.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td :colspan="effectiveColumns.length || 1" class="text-center text-muted py-4">불러오는 중…</td>
            </tr>
            <tr v-else-if="!rows.length">
              <td :colspan="effectiveColumns.length || 1" class="text-center text-muted py-4">표시할 항목이 없습니다.</td>
            </tr>
            <tr v-else v-for="(row, i) in rows" :key="row.id != null ? row.id : i"
                :class="{ 'rt-clickable': rowClickable }" :tabindex="rowClickable ? 0 : undefined"
                :role="rowClickable ? 'button' : undefined"
                @click="rowClickable && $emit('row-click', row)"
                @keyup.enter="rowClickable && $emit('row-click', row)">
              <td v-for="c in effectiveColumns" :key="c.name">{{ formatCell(row[c.name]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Phase 10: 1페이지여도 항상 표시 -->
      <nav class="pager pager-full">
        <button :disabled="!hasPrev" @click="goFirst()" title="맨앞">«</button>
        <button :disabled="!hasPrev" @click="goPrev()" title="이전">‹</button>
        <button v-for="p in pageWindow" :key="p"
                :class="{ active: p === page }"
                @click="goPage(p)">{{ p }}</button>
        <button :disabled="!hasNext" @click="goNext()" title="다음">›</button>
        <button :disabled="!hasNext" @click="goLast()" title="맨뒤">»</button>
      </nav>
    </div>
  </div>\`,
};

// ============================ RowContext ============================
// Phase 31 (patch-10): 각 row 를 감싸는 provider component.
//  rowContext (params + refreshTokens) 를 같은 row 내 자식 widget 들에게 inject.
const RowContext = {
  props: ['rowClass', 'rowStyle'],
  setup(props, { slots }) {
    const ctx = createRowContext();
    provide(ROW_CONTEXT_KEY, ctx);
    return () => h('div', {
      class: props.rowClass || 'row',
      style: props.rowStyle || '',
    }, slots.default ? slots.default() : []);
  },
};

// ============================ QueryFormWidget ============================
// Phase 31 (patch-10): 입력값을 rowContext.params 에 넣고 "조회" 버튼으로
//   같은 row 의 target widget 을 트리거. endpoint path 의 {paramName} 템플릿이
//   이 값들로 치환됨.
//
//   config.fields: [{ name, label, type, required, default, placeholder }]
//   config.submitLabel: 버튼 텍스트 (default: '조회')
//   config.targetWidgetId: 조회 성공 후 bumpRefresh 할 widget. null 이면 전체.
const QueryFormWidget = {
  props: ['title', 'fields', 'submitLabel', 'targetWidgetId', 'endpointHint'],
  setup(props) {
    const rowCtx = useRowContext();
    // 각 필드의 현재 입력값 ref
    const values = reactive({});
    // 기본값 초기 세팅
    for (const f of (props.fields || [])) {
      values[f.name] = f.default != null ? f.default : '';
    }
    const localError = ref('');

    function onSubmit() {
      localError.value = '';
      // 필수 필드 검사
      for (const f of (props.fields || [])) {
        if (f.required && (values[f.name] == null || values[f.name] === '')) {
          localError.value = f.label + ' 값을 입력하세요.';
          return;
        }
      }
      if (!rowCtx) return;
      // type 변환
      const out = {};
      for (const f of (props.fields || [])) {
        let v = values[f.name];
        if (v === '' || v == null) continue;
        if (f.type === 'number') v = Number(v);
        if (f.type === 'boolean') v = v === true || v === 'true';
        out[f.name] = v;
      }
      rowCtx.setParams(out);
      rowCtx.bumpRefresh(props.targetWidgetId || null);
    }
    /* ★ v1.11.7 — 화면 이동으로 값이 넘어오면(목록 행 클릭 → 상세 id) 입력칸을 채우고 바로 조회한다.
       예전에는 "받은 값: id=13" 만 보이고 사용자가 다시 쳐야 했다. */
    function applyNav() {
      const np = __previewNav.params || {};
      let hit = false;
      for (const f of (props.fields || [])) {
        if (np[f.name] != null && np[f.name] !== '') { values[f.name] = np[f.name]; hit = true; }
      }
      if (hit) onSubmit();
    }
    onMounted(applyNav);
    watch(() => __previewNav.version, applyNav);

    return { values, onSubmit, localError };
  },
  template: \`<div class="card query-form-widget">
    <div class="card-header" v-if="title">
      <h3 class="card-title mb-0">{{ title }}</h3>
      <code v-if="endpointHint" class="qf-endpoint-hint">{{ endpointHint }}</code>
    </div>
    <div class="card-body">
      <div class="query-form-fields">
        <div v-for="f in (fields || [])" :key="f.name" class="qf-field">
          <label class="qf-label">
            <code class="qf-field-name">{{ f.label }}</code>
            <span v-if="f.required" style="color:#dc2626">*</span>
          </label>
          <input v-if="f.type === 'number'" type="number"
                 v-model.number="values[f.name]" :placeholder="f.placeholder || ''"
                 class="form-control form-control-sm"
                 @keyup.enter="onSubmit" />
          <select v-else-if="f.type === 'boolean'" v-model="values[f.name]" class="form-select form-select-sm">
            <option :value="true">true</option>
            <option :value="false">false</option>
          </select>
          <input v-else type="text"
                 v-model="values[f.name]" :placeholder="f.placeholder || ''"
                 class="form-control form-control-sm"
                 @keyup.enter="onSubmit" />
        </div>
        <button class="btn btn-primary btn-sm qf-submit" @click="onSubmit">
          {{ submitLabel || '조회' }}
        </button>
      </div>
      <div v-if="localError" class="alert alert-warning py-1 px-2 mt-2 mb-0" style="font-size:12px">
        {{ localError }}
      </div>
    </div>
  </div>\`,
};

// ============================ FormDialogWidget ============================
// Phase 31 (patch-10): 버튼 + 모달 다이얼로그 + 폼. 주로 create/update/delete 용.
//
//   config.buttonLabel:    버튼 텍스트 (default: '실행')
//   config.buttonVariant:  'primary' | 'success' | 'danger' | ...
//   config.dialogTitle:    모달 제목
//   config.fields:         [{ name, label, type, required, default }]
//   config.confirmBeforeSubmit: true 면 제출 전 confirm()
//   config.refreshTargetWidgetId: 성공 후 bumpRefresh 할 widget (목록 등)
//   endpoint:              실제 호출 대상 (method POST/PUT/DELETE + path)
const FormDialogWidget = {
  props: [
    'title', 'endpoint', 'buttonLabel', 'buttonVariant',
    'dialogTitle', 'fields', 'confirmBeforeSubmit', 'refreshTargetWidgetId', 'inline',
  ],
  setup(props) {
    const rowCtx = useRowContext();
    const open = ref(false);
    const values = reactive({});
    const submitting = ref(false);
    const error = ref('');
    const success = ref('');

    const initial = computed(() => /^(PUT|PATCH)$/i.test(props.endpoint?.method)
      ? rowCtx?.details.get(props.endpoint.path) : null);
    function reset() {
      for (const f of (props.fields || [])) {
        values[f.name] = (f.default === '' ? null : f.default) ?? initial.value?.[f.name] ?? '';
      }
      error.value = '';
      success.value = '';
    }

    if (props.inline) reset();
    watch(initial, (record, previous) => {
      if (!record || (!props.inline && !open.value)) return;
      for (const field of props.fields || []) {
        const key = field.name;
        if ((field.default == null || field.default === '') && values[key] === (previous?.[key] ?? '')) {
          values[key] = record[key] ?? '';
        }
      }
    });
    // A delayed close from the previous save must never dismiss a newly opened form.
    let closeTimer;
    function openDialog() {
      clearTimeout(closeTimer);
      reset();
      open.value = true;
    }
    function closeDialog() {
      if (submitting.value) return;
      clearTimeout(closeTimer);
      open.value = false;
    }

    async function submit() {
      if (submitting.value || success.value) return;
      error.value = '';
      for (const f of (props.fields || [])) {
        if (f.required && (values[f.name] == null || values[f.name] === '')) {
          error.value = f.label + ' 값을 입력하세요.';
          return;
        }
      }
      if (props.confirmBeforeSubmit && !confirm('계속 진행할까요?')) return;
      if (!props.endpoint || !props.endpoint.path) {
        error.value = 'endpoint 가 설정되지 않았습니다.';
        return;
      }
      submitting.value = true;
      try {
        const body = {};
        for (const f of (props.fields || [])) {
          let v = values[f.name];
          if (v === '' || v == null) continue;
          if (f.type === 'number') v = Number(v);
          if (f.type === 'boolean') v = v === true || v === 'true';
          body[f.name] = v;
        }
        await fetchEndpoint(props.endpoint, body, rowCtx);
        success.value = '완료되었습니다.';
        // 성공 후 target widget refresh (보통 목록)
        if (rowCtx) rowCtx.bumpRefresh(props.refreshTargetWidgetId || null);
        // 짧은 딜레이 후 닫기
        closeTimer = setTimeout(() => { if (props.inline) reset(); else open.value = false; }, 600);
      } catch (e) {
        error.value = e.message || String(e);
      } finally {
        submitting.value = false;
      }
    }

    return { open, values, submitting, error, success, openDialog, closeDialog, submit };
  },
  template: \`<div class="form-dialog-widget">
    <button v-if="!inline" :class="['btn', 'btn-' + (buttonVariant || 'primary')]" @click="openDialog">
      {{ buttonLabel || '실행' }}
    </button>
    <div v-if="inline || open" class="fd-backdrop" :class="{ 'fd-inline': inline }" @mousedown.self.prevent>
      <div :class="inline ? 'card-body' : 'fd-modal'">
        <div class="fd-header">
          <h5 class="mb-0">{{ dialogTitle || buttonLabel || '' }}</h5>
          <button v-if="!inline" class="fd-close" @click="closeDialog" :disabled="submitting">&times;</button>
        </div>
        <div class="fd-body">
          <div v-for="f in (fields || [])" :key="f.name" class="fd-field">
            <label class="fd-label">{{ f.label }} <span v-if="f.required" style="color:#dc2626">*</span></label>
            <input v-if="f.type === 'number'" type="number"
                   v-model.number="values[f.name]" :placeholder="f.placeholder || ''"
                   class="form-control form-control-sm" />
            <select v-else-if="f.type === 'boolean'" v-model="values[f.name]" class="form-select form-select-sm">
              <option :value="true">true</option>
              <option :value="false">false</option>
            </select>
            <textarea v-else-if="f.type === 'text'" v-model="values[f.name]" rows="3"
                      class="form-control form-control-sm" :placeholder="f.placeholder || ''"></textarea>
            <input v-else type="text"
                   v-model="values[f.name]" :placeholder="f.placeholder || ''"
                   class="form-control form-control-sm" />
          </div>
          <div v-if="error" class="alert alert-danger py-1 px-2 mt-2 mb-0" style="font-size:12px">{{ error }}</div>
          <div v-if="success" class="alert alert-success py-1 px-2 mt-2 mb-0" style="font-size:12px">{{ success }}</div>
        </div>
        <div class="fd-footer">
          <button v-if="!inline" class="btn btn-sm btn-outline-secondary" @click="closeDialog" :disabled="submitting">취소</button>
          <button :class="['btn', 'btn-sm', 'btn-' + (buttonVariant || 'primary')]"
                  @click="submit" :disabled="submitting || !!success">
            <span v-if="submitting">…</span>
            <span v-else>{{ buttonLabel || '실행' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>\`,
};

// ============================ WIDGETS ============================
${le}
const WIDGETS = { StatWidget, ListWidget, ListPagedWidget, DetailWidget, TextWidget, MarkdownWidget, QueryFormWidget, FormDialogWidget, RowContext, VisualWidget };
`,De=`
/* ---- 공용 그리드 ---- */
.composite-view .row {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.composite-view [class^="col-md-"] {
  flex-shrink: 0;
  padding: 0 6px;
  min-width: 0;
  display: flex;
}
.composite-view [class^="col-md-"] > * { flex: 1; min-width: 0; }
.composite-view .col-md-1  { flex: 0 0 8.333%;  max-width: 8.333%; }
.composite-view .col-md-2  { flex: 0 0 16.667%; max-width: 16.667%; }
.composite-view .col-md-3  { flex: 0 0 25%;     max-width: 25%; }
.composite-view .col-md-4  { flex: 0 0 33.333%; max-width: 33.333%; }
.composite-view .col-md-5  { flex: 0 0 41.667%; max-width: 41.667%; }
.composite-view .col-md-6  { flex: 0 0 50%;     max-width: 50%; }
.composite-view .col-md-7  { flex: 0 0 58.333%; max-width: 58.333%; }
.composite-view .col-md-8  { flex: 0 0 66.667%; max-width: 66.667%; }
.composite-view .col-md-9  { flex: 0 0 75%;     max-width: 75%; }
.composite-view .col-md-10 { flex: 0 0 83.333%; max-width: 83.333%; }
.composite-view .col-md-11 { flex: 0 0 91.667%; max-width: 91.667%; }
.composite-view .col-md-12 { flex: 0 0 100%;    max-width: 100%; }
@media (max-width: 768px) {
  .composite-view .row > [class^="col-"] { flex: 0 0 100%; max-width: 100%; }
}

/* ---- card ---- */
.card {
  background: #fff; border: 1px solid #e4e6ef; border-radius: 8px;
  overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04); margin-bottom: 16px;
}
.card-header {
  padding: 12px 16px;
  border-bottom: 1px solid #e4e6ef;
  display: flex;
  align-items: center;
}
.card-body { padding: 14px 16px; }
.card-title {
  font-size: 13.5px;
  font-weight: 600;
  margin: 0;
  color: #1f2937;
  flex: 1;
}

/* ---- table ---- */
.table { width: 100%; border-collapse: collapse; }
.table th, .table td { padding: 6px 8px; text-align: left; font-size: 12px; }
.table-row-dashed tr { border-bottom: 1px dashed #e4e6ef; }
.table-row-dashed tr:last-child { border-bottom: none; }
.table th {
  background: #f8fafc;
  font-weight: 600;
  color: #64748b;
  font-size: 10.5px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.fw-bold { font-weight: 600; }
.text-muted { color: #6b7280; }
.text-uppercase { text-transform: uppercase; }
.text-start { text-align: left; }
.text-center { text-align: center; }
.fs-7 { font-size: 11px; }
.py-4 { padding-top: 1rem; padding-bottom: 1rem; }
.mb-0 { margin-bottom: 0; }
.ms-2 { margin-left: 0.5rem; }

.alert {
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 12px;
}
.alert-danger {
  background: rgba(220, 38, 38, 0.08);
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.4;
}
.badge-light-primary {
  background: #dbeafe;
  color: #1d4ed8;
}

/* ---- stat ---- */
.stat-widget .card-body { padding: 16px 20px; }
.stat-widget .stat-label {
  font-size: 11px; color: #64748b;
  text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 4px;
}
.stat-widget .stat-value { font-size: 26px; font-weight: 700; color: #0f172a; }
.stat-primary .stat-value { color: #1d4ed8; }
.stat-success .stat-value { color: #059669; }
.stat-warning .stat-value { color: #b45309; }
.stat-danger .stat-value { color: #b91c1c; }

/* ---- detail ---- */
.detail-list {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 6px 12px;
  margin: 0;
  font-size: 12px;
}
.detail-list dt { color: #64748b; font-weight: 500; }
.detail-list dd { margin: 0; color: #0f172a; word-break: break-all; }

/* ---- text widget ---- */
.text-widget .card-body { padding: 12px 16px; }
.text-widget .text-label {
  font-size: 11px; color: #64748b;
  text-transform: uppercase; letter-spacing: 0.03em; margin-bottom: 2px;
}
.text-widget .text-value { font-size: 15px; color: #0f172a; font-weight: 500; }

/* ---- markdown ---- */
.markdown-widget .md-body {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  font-size: 13px;
  color: #1f2937;
  line-height: 1.6;
}

/* ---- refresh button ---- */
.btn-refresh {
  background: none;
  border: 1px solid #e4e6ef;
  border-radius: 4px;
  width: 24px;
  height: 24px;
  padding: 0;
  cursor: pointer;
  color: #64748b;
  font-size: 12px;
}
.btn-refresh:hover { background: #f8fafc; color: #0f172a; }

/* ---- pager ---- */
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 10px 0 4px;
  margin-top: 8px;
  border-top: 1px solid #f1f5f9;
}
.pager button {
  background: #fff;
  border: 1px solid #e4e6ef;
  border-radius: 4px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
  color: #1f2937;
}
.pager button:hover:not(:disabled) { background: #f8fafc; }
.pager button:disabled { opacity: 0.4; cursor: not-allowed; }
.pager-info { font-size: 12px; color: #64748b; }

/* Phase 9: full pagination */
.pager-full { gap: 4px; flex-wrap: wrap; }
.pager-full button {
  min-width: 28px;
  padding: 3px 8px;
}
.pager-full button.active {
  background: #0d6efd;
  color: #fff;
  border-color: #0d6efd;
  font-weight: 600;
}

/* ---- QueryFormWidget ---- */
.query-form-widget .card-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.qf-endpoint-hint {
  font-size: 11px;
  padding: 2px 6px;
  background: #f1f5f9;
  color: #475569;
  border-radius: 3px;
  font-family: ui-monospace, Menlo, Consolas, monospace;
  margin-left: auto;
}
.query-form-widget .card-body { padding: 12px 16px; }
.query-form-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-end;
}
.qf-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1 1 140px;
  min-width: 100px;
}
.qf-label {
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 3px;
}
.qf-field-name {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 11px;
  background: #eff6ff;
  color: #1e40af;
  padding: 1px 5px;
  border-radius: 3px;
}
.qf-submit {
  flex-shrink: 0;
  align-self: flex-end;
  min-width: 72px;
}

/* ---- FormDialogWidget ---- */
.form-dialog-widget { display: inline-block; }
.fd-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.fd-backdrop.fd-inline { position:static; display:block; width:auto; height:auto; padding:0; background:transparent; z-index:auto; }
.fd-modal {
  background: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  overflow: hidden;
}
.fd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid #e5e7eb;
}
.fd-close {
  background: transparent;
  border: none;
  font-size: 24px;
  color: #64748b;
  cursor: pointer;
  line-height: 1;
}
.fd-body {
  padding: 14px 18px;
  overflow-y: auto;
}
.fd-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.fd-label {
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  margin: 0;
}
.fd-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid #e5e7eb;
}
`;export{ve as $,Ne as A,Ae as B,W as C,$ as D,ne as E,$e as F,se as G,k as H,We as I,Me as J,h as K,O as L,S as M,oe as N,ue as O,me as P,De as Q,ye as R,be as S,qe as T,ie as U,Ie as V,B as W,Re as X,R as Y,N as Z,he as _,f as a,X as a0,Q as a1,xe as a2,U as a3,Ue as a4,Ke as a5,ke as a6,we as b,G as c,Z as d,H as e,_ as f,ge as g,fe as h,J as i,Ce as j,Pe as k,L as l,m,g as n,Oe as o,te as p,Le as q,ee as r,ae as s,Te as t,ce as u,Se as v,_e as w,de as x,I as y,Ee as z};
