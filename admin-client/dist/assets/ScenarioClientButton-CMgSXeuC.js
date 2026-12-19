var ne=Object.freeze,me=Object.defineProperty;var ae=(t,a)=>ne(me(t,"raw",{value:ne(a||t.slice())}));import{k as q,n as fe,p as ve,E as he,d as U,e as F,g as c,t as A,f as Y,H as ge,x as be,M as re,i as J,c as E,h as W,y as K,F as Q,r as ye,A as X,R as z,aw as oe,j as L,Z as ie,_ as we}from"./index-dK-kK9dh.js";import{_ as xe}from"./BaseModal-Uy_mk15B.js";import{t as ke,a as Se,g as Ae,b as Te,c as Ce}from"./commonGen-SLRCN8PH.js";import{_ as Ee}from"./_plugin-vue_export-helper-DlAUqK2U.js";const v={msgClientCode:["클라이언트 코드","Client code"],msgStep:["단계 ","Step "],msgAddAtLeastOneBusinessAPIStep:["업무 API 단계를 하나 이상 추가하세요.","Add at least one business API step."],msgChooseARegisteredBusinessRouteEnterQueryParameters:["등록된 업무 API를 선택하고 쿼리는 별도 입력란에 적어 주세요.","Choose a registered business route. Enter query parameters separately."],msgUseAStatusLike200Or2xx:["기대 상태에 200, 2xx 같은 값을 사용하세요.","Use a status like 200 or 2xx."],msgCheckTheJSONRequestBody:["요청 본문의 JSON 형식을 확인하세요.","Check the JSON request body."],msgCheckFieldNamesExtractionAndAssertionPaths:["필드 이름과 추출·검증 경로를 확인하세요.","Check field names, extraction and assertion paths."],msgTheEditionOrPermissionsChangedReopenThisDialog:["전송 방식 또는 사용 권한이 바뀌었습니다. 창을 다시 열어 주세요.","The edition or permissions changed. Reopen this dialog."],msgCheckYourLoginAndServerConnectionBeforeRetrying:["코드를 만들 수 없습니다. 로그인과 서버 연결을 확인하세요.","Check your login and server connection before retrying."],msgCopied:["복사됨","Copied"],msgCopyUnavailable:["복사할 수 없음","Copy unavailable"],msgFramework:["프레임워크","Framework"],msgTransport:["전송 방식","Transport"],msgPreparingFiles:["코드를 준비하고 있습니다.","Preparing files…"],msgRequests:["요청","Requests"],msgRuntimeInputs:["실행 시 입력","Runtime inputs"],msgTheDownloadExcludesInputValuesAndCredentials:["입력값과 인증 정보를 제외하고 코드만 내보냅니다.","The download excludes input values and credentials."],msgPreviewFile:["미리 볼 파일","Preview file"],msgCopy:["코드 복사","Copy"],msgExtractTheZIPAndCheckTheTestServer:["압축을 푼 뒤 .env에서 시험 서버 주소를 확인하세요.","Extract the ZIP and check the test server in .env."],msgClose:["닫기","Close"],msgProjectZIP:["프로젝트 ZIP","Project ZIP"]},ce="scenario::__index",le="scenario::__migrated";function Pe(){try{return JSON.parse(localStorage.getItem(ce)||"[]")}catch{return[]}}async function _e(){if(typeof localStorage>"u")return{moved:0};if(localStorage.getItem(le))return{moved:0};const t=Pe();let a=0;for(const e of t){let u=null;try{u=JSON.parse(localStorage.getItem(`scenario::${e.id}`)||"null")}catch{}if(!(!u||!Array.isArray(u.steps)))try{await q.put(`/api/admin/scenarios/${encodeURIComponent(u.id||"new")}`,{...u,migratedFrom:"localStorage"}),localStorage.removeItem(`scenario::${e.id}`),a++}catch{return{moved:a,partial:!0}}}return localStorage.removeItem(ce),localStorage.setItem(le,String(Date.now())),{moved:a}}async function mt(){var a;return await _e(),((a=(await q.get("/api/admin/scenarios")).data)==null?void 0:a.data)||[]}async function se(t){var a,e;try{return((a=(await q.get(`/api/admin/scenarios/${encodeURIComponent(t)}`)).data)==null?void 0:a.data)||null}catch(u){if(((e=u==null?void 0:u.response)==null?void 0:e.status)===404)return null;throw u}}async function je(t){var e;return(e=(await q.put(`/api/admin/scenarios/${encodeURIComponent(t.id||"new")}`,t)).data)==null?void 0:e.data}async function ft(t){await q.delete(`/api/admin/scenarios/${encodeURIComponent(t)}`)}async function vt(t){const a=await se(t);return a?JSON.stringify(a,null,2):null}async function ht(t){const a=JSON.parse(t);if(!a||!Array.isArray(a.steps))throw new Error("시나리오 형식이 아닙니다 (steps 배열이 필요)");const e=a.id?await se(a.id):null,{id:u,...g}=a;return je(e?{...g,name:`${g.name||"시나리오"} (가져옴)`}:{...g,id:u})}const Re=/^[a-zA-Z_$][\w$.-]{0,79}$/,pe=/(?:^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/,Ie=/^\$\{([a-zA-Z_$][\w$.]*)\}$/,Oe=/"(?:[^"\\]|\\.)*"|\$\{([a-zA-Z_$][\w$.]*)\}/g,$e=/auth|cookie|credential|token|secret|password|(?:-|^)key$|session|csrf|xsrf|^proxy-|^sec-|^origin$|^host$|^referer$|^content-(length|type)$|^connection$|^upgrade$/i,Ne=new Set(["exists","notEmpty","empty","eq","ne","contains","gt","lt","matches"]),Ue=new Set(["GET","POST","PUT","PATCH","DELETE"]),Fe=t=>Re.test(t)&&!pe.test(t),Le=t=>/^[a-zA-Z_$][\w$]*(?:\.[a-zA-Z_$][\w$]*|\[\d{1,7}\])*$/.test(t)&&!pe.test(t)&&t.length<256;class C extends Error{constructor(a,e){super(a),this.code=a,this.step=e}}function te(t){return t.replace(/\/$/,"").split("/").slice(1)}function Be(t,a,e,u){if(!Ue.has(a)||!e.startsWith("/api/")||/[?#\\]/.test(e))throw new C("route",u);const g=te(e),T=t.filter(o=>!o.isAdmin&&o.method===a&&typeof o.fullPath=="string").map(o=>te(o.fullPath)).filter(o=>{var f;return o.length===g.length&&o[0]==="api"&&((f=o[1])==null?void 0:f.toLowerCase())!=="admin"&&o.every((p,d)=>/^:[A-Za-z_]\w*$/.test(p)?!!g[d]:/^[a-zA-Z0-9_-]+$/.test(p)&&p===g[d])}).sort((o,f)=>o.filter(p=>p.startsWith(":")).length-f.filter(p=>p.startsWith(":")).length);if(!T.length)throw new C("route",u);return T[0]}function Ve(t,a){if(!Array.isArray(t==null?void 0:t.steps)||!t.steps.length)throw new C("empty");const e=[],u=new Map,g=new Map;let T=0,o=0,f=0;const p=n=>{if(!Fe(n))throw new C("key",o);return n},d=n=>{if(!Le(n))throw new C("key",o);return n};function y(n,w,x="string"){var P;const l=typeof n=="string"?(P=Ie.exec(n))==null?void 0:P[1]:void 0;if(l&&g.has(l))return{from:g.get(l)};if(l!=null&&l.includes(".")){const[$,..._]=l.split(".");if(g.has($))return{from:g.get($),path:d(_.join("."))}}if(l&&u.has(l))return{input:u.get(l),kind:x};const m="v"+(e.length+1),k=/password|passwd|pwd|token|secret|auth|credential|session|cookie|api[-_]?key/i.test(w);return e.push({key:m,label:o+" · "+w,kind:x,mask:k}),l&&u.set(l,m),{input:m,kind:x}}function b(n,w,x){return Array.isArray(n)?{array:n.map((l,m)=>b(l,w+"["+m+"]",x))}:n&&typeof n=="object"?{entries:Object.entries(n).map(([l,m])=>[p(l),b(m,w+"."+l,x)])}:n===null?{null:!0}:y(n,w,x.has(n)?"json":typeof n)}function j(n){const w=new Set,x=n.replace(Oe,(m,k)=>k?(w.add(m),JSON.stringify(m)):m);let l;try{l=JSON.parse(x)}catch{throw new C("json",o)}return b(l,"body",w)}const I=t.steps.map((n,w)=>{var H;o=w+1;const x=String(n.method||"GET").toUpperCase(),l=String(n.fullPath||""),m=Be(a,x,l,o),k=te(l),P=m.map((i,r)=>i.startsWith(":")?y(k[r]===i?"${"+i.slice(1)+"}":k[r],i):null),$=(n.queryParams||[]).filter(i=>i.key).map(i=>[p(i.key),y(i.value,"query."+i.key)]),_=new Map;for(const[i,r]of[...Object.entries(t.defaultHeaders||{}),...(n.headers||[]).map(s=>[s.key,s.value])])if(i){if($e.test(i)){T++;continue}_.set(p(i).toLowerCase(),r)}const M=[..._].map(([i,r])=>[i,y(r,"header."+i)]),Z=["POST","PUT","PATCH"].includes(x)&&((H=n.body)!=null&&H.trim())?j(n.body):null,B=String(n.expectStatus||"2xx").trim()||"2xx";if(!/^[1-5](?:\d\d|xx)(?:\s*,\s*[1-5](?:\d\d|xx))*$/i.test(B))throw new C("status",o);const G=(n.extractions||[]).filter(i=>i.varName&&i.jsonPath).map(i=>{const r="result"+ ++f;return g.set(p(i.varName),r),[r,d(i.jsonPath)]}),D=(n.assertions||[]).filter(i=>i.path).map(i=>{const r=i.op||"exists";if(!Ne.has(r))throw new C("key",o);const s=d(i.path),S=["exists","notEmpty","empty"].includes(r)?null:y(i.value,"check."+s);return{path:s,op:r,expected:S}});return{method:x,path:"/"+m.join("/"),pathFields:P,query:$,headers:M,data:Z,expectStatus:B,extracts:G,assertions:D,stopOnFailure:n.stopOnFailure!==!1,delayMs:Math.min(6e4,Math.max(0,Number(n.delayMs)||0))}});return{inputs:e,steps:I,omittedHeaders:T}}var ue;const qe=String.raw(ue||(ue=ae([`<script setup>
import { onBeforeUnmount, ref } from 'vue';
import plan from './steps.json';
import { run } from './run.js';
import labels from './labels.json';

