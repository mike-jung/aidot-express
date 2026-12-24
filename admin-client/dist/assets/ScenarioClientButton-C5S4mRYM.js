var ne=Object.freeze,fe=Object.defineProperty;var ae=(t,a)=>ne(fe(t,"raw",{value:ne(a||t.slice())}));import{k as V,q as ve,s as he,G as ge,d as N,e as U,g as p,t as A,f as Y,I as be,y as ye,N as re,i as J,c as E,h as W,z as K,F as Q,r as we,B as X,S as z,p as oe,j as B,$ as ie,_ as xe}from"./index-B1ACPi2G.js";import{_ as ke}from"./BaseModal-DCSXUfHZ.js";import{c as ce,t as Se,a as Ae,g as Te,b as Ce,d as Ee,r as Pe}from"./ClientOptions-DqrKYFkK.js";import{g as _e}from"./commonGen-Ch92HCJE.js";import{_ as je}from"./_plugin-vue_export-helper-DlAUqK2U.js";const v={msgClientCode:["클라이언트 코드","Client code"],msgStep:["단계 ","Step "],msgAddAtLeastOneBusinessAPIStep:["업무 API 단계를 하나 이상 추가하세요.","Add at least one business API step."],msgChooseARegisteredBusinessRouteEnterQueryParameters:["등록된 업무 API를 선택하고 쿼리는 별도 입력란에 적어 주세요.","Choose a registered business route. Enter query parameters separately."],msgUseAStatusLike200Or2xx:["기대 상태에 200, 2xx 같은 값을 사용하세요.","Use a status like 200 or 2xx."],msgCheckTheJSONRequestBody:["요청 본문의 JSON 형식을 확인하세요.","Check the JSON request body."],msgCheckFieldNamesExtractionAndAssertionPaths:["필드 이름과 추출·검증 경로를 확인하세요.","Check field names, extraction and assertion paths."],msgTheEditionOrPermissionsChangedReopenThisDialog:["전송 방식 또는 사용 권한이 바뀌었습니다. 창을 다시 열어 주세요.","The edition or permissions changed. Reopen this dialog."],msgCheckYourLoginAndServerConnectionBeforeRetrying:["코드를 만들 수 없습니다. 로그인과 서버 연결을 확인하세요.","Check your login and server connection before retrying."],msgCopied:["복사됨","Copied"],msgCopyUnavailable:["복사할 수 없음","Copy unavailable"],msgFramework:["프레임워크","Framework"],msgTransport:["전송 방식","Transport"],msgPreparingFiles:["코드를 준비하고 있습니다.","Preparing files…"],msgRequests:["요청","Requests"],msgRuntimeInputs:["실행 시 입력","Runtime inputs"],msgTheDownloadExcludesInputValuesAndCredentials:["입력값과 인증 정보를 제외하고 코드만 내보냅니다.","The download excludes input values and credentials."],msgPreviewFile:["미리 볼 파일","Preview file"],msgCopy:["코드 복사","Copy"],msgExtractTheZIPAndCheckTheTestServer:["압축을 푼 뒤 .env에서 시험 서버 주소를 확인하세요.","Extract the ZIP and check the test server in .env."],msgClose:["닫기","Close"],msgProjectZIP:["프로젝트 ZIP","Project ZIP"]},pe="scenario::__index",le="scenario::__migrated";function Re(){try{return JSON.parse(localStorage.getItem(pe)||"[]")}catch{return[]}}async function Ie(){if(typeof localStorage>"u")return{moved:0};if(localStorage.getItem(le))return{moved:0};const t=Re();let a=0;for(const e of t){let u=null;try{u=JSON.parse(localStorage.getItem(`scenario::${e.id}`)||"null")}catch{}if(!(!u||!Array.isArray(u.steps)))try{await V.put(`/api/admin/scenarios/${encodeURIComponent(u.id||"new")}`,{...u,migratedFrom:"localStorage"}),localStorage.removeItem(`scenario::${e.id}`),a++}catch{return{moved:a,partial:!0}}}return localStorage.removeItem(pe),localStorage.setItem(le,String(Date.now())),{moved:a}}async function gt(){var a;return await Ie(),((a=(await V.get("/api/admin/scenarios")).data)==null?void 0:a.data)||[]}async function se(t){var a,e;try{return((a=(await V.get(`/api/admin/scenarios/${encodeURIComponent(t)}`)).data)==null?void 0:a.data)||null}catch(u){if(((e=u==null?void 0:u.response)==null?void 0:e.status)===404)return null;throw u}}async function Oe(t){var e;return(e=(await V.put(`/api/admin/scenarios/${encodeURIComponent(t.id||"new")}`,t)).data)==null?void 0:e.data}async function bt(t){await V.delete(`/api/admin/scenarios/${encodeURIComponent(t)}`)}async function yt(t){const a=await se(t);return a?JSON.stringify(a,null,2):null}async function wt(t){const a=JSON.parse(t);if(!a||!Array.isArray(a.steps))throw new Error("시나리오 형식이 아닙니다 (steps 배열이 필요)");const e=a.id?await se(a.id):null,{id:u,...y}=a;return Oe(e?{...y,name:`${y.name||"시나리오"} (가져옴)`}:{...y,id:u})}const $e=/^[a-zA-Z_$][\w$.-]{0,79}$/,de=/(?:^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/,Ne=/^\$\{([a-zA-Z_$][\w$.]*)\}$/,Ue=/"(?:[^"\\]|\\.)*"|\$\{([a-zA-Z_$][\w$.]*)\}/g,Be=/auth|cookie|credential|token|secret|password|(?:-|^)key$|session|csrf|xsrf|^proxy-|^sec-|^origin$|^host$|^referer$|^content-(length|type)$|^connection$|^upgrade$/i,Fe=new Set(["exists","notEmpty","empty","eq","ne","contains","gt","lt","matches"]),Le=new Set(["GET","POST","PUT","PATCH","DELETE"]),qe=t=>$e.test(t)&&!de.test(t),Ve=t=>/^[a-zA-Z_$][\w$]*(?:\.[a-zA-Z_$][\w$]*|\[\d{1,7}\])*$/.test(t)&&!de.test(t)&&t.length<256;class C extends Error{constructor(a,e){super(a),this.code=a,this.step=e}}function te(t){return t.replace(/\/$/,"").split("/").slice(1)}function De(t,a,e,u){if(!Le.has(a)||!e.startsWith("/api/")||/[?#\\]/.test(e))throw new C("route",u);const y=te(e),T=t.filter(r=>!r.isAdmin&&r.method===a&&typeof r.fullPath=="string").map(r=>te(r.fullPath)).filter(r=>{var f;return r.length===y.length&&r[0]==="api"&&((f=r[1])==null?void 0:f.toLowerCase())!=="admin"&&r.every((d,m)=>/^:[A-Za-z_]\w*$/.test(d)?!!y[m]:/^[a-zA-Z0-9_-]+$/.test(d)&&d===y[m])}).sort((r,f)=>r.filter(d=>d.startsWith(":")).length-f.filter(d=>d.startsWith(":")).length);if(!T.length)throw new C("route",u);return T[0]}function Je(t,a){if(!Array.isArray(t==null?void 0:t.steps)||!t.steps.length)throw new C("empty");const e=[],u=new Map,y=new Map;let T=0,r=0,f=0;const d=n=>{if(!qe(n))throw new C("key",r);return n},m=n=>{if(!Ve(n))throw new C("key",r);return n};function w(n,x,k="string"){var P;const l=typeof n=="string"?(P=Ne.exec(n))==null?void 0:P[1]:void 0;if(l&&y.has(l))return{from:y.get(l)};if(l!=null&&l.includes(".")){const[O,..._]=l.split(".");if(y.has(O))return{from:y.get(O),path:m(_.join("."))}}if(l&&u.has(l))return{input:u.get(l),kind:k};const c="v"+(e.length+1),g=/password|passwd|pwd|token|secret|auth|credential|session|cookie|api[-_]?key/i.test(x);return e.push({key:c,label:r+" · "+x,kind:k,mask:g}),l&&u.set(l,c),{input:c,kind:k}}function h(n,x,k){return Array.isArray(n)?{array:n.map((l,c)=>h(l,x+"["+c+"]",k))}:n&&typeof n=="object"?{entries:Object.entries(n).map(([l,c])=>[d(l),h(c,x+"."+l,k)])}:n===null?{null:!0}:w(n,x,k.has(n)?"json":typeof n)}function j(n){const x=new Set,k=n.replace(Ue,(c,g)=>g?(x.add(c),JSON.stringify(c)):c);let l;try{l=JSON.parse(k)}catch{throw new C("json",r)}return h(l,"body",x)}const I=t.steps.map((n,x)=>{var G;r=x+1;const k=String(n.method||"GET").toUpperCase(),l=String(n.fullPath||""),c=De(a,k,l,r),g=te(l),P=c.map((i,o)=>i.startsWith(":")?w(g[o]===i?"${"+i.slice(1)+"}":g[o],i):null),O=(n.queryParams||[]).filter(i=>i.key).map(i=>[d(i.key),w(i.value,"query."+i.key)]),_=new Map;for(const[i,o]of[...Object.entries(t.defaultHeaders||{}),...(n.headers||[]).map(s=>[s.key,s.value])])if(i){if(Be.test(i)){T++;continue}_.set(d(i).toLowerCase(),o)}const M=[..._].map(([i,o])=>[i,w(o,"header."+i)]),Z=["POST","PUT","PATCH"].includes(k)&&((G=n.body)!=null&&G.trim())?j(n.body):null,F=String(n.expectStatus||"2xx").trim()||"2xx";if(!/^[1-5](?:\d\d|xx)(?:\s*,\s*[1-5](?:\d\d|xx))*$/i.test(F))throw new C("status",r);const H=(n.extractions||[]).filter(i=>i.varName&&i.jsonPath).map(i=>{const o="result"+ ++f;return y.set(d(i.varName),o),[o,m(i.jsonPath)]}),D=(n.assertions||[]).filter(i=>i.path).map(i=>{const o=i.op||"exists";if(!Fe.has(o))throw new C("key",r);const s=m(i.path),S=["exists","notEmpty","empty"].includes(o)?null:w(i.value,"check."+s);return{path:s,op:o,expected:S}});return{method:k,path:"/"+c.join("/"),pathFields:P,query:O,headers:M,data:Z,expectStatus:F,extracts:H,assertions:D,stopOnFailure:n.stopOnFailure!==!1,delayMs:Math.min(6e4,Math.max(0,Number(n.delayMs)||0))}});return{inputs:e,steps:I,omittedHeaders:T}}var ue;const ze=String.raw(ue||(ue=ae([`<script setup>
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
`]))),Me=String.raw`import { useEffect, useRef, useState } from 'react';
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
`,Ze=String.raw`* { box-sizing: border-box; }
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
`,Ge=String.raw`import api from './api/axios.js';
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
`);function Xe({scenario:t,routes:a,config:e,bxpSdk:u,enterprise:y=!1},T="ko"){var l;const r=Je(t,a),f=(e==null?void 0:e.clientFramework)==="react",d=((e==null?void 0:e.apiTransport)??((l=t.config)==null?void 0:l.apiTransport))==="bxp";if(d&&(!ce||!y||!u))throw new C("unavailable");const m=f?"react":"vue",w={config:{clientFramework:m,apiTransport:d?"bxp":"http"}};d&&(w.bxpSdk=u);const h=(c,g)=>T==="ko"?c:g,j=(f?"React":"Vue 3")+" · "+(d?"BXP":"HTTP"),I=r.steps.some(c=>c.method!=="GET"),n={stack:j,title:h("API 시나리오 실행","Run API scenario"),note:I?h("등록·수정·삭제 요청이 포함되어 있습니다. 시험 서버에서만 실행하세요.","This scenario can change records. Use a test server."):h("연결할 시험 서버는 .env 파일에서 지정합니다.","Configure the test server in .env."),send:h("순서대로 실행","Run steps"),cancel:h("중지","Stop"),pass:h("통과","passed"),fail:h("실패","failed")},x=f?"main.jsx":"main.js";return[ee("package.json",{name:"aidot-scenario-"+m,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{axios:"1.22.0",...f?{react:"19.3.1","react-dom":"19.3.1"}:{vue:"3.5.47"}},devDependencies:{vite:"8.4.2",["@vitejs/plugin-"+m]:f?"6.3.1":"6.1.1"}}),R("index.html",`<!doctype html>
<html lang="${T==="ko"?"ko":"en"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${n.title}</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/${x}"><\/script>
</body>
</html>
`),R("vite.config.js",`import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import ${m} from '@vitejs/plugin-${m}';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  if (!target) throw new Error('Set VITE_API_PROXY_TARGET in .env');
  return {
    plugins: [${m}()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
${Se(w)}        '/api': { target, changeOrigin: true, secure: true },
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
`+Ae(w)),R("src/"+x,f?`import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('app')).render(<App />);
`:`import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
`),R(f?"src/App.jsx":"src/App.vue",f?Me:ze),R("src/style.css",Ze),ee("src/labels.json",n),ee("src/steps.json",r),R("src/run.js",Ge),_e(w),...Te(w),R("README.md","# Aidot Express · "+j+`

`+h("1. Node.js 24 LTS를 준비하고 이 폴더에서 `npm install`을 실행합니다.\n2. `.env`의 `VITE_API_PROXY_TARGET`을 시험 서버 주소로 바꿉니다. 사설 인증서를 쓰면 Node 실행 전 `NODE_EXTRA_CA_CERTS`에 해당 CA 인증서 경로를 지정하세요.\n3. `npm run dev`를 실행하고 표시된 주소를 엽니다. 단계 번호와 필드명에 맞춰 시험값을 입력한 후 실행합니다. JSON 입력값은 문자열이면 큰따옴표로 감쌉니다.\n\n`src/steps.json`은 요청 순서, 필드, 검증 규칙을 담습니다. `src/run.js`는 앞 단계의 응답에서 값을 꺼내 다음 단계에 전달합니다. 상태 코드와 통과 여부만 표시합니다.\n\n원래 입력값·인증 헤더·쿠키를 복사하지 않습니다. 인증이 필요하면 별도의 시험 계정 인증을 연결하세요. `VITE_*`에는 비밀값을 넣지 마세요. 이미 처리된 데이터는 중지해도 되돌아가지 않습니다.\n","1. Install Node.js 24 LTS and run `npm install` in this folder.\n2. Point `VITE_API_PROXY_TARGET` in `.env` to a test server. For private CAs set `NODE_EXTRA_CA_CERTS` to the CA certificate path before starting Node.\n3. Run `npm run dev`, open the printed address, and enter test values. Use double quotes around strings in JSON fields.\n\n`src/steps.json` describes the steps and checks. `src/run.js` passes extracted values between requests. Only status and test results are displayed.\n\nOriginal inputs, credentials and cookies are not copied. Integrate your own test login if needed. Do not put secrets in `VITE_*`. Cancellation cannot undo changes already made.\n")+Ce(w,T))]}const He=["aria-label","title","disabled"],Ye={key:0,class:"ms-1"},We={class:"client-config"},Ke=["disabled"],Qe=["disabled"],et=["disabled"],tt={key:0,role:"status",class:"my-3"},st={key:1,role:"alert",class:"alert alert-warning mt-3 mb-0"},nt={class:"client-note",role:"status"},at={class:"client-select"},rt=["aria-label"],ot=["value"],it={class:"client-code",tabindex:"0"},lt={class:"client-guide"},ut=["disabled"],ct={__name:"ScenarioClientButton",props:{scenario:Object,scenarioId:String,catalog:Array,compact:Boolean,disabled:Boolean},setup(t){const a=t,e=(o,s)=>oe.value==="ko"?o:s,u=ve(),y=B(!1),T=B("vue"),r=B("http"),f=ie([]),d=B("src/run.js"),m=B(!1),w=B(!1),h=B(""),j=B(""),I=ie(null),n=X(()=>ce&&u.enterpriseActive),x=X(()=>e(...v.msgClientCode)),k=X(()=>f.value.find(o=>o.path===d.value)),l=X(()=>!m.value&&!w.value&&!!f.value.length&&!h.value);let c=null,g=0,P=null,O=[],_;function M(o){const s=e(...v.msgStep)+o.step+" · ";if(o instanceof C){const S={empty:e(...v.msgAddAtLeastOneBusinessAPIStep),route:s+e(...v.msgChooseARegisteredBusinessRouteEnterQueryParameters),status:s+e(...v.msgUseAStatusLike200Or2xx),json:s+e(...v.msgCheckTheJSONRequestBody),key:s+e(...v.msgCheckFieldNamesExtractionAndAssertionPaths),unavailable:e(...v.msgTheEditionOrPermissionsChangedReopenThisDialog)};if(S[o.code])return S[o.code]}return e(...v.msgCheckYourLoginAndServerConnectionBeforeRetrying)}function Z(){g++,c==null||c.abort(),c=null,f.value=[],j.value=h.value="",m.value=w.value=!1,I.value=null}function F(){y.value=!1,Z(),P=null,O=[]}he(F),ge(n,()=>{y.value&&P&&r.value==="bxp"&&D()},{flush:"sync"});async function H(){var s,S;F(),_=z(),y.value=!0,m.value=!0;const o=++g;try{const[b,L]=await Promise.all([a.scenario||se(a.scenarioId),a.catalog||V.get("/api/admin/routes").then(({data:q})=>q.data.filter($=>!$.isAdmin).flatMap($=>$.routes))]);if(g!==o)return;if(!b||_!==z())throw new C("unavailable");P=b,O=L,T.value=((s=b.config)==null?void 0:s.clientFramework)==="react"?"react":"vue",r.value=((S=b.config)==null?void 0:S.apiTransport)==="bxp"?"bxp":"http",d.value="src/run.js",await D()}catch(b){g===o&&(h.value=M(b),m.value=!1)}}async function D(){Z();const o=g;m.value=!0;const s=r.value==="bxp";try{if(!P||_!==z())throw new C("unavailable");let S;if(s){if(!n.value){h.value=e(...Ee.msgBxpUnavailable);return}if(c=new AbortController,S=await Pe(V,c.signal),o!==g)return;if(_!==z()||!n.value)throw new C("unavailable")}const b={clientFramework:T.value,apiTransport:r.value},L=Xe({scenario:P,routes:O,config:b,enterprise:n.value,bxpSdk:S},oe.value);I.value=JSON.parse(L.find(q=>q.path==="src/steps.json").content),f.value=L,k.value||(d.value="src/run.js")}catch(S){g===o&&(h.value=M(S))}finally{g===o&&(m.value=!1)}}async function G(){if(!l.value)return;const o=g;w.value=!0;try{const{default:s}=await xe(async()=>{const{default:$}=await import("./jszip.min-DvbXqdIg.js").then(me=>me.j);return{default:$}},[]),S=new s;for(const $ of f.value)S.file($.path,$.content);const b=await S.generateAsync({type:"blob",compression:"DEFLATE"});if(r.value==="bxp"&&await u.load(),o!==g)return;if(_!==z()||r.value==="bxp"&&!n.value)throw new C("unavailable");const L=URL.createObjectURL(b),q=document.createElement("a");q.href=L,q.download="aidot-scenario-"+T.value+"-"+r.value+".zip",q.click(),setTimeout(()=>URL.revokeObjectURL(L),1e3)}catch(s){o===g&&(h.value=M(s))}finally{o===g&&(w.value=!1)}}async function i(){if(!(!k.value||_!==z()))try{await navigator.clipboard.writeText(k.value.content),j.value=e(...v.msgCopied)}catch{j.value=e(...v.msgCopyUnavailable)}}return(o,s)=>(N(),U(Q,null,[p("button",{type:"button",class:be(["btn btn-sm btn-outline-primary text-nowrap",{"me-1":t.compact}]),"data-testid":"scenario-client","aria-label":x.value,title:x.value,disabled:t.disabled,onClick:H},[s[4]||(s[4]=p("i",{class:"bi bi-code-slash","aria-hidden":"true"},null,-1)),t.compact?Y("",!0):(N(),U("span",Ye,A(x.value),1))],10,He),ye(ke,{open:y.value,title:x.value,icon:"bi-code-slash",size:"lg",onClose:F},{footer:re(()=>[p("button",{type:"button",class:"btn btn-sm btn-outline-secondary",onClick:F},A(e(...E(v).msgClose)),1),p("button",{type:"button",class:"btn btn-sm btn-primary",disabled:!l.value,onClick:G,"data-testid":"scenario-zip"},[s[11]||(s[11]=p("i",{class:"bi bi-download me-1","aria-hidden":"true"},null,-1)),J(A(e(...E(v).msgProjectZIP)),1)],8,ut)]),default:re(()=>{var S;return[p("div",We,[p("label",null,[J(A(e(...E(v).msgFramework))+" ",1),W(p("select",{"onUpdate:modelValue":s[0]||(s[0]=b=>T.value=b),disabled:m.value||w.value||!E(P),class:"form-select form-select-sm","data-testid":"scenario-framework",onChange:D},[...s[5]||(s[5]=[p("option",{value:"vue"},"Vue 3",-1),p("option",{value:"react"},"React",-1)])],40,Ke),[[K,T.value]])]),p("label",null,[J(A(e(...E(v).msgTransport))+" ",1),W(p("select",{"onUpdate:modelValue":s[1]||(s[1]=b=>r.value=b),disabled:!n.value&&r.value!=="bxp"||m.value||w.value||!E(P),class:"form-select form-select-sm","data-testid":"scenario-transport",onChange:D},[s[6]||(s[6]=p("option",{value:"http"},"HTTP / HTTPS",-1)),n.value||r.value==="bxp"?(N(),U("option",{key:0,disabled:!n.value,value:"bxp"},"BXP · Enterprise",8,et)):Y("",!0)],40,Qe),[[K,r.value]])])]),m.value?(N(),U("p",tt,A(e(...E(v).msgPreparingFiles)),1)):h.value?(N(),U("div",st,A(h.value),1)):I.value?(N(),U(Q,{key:2},[p("div",nt,[p("strong",null,A(e(...E(v).msgRequests))+" "+A(I.value.steps.length)+" · "+A(e(...E(v).msgRuntimeInputs))+" "+A(I.value.inputs.length),1),p("span",null,A(e(...E(v).msgTheDownloadExcludesInputValuesAndCredentials)),1)]),p("div",at,[W(p("select",{"onUpdate:modelValue":s[2]||(s[2]=b=>d.value=b),"aria-label":e(...E(v).msgPreviewFile),onChange:s[3]||(s[3]=b=>j.value=""),class:"form-select form-select-sm"},[(N(!0),U(Q,null,we(f.value,b=>(N(),U("option",{key:b.path,value:b.path},A(b.path),9,ot))),128))],40,rt),[[K,d.value]]),p("button",{type:"button",class:"btn btn-sm btn-outline-secondary text-nowrap",onClick:i},[s[7]||(s[7]=p("i",{class:"bi bi-copy me-1","aria-hidden":"true"},null,-1)),J(A(j.value||e(...E(v).msgCopy)),1)])]),p("pre",it,[p("code",null,A((S=k.value)==null?void 0:S.content),1)]),p("div",lt,[J(A(e(...E(v).msgExtractTheZIPAndCheckTheTestServer))+" ",1),s[8]||(s[8]=p("code",null,"npm install",-1)),s[9]||(s[9]=J(" → ",-1)),s[10]||(s[10]=p("code",null,"npm run dev",-1))])],64)):Y("",!0)]}),_:1},8,["open","title"])],64))}},xt=je(ct,[["__scopeId","data-v-c6c6be3b"]]);export{xt as S,bt as d,yt as e,se as g,wt as i,gt as l,Oe as s};