const values = ref({});
const rows = ref([]);
const busy = ref(false);
let active;

async function submit() {
  if (active) return;
  active = new AbortController();
  rows.value = [];
  busy.value = true;
  try {
    await run({ ...values.value }, active.signal, row => rows.value.push(row));
  } finally {
    active = null;
    busy.value = false;
  }
}

function stop() { active?.abort(); }
onBeforeUnmount(stop);
<\/script>

<template>
  <main>
    <header>
      <b>{{ labels.stack }}</b>
      <h1>{{ labels.title }}</h1>
      <p>{{ labels.note }}</p>
    </header>
    <form @submit.prevent="submit" autocomplete="off">
      <section v-if="plan.inputs.length">
        <label v-for="entry in plan.inputs" :key="entry.key">
          {{ entry.label }}
          <input v-model="values[entry.key]" :type="entry.mask ? 'password' : 'text'"
                 :placeholder="entry.kind" :name="entry.key" required :disabled="busy" />
        </label>
      </section>
      <nav>
        <button v-if="busy" type="button" @click="stop">{{ labels.cancel }}</button>
        <button v-else type="submit">{{ labels.send }}</button>
        <span aria-live="polite">{{ rows.filter(r => r.ok).length }} / {{ plan.steps.length }} {{ labels.pass }}</span>
      </nav>
    </form>
    <ol>
      <li v-for="(step,i) in plan.steps" :key="i">
        <span>{{ i + 1 }}. <strong>{{ step.method }}</strong> {{ step.path }}</span>
        <output v-if="rows[i]" :class="rows[i].ok ? 'ok' : 'error'">
          {{ rows[i].status || '' }} {{ rows[i].ok ? labels.pass : labels.fail }}
        </output>
      </li>
    </ol>
  </main>
</template>
`]))),De=String.raw`import { useEffect, useRef, useState } from 'react';
import plan from './steps.json';
import { run } from './run.js';
import labels from './labels.json';

export default function App() {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const active = useRef(null);

  useEffect(() => () => active.current?.abort(), []);

  async function submit(event) {
    event.preventDefault();
    if (active.current) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    active.current = new AbortController();
    setRows([]);
    setBusy(true);
    try {
      await run(values, active.current.signal, row => setRows(prev => [...prev, row]));
    } finally {
      active.current = null;
      setBusy(false);
    }
  }

  return (
    <main>
      <header>
        <b>{labels.stack}</b>
        <h1>{labels.title}</h1>
        <p>{labels.note}</p>
      </header>
      <form onSubmit={submit} autoComplete="off">
        {plan.inputs.length > 0 && (
          <section>
            {plan.inputs.map(entry => (
              <label key={entry.key}>
                {entry.label}
                <input type={entry.mask ? 'password' : 'text'} name={entry.key}
                       placeholder={entry.kind} required disabled={busy} />
              </label>
            ))}
          </section>
        )}
        <nav>
          {busy
            ? <button type="button" onClick={() => active.current?.abort()}>{labels.cancel}</button>
            : <button type="submit">{labels.send}</button>}
          <span aria-live="polite">{rows.filter(r => r.ok).length} / {plan.steps.length} {labels.pass}</span>
        </nav>
      </form>
      <ol>
        {plan.steps.map((step,i) => (
          <li key={i}>
            <span>{i + 1}. <strong>{step.method}</strong> {step.path}</span>
            {rows[i] && (
              <output className={rows[i].ok ? 'ok' : 'error'}>
                {rows[i].status || ''} {rows[i].ok ? labels.pass : labels.fail}
              </output>
            )}
          </li>
        ))}
      </ol>
    </main>
  );
}
`,Je=String.raw`* { box-sizing: border-box; }
body { margin: 0; background: #f3f6fb; color: #182a48; font: 16px/1.6 system-ui, sans-serif; }
main { width: min(780px, 94%); margin: min(6vw, 56px) auto; }
header, form, ol { background: white; padding: clamp(16px,4vw,32px); margin: 0; }
header { background: #132d57; color: white; border-radius: 16px 16px 0 0; }
b { color:#a6ccff; font-size: 14px; }
h1 { margin: 4px 0; font-size: clamp(23px,4vw,30px); }
p { margin: 0; color: #e7edfc; }
section { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(220px,100%),1fr)); gap: 14px; margin-bottom: 22px; }
label { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
input, button { padding: 9px 16px; font: inherit; border-radius: 8px; }
input { display: block; width:100%; margin-top: 5px; font-weight: 400; border:1px solid #bccaeb; }
button { cursor:pointer; background:#1654cb; border:0; color:white; font-weight:600; }
button:hover { background:#10398a; }
nav, li { display:flex; align-items:center; justify-content: space-between; flex-wrap:wrap; gap:12px; }
ol { padding-top:0; border-radius:0 0 16px 16px; }
li { border-top:1px solid #dce3f3; padding:12px 0; overflow-wrap:anywhere; }
strong { color:#1550b8; }
output { font-weight:600; }
.ok { color:#007347; }
.error { color:#b52828; }
`,ze=String.raw`import api from './api/axios.js';
import plan from './steps.json';

// Values stay in memory. Never log a response, a header, or the caller's input.
function resolve(field, values, results) {
  if (field.from) {
    const value = field.path ? get(results[field.from],field.path) : results[field.from];
    if (value == null) throw Error('Missing extracted value');
    return value;
  }
  if (field.null) return null;
  if (field.array) return field.array.map(child => resolve(child, values, results));
  if (field.entries) return Object.fromEntries(field.entries.map(([k,v]) => [k,resolve(v, values, results)]));
  const raw = String(values[field.input] ?? '');
  if (!raw) throw Error('Missing input');
  if (field.kind === 'string') return raw;
  const parsed = JSON.parse(raw);
  if (field.kind !== 'json' && typeof parsed !== field.kind) throw Error('Check the field type');
  if (typeof parsed === 'number' && !Number.isFinite(parsed)) throw Error('Invalid number');
  return parsed;
}

function get(obj, path) {
  for (const name of path.match(/[\w$]+/g)) {
    if (obj == null || !Object.hasOwn(obj,name)) return undefined;
    obj = obj[name];
  }
  return obj;
}

function matches(actual, op, expected) {
  const empty = actual == null || actual === '' || (Array.isArray(actual) && !actual.length);
  switch (op) {
    case 'exists': return actual != null;
    case 'empty': return empty;
    case 'notEmpty': return !empty;
    case 'eq': return String(actual) === String(expected);
    case 'ne': return String(actual) !== String(expected);
    case 'gt': return Number(actual) > Number(expected);
    case 'lt': return Number(actual) < Number(expected);
    case 'contains': return Array.isArray(actual)
      ? actual.some(x => String(x) === String(expected))
      : String(actual ?? '').includes(String(expected));
    case 'matches': return new RegExp(expected).test(String(actual ?? ''));
    default: return false;
  }
}

function pause(ms,signal) {
  return new Promise(done => {
    const timer = setTimeout(finish,ms);
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener('abort',finish);
      done();
    }
    signal.addEventListener('abort',finish,{once:true});
  });
}

// A scenario can modify data. Call only on explicit submission, once per click.
export async function run(values, signal, report) {
  const results = Object.create(null);
  const read = descriptor => resolve(descriptor,values,results);
  for (const step of plan.steps) {
    if (signal.aborted) break;
    let status = 0;
    let ok = false;
    try {
      // Resolve and encode each dynamic path segment separately.
      const path = step.path.split('/').slice(1).map((name,i) => {
        if (!step.pathFields[i]) return name;
        const value = String(read(step.pathFields[i]));
        if (!value || value === '.' || value === '..') throw Error('Invalid path segment');
        return encodeURIComponent(value);
      });
      const query = new URLSearchParams(step.query.map(([k,v]) => [k, String(read(v))]));
      const url = '/' + path.join('/') + (query.size ? '?' + query : '');
      const headers = Object.fromEntries(step.headers.map(([k,v]) => [k,String(read(v))]));
      const data = step.data ? JSON.stringify(read(step.data)) : undefined;
      if (data !== undefined) headers['Content-Type'] = 'application/json';

      // The shared adapter returns the same response shape for every request.
      // A 404 can be the expected outcome after a DELETE, so check it below.
      const response = await api.request({
        method:step.method, url, data, headers, signal, withCredentials:false,
        validateStatus: () => true,
      });
      status = response.status;
      for (const [key,field] of step.extracts) results[key] = get(response.data,field);
      const statusOk = step.expectStatus.split(',').some(code => {
        const value = code.trim().toLowerCase();
        return value.endsWith('xx') ? value[0] === String(status)[0] : Number(value) === status;
      });
      ok = statusOk && step.assertions.every(rule =>
        matches(get(response.data,rule.path),rule.op,rule.expected ? read(rule.expected) : null));
    } catch {
      // Keep request and response contents out of the UI, including error bodies.
    }
    if (signal.aborted) break;
    report({ok,status});
    if (!ok && step.stopOnFailure) break;
    if (step.delayMs) await pause(step.delayMs,signal);
  }
}
`,R=(t,a)=>({path:t,content:a}),ee=(t,a)=>R(t,JSON.stringify(a,null,2)+`
`);function Me({scenario:t,routes:a,config:e,bxpSdk:u,enterprise:g=!1},T="ko"){const o=Ve(t,a),f=(e==null?void 0:e.clientFramework)==="react",p=(e==null?void 0:e.apiTransport)==="bxp";if(p&&(!g||!u))throw new C("unavailable");const d=f?"react":"vue",y={config:{clientFramework:d,apiTransport:p?"bxp":"http"}};p&&(y.bxpSdk=u);const b=(l,m)=>T==="ko"?l:m,j=(f?"React":"Vue 3")+" · "+(p?"BXP":"HTTP"),I=o.steps.some(l=>l.method!=="GET"),n={stack:j,title:b("API 시나리오 실행","Run API scenario"),note:I?b("등록·수정·삭제 요청이 포함되어 있습니다. 시험 서버에서만 실행하세요.","This scenario can change records. Use a test server."):b("연결할 시험 서버는 .env 파일에서 지정합니다.","Configure the test server in .env."),send:b("순서대로 실행","Run steps"),cancel:b("중지","Stop"),pass:b("통과","passed"),fail:b("실패","failed")},w=f?"main.jsx":"main.js";return[ee("package.json",{name:"aidot-scenario-"+d,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{axios:"1.22.0",...f?{react:"19.3.1","react-dom":"19.3.1"}:{vue:"3.5.47"}},devDependencies:{vite:"8.4.2",["@vitejs/plugin-"+d]:f?"6.3.1":"6.1.1"}}),R("index.html",`<!doctype html>
<html lang="${T==="ko"?"ko":"en"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${n.title}</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/${w}"><\/script>
</body>
</html>
`),R("vite.config.js",`import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import ${d} from '@vitejs/plugin-${d}';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  if (!target) throw new Error('Set VITE_API_PROXY_TARGET in .env');
  return {
    plugins: [${d}()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
${ke(y)}        '/api': { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`),R(".gitignore",`node_modules/
dist/
.env.local
*.log
`),R(".env",`VITE_API_PROXY_TARGET=https://127.0.0.1:7901
VITE_API_BASE_URL=/api
VITE_API_TIMEOUT=15000
`+Se(y)),R("src/"+w,f?`import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('app')).render(<App />);
`:`import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
`),R(f?"src/App.jsx":"src/App.vue",f?De:qe),R("src/style.css",Je),ee("src/labels.json",n),ee("src/steps.json",o),R("src/run.js",ze),Ae(y),...Te(y),R("README.md","# Aidot Express · "+j+`

`+b("1. Node.js 24 LTS를 준비하고 이 폴더에서 `npm install`을 실행합니다.\n2. `.env`의 `VITE_API_PROXY_TARGET`을 시험 서버 주소로 바꿉니다. 사설 인증서를 쓰면 Node 실행 전 `NODE_EXTRA_CA_CERTS`에 해당 CA 인증서 경로를 지정하세요.\n3. `npm run dev`를 실행하고 표시된 주소를 엽니다. 단계 번호와 필드명에 맞춰 시험값을 입력한 후 실행합니다. JSON 입력값은 문자열이면 큰따옴표로 감쌉니다.\n\n`src/steps.json`은 요청 순서, 필드, 검증 규칙을 담습니다. `src/run.js`는 앞 단계의 응답에서 값을 꺼내 다음 단계에 전달합니다. 상태 코드와 통과 여부만 표시합니다.\n\n원래 입력값·인증 헤더·쿠키를 복사하지 않습니다. 인증이 필요하면 별도의 시험 계정 인증을 연결하세요. `VITE_*`에는 비밀값을 넣지 마세요. 이미 처리된 데이터는 중지해도 되돌아가지 않습니다.\n","1. Install Node.js 24 LTS and run `npm install` in this folder.\n2. Point `VITE_API_PROXY_TARGET` in `.env` to a test server. For private CAs set `NODE_EXTRA_CA_CERTS` to the CA certificate path before starting Node.\n3. Run `npm run dev`, open the printed address, and enter test values. Use double quotes around strings in JSON fields.\n\n`src/steps.json` describes the steps and checks. `src/run.js` passes extracted values between requests. Only status and test results are displayed.\n\nOriginal inputs, credentials and cookies are not copied. Integrate your own test login if needed. Do not put secrets in `VITE_*`. Cancellation cannot undo changes already made.\n")+Ce(y,T))]}const Ze=["aria-label","title","disabled"],He={key:0,class:"ms-1"},Xe={class:"client-config"},Ge=["disabled"],Ye=["disabled"],We={key:0,value:"bxp"},Ke={key:0,role:"status",class:"my-3"},Qe={key:1,role:"alert",class:"alert alert-warning mt-3 mb-0"},et={class:"client-note",role:"status"},tt={class:"client-select"},st=["aria-label"],nt=["value"],at={class:"client-code",tabindex:"0"},rt={class:"client-guide"},ot=["disabled"],it={__name:"ScenarioClientButton",props:{scenario:Object,scenarioId:String,catalog:Array,compact:Boolean,disabled:Boolean},setup(t){const a=t,e=(r,s)=>oe.value==="ko"?r:s,u=fe(),g=L(!1),T=L("vue"),o=L("http"),f=ie([]),p=L("src/run.js"),d=L(!1),y=L(!1),b=L(""),j=L(""),I=ie(null),n=X(()=>u.enterpriseActive),w=X(()=>e(...v.msgClientCode)),x=X(()=>f.value.find(r=>r.path===p.value)),l=X(()=>!d.value&&!y.value&&!!f.value.length&&!b.value);let m=null,k=0,P=null,$=[],_;function M(r){const s=e(...v.msgStep)+r.step+" · ";if(r instanceof C){const S={empty:e(...v.msgAddAtLeastOneBusinessAPIStep),route:s+e(...v.msgChooseARegisteredBusinessRouteEnterQueryParameters),status:s+e(...v.msgUseAStatusLike200Or2xx),json:s+e(...v.msgCheckTheJSONRequestBody),key:s+e(...v.msgCheckFieldNamesExtractionAndAssertionPaths),unavailable:e(...v.msgTheEditionOrPermissionsChangedReopenThisDialog)};if(S[r.code])return S[r.code]}return e(...v.msgCheckYourLoginAndServerConnectionBeforeRetrying)}function Z(){k++,m==null||m.abort(),m=null,f.value=[],j.value=b.value="",d.value=y.value=!1,I.value=null}function B(){g.value=!1,Z(),P=null,$=[]}ve(B),he(n,r=>{!r&&o.value==="bxp"&&(o.value="http",g.value&&D())},{flush:"sync"});async function G(){var s,S;B(),_=z(),g.value=!0,d.value=!0;const r=++k;try{const[h,V]=await Promise.all([a.scenario||se(a.scenarioId),a.catalog||q.get("/api/admin/routes").then(({data:O})=>O.data.filter(N=>!N.isAdmin).flatMap(N=>N.routes))]);if(k!==r)return;if(!h||_!==z())throw new C("unavailable");P=h,$=V,T.value=((s=h.config)==null?void 0:s.clientFramework)==="react"?"react":"vue",o.value=n.value&&((S=h.config)==null?void 0:S.apiTransport)==="bxp"?"bxp":"http",p.value="src/run.js",await D()}catch(h){k===r&&(b.value=M(h),d.value=!1)}}async function D(){Z();const r=k;d.value=!0;const s=o.value==="bxp";try{if(!P||_!==z())throw new C("unavailable");let S;if(s){if(!n.value)throw new C("unavailable");m=new AbortController;const O=await q.get("/api/admin/screen-wizard/bxp-sdk",{signal:m.signal,timeout:12e3});if(r!==k)return;if(_!==z()||!n.value)throw new C("unavailable");S=O.data.data}const h={clientFramework:T.value,apiTransport:o.value},V=Me({scenario:P,routes:$,config:h,enterprise:n.value,bxpSdk:S},oe.value);I.value=JSON.parse(V.find(O=>O.path==="src/steps.json").content),f.value=V,x.value||(p.value="src/run.js")}catch(S){k===r&&(b.value=M(S))}finally{k===r&&(d.value=!1)}}async function H(){if(!l.value)return;const r=k;y.value=!0;try{const{default:s}=await we(async()=>{const{default:N}=await import("./jszip.min-DvbXqdIg.js").then(de=>de.j);return{default:N}},[]),S=new s;for(const N of f.value)S.file(N.path,N.content);const h=await S.generateAsync({type:"blob",compression:"DEFLATE"});if(o.value==="bxp"&&await u.load(),r!==k)return;if(_!==z()||o.value==="bxp"&&!n.value)throw new C("unavailable");const V=URL.createObjectURL(h),O=document.createElement("a");O.href=V,O.download="aidot-scenario-"+T.value+"-"+o.value+".zip",O.click(),setTimeout(()=>URL.revokeObjectURL(V),1e3)}catch(s){r===k&&(b.value=M(s))}finally{r===k&&(y.value=!1)}}async function i(){if(!(!x.value||_!==z()))try{await navigator.clipboard.writeText(x.value.content),j.value=e(...v.msgCopied)}catch{j.value=e(...v.msgCopyUnavailable)}}return(r,s)=>(U(),F(Q,null,[c("button",{type:"button",class:ge(["btn btn-sm btn-outline-primary text-nowrap",{"me-1":t.compact}]),"data-testid":"scenario-client","aria-label":w.value,title:w.value,disabled:t.disabled,onClick:G},[s[4]||(s[4]=c("i",{class:"bi bi-code-slash","aria-hidden":"true"},null,-1)),t.compact?Y("",!0):(U(),F("span",He,A(w.value),1))],10,Ze),be(xe,{open:g.value,title:w.value,icon:"bi-code-slash",size:"lg",onClose:B},{footer:re(()=>[c("button",{type:"button",class:"btn btn-sm btn-outline-secondary",onClick:B},A(e(...E(v).msgClose)),1),c("button",{type:"button",class:"btn btn-sm btn-primary",disabled:!l.value,onClick:H,"data-testid":"scenario-zip"},[s[11]||(s[11]=c("i",{class:"bi bi-download me-1","aria-hidden":"true"},null,-1)),J(A(e(...E(v).msgProjectZIP)),1)],8,ot)]),default:re(()=>{var S;return[c("div",Xe,[c("label",null,[J(A(e(...E(v).msgFramework))+" ",1),W(c("select",{"onUpdate:modelValue":s[0]||(s[0]=h=>T.value=h),disabled:d.value||y.value||!E(P),class:"form-select form-select-sm","data-testid":"scenario-framework",onChange:D},[...s[5]||(s[5]=[c("option",{value:"vue"},"Vue 3",-1),c("option",{value:"react"},"React",-1)])],40,Ge),[[K,T.value]])]),c("label",null,[J(A(e(...E(v).msgTransport))+" ",1),W(c("select",{"onUpdate:modelValue":s[1]||(s[1]=h=>o.value=h),disabled:!n.value||d.value||y.value||!E(P),class:"form-select form-select-sm","data-testid":"scenario-transport",onChange:D},[s[6]||(s[6]=c("option",{value:"http"},"HTTP / HTTPS",-1)),n.value?(U(),F("option",We,"BXP · Enterprise")):Y("",!0)],40,Ye),[[K,o.value]])])]),d.value?(U(),F("p",Ke,A(e(...E(v).msgPreparingFiles)),1)):b.value?(U(),F("div",Qe,A(b.value),1)):I.value?(U(),F(Q,{key:2},[c("div",et,[c("strong",null,A(e(...E(v).msgRequests))+" "+A(I.value.steps.length)+" · "+A(e(...E(v).msgRuntimeInputs))+" "+A(I.value.inputs.length),1),c("span",null,A(e(...E(v).msgTheDownloadExcludesInputValuesAndCredentials)),1)]),c("div",tt,[W(c("select",{"onUpdate:modelValue":s[2]||(s[2]=h=>p.value=h),"aria-label":e(...E(v).msgPreviewFile),onChange:s[3]||(s[3]=h=>j.value=""),class:"form-select form-select-sm"},[(U(!0),F(Q,null,ye(f.value,h=>(U(),F("option",{key:h.path,value:h.path},A(h.path),9,nt))),128))],40,st),[[K,p.value]]),c("button",{type:"button",class:"btn btn-sm btn-outline-secondary text-nowrap",onClick:i},[s[7]||(s[7]=c("i",{class:"bi bi-copy me-1","aria-hidden":"true"},null,-1)),J(A(j.value||e(...E(v).msgCopy)),1)])]),c("pre",at,[c("code",null,A((S=x.value)==null?void 0:S.content),1)]),c("div",rt,[J(A(e(...E(v).msgExtractTheZIPAndCheckTheTestServer))+" ",1),s[8]||(s[8]=c("code",null,"npm install",-1)),s[9]||(s[9]=J(" → ",-1)),s[10]||(s[10]=c("code",null,"npm run dev",-1))])],64)):Y("",!0)]}),_:1},8,["open","title"])],64))}},gt=Ee(it,[["__scopeId","data-v-c53bd264"]]);export{gt as S,ft as d,vt as e,se as g,ht as i,mt as l,je as s};
