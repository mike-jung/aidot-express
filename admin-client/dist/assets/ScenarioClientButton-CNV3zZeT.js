var te=Object.freeze,de=Object.defineProperty;var ne=(t,a)=>te(de(t,"raw",{value:te(a||t.slice())}));import{k as F,n as fe,p as me,E as ve,d as O,e as N,g as u,t as S,f as X,H as he,x as be,M as se,i as z,h as G,y as Y,c as ae,F as W,r as ye,A as Z,R as B,aw as re,j as U,ah as oe,_ as ge}from"./index-DdLNRriP.js";import{_ as we}from"./BaseModal-CfGzJRk3.js";import{t as xe,a as ke,g as Se,b as Ae,c as Ee}from"./commonGen-SLRCN8PH.js";import{_ as _e}from"./_plugin-vue_export-helper-DlAUqK2U.js";const ce="scenario::__index",ie="scenario::__migrated";function Te(){try{return JSON.parse(localStorage.getItem(ce)||"[]")}catch{return[]}}async function je(){if(typeof localStorage>"u")return{moved:0};if(localStorage.getItem(ie))return{moved:0};const t=Te();let a=0;for(const e of t){let c=null;try{c=JSON.parse(localStorage.getItem(`scenario::${e.id}`)||"null")}catch{}if(!(!c||!Array.isArray(c.steps)))try{await F.put(`/api/admin/scenarios/${encodeURIComponent(c.id||"new")}`,{...c,migratedFrom:"localStorage"}),localStorage.removeItem(`scenario::${e.id}`),a++}catch{return{moved:a,partial:!0}}}return localStorage.removeItem(ce),localStorage.setItem(ie,String(Date.now())),{moved:a}}async function dt(){var a;return await je(),((a=(await F.get("/api/admin/scenarios")).data)==null?void 0:a.data)||[]}async function ee(t){var a,e;try{return((a=(await F.get(`/api/admin/scenarios/${encodeURIComponent(t)}`)).data)==null?void 0:a.data)||null}catch(c){if(((e=c==null?void 0:c.response)==null?void 0:e.status)===404)return null;throw c}}async function Ce(t){var e;return(e=(await F.put(`/api/admin/scenarios/${encodeURIComponent(t.id||"new")}`,t)).data)==null?void 0:e.data}async function ft(t){await F.delete(`/api/admin/scenarios/${encodeURIComponent(t)}`)}async function mt(t){const a=await ee(t);return a?JSON.stringify(a,null,2):null}async function vt(t){const a=JSON.parse(t);if(!a||!Array.isArray(a.steps))throw new Error("시나리오 형식이 아닙니다 (steps 배열이 필요)");const e=a.id?await ee(a.id):null,{id:c,...h}=a;return Ce(e?{...h,name:`${h.name||"시나리오"} (가져옴)`}:{...h,id:c})}const Pe=/^[a-zA-Z_$][\w$.-]{0,79}$/,ue=/(?:^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/,Ie=/^\$\{([a-zA-Z_$][\w$.]*)\}$/,Re=/"(?:[^"\\]|\\.)*"|\$\{([a-zA-Z_$][\w$.]*)\}/g,$e=/auth|cookie|credential|token|secret|password|(?:-|^)key$|session|csrf|xsrf|^proxy-|^sec-|^origin$|^host$|^referer$|^content-(length|type)$|^connection$|^upgrade$/i,Oe=new Set(["exists","notEmpty","empty","eq","ne","contains","gt","lt","matches"]),Ne=new Set(["GET","POST","PUT","PATCH","DELETE"]),Ue=t=>Pe.test(t)&&!ue.test(t),Le=t=>/^[a-zA-Z_$][\w$]*(?:\.[a-zA-Z_$][\w$]*|\[\d{1,7}\])*$/.test(t)&&!ue.test(t)&&t.length<256;class E extends Error{constructor(a,e){super(a),this.code=a,this.step=e}}function Q(t){return t.replace(/\/$/,"").split("/").slice(1)}function Ve(t,a,e,c){if(!Ne.has(a)||!e.startsWith("/api/")||/[?#\\]/.test(e))throw new E("route",c);const h=Q(e),A=t.filter(o=>!o.isAdmin&&o.method===a&&typeof o.fullPath=="string").map(o=>Q(o.fullPath)).filter(o=>{var m;return o.length===h.length&&o[0]==="api"&&((m=o[1])==null?void 0:m.toLowerCase())!=="admin"&&o.every((p,d)=>/^:[A-Za-z_]\w*$/.test(p)?!!h[d]:/^[a-zA-Z0-9_-]+$/.test(p)&&p===h[d])}).sort((o,m)=>o.filter(p=>p.startsWith(":")).length-m.filter(p=>p.startsWith(":")).length);if(!A.length)throw new E("route",c);return A[0]}function Fe(t,a){if(!Array.isArray(t==null?void 0:t.steps)||!t.steps.length)throw new E("empty");const e=[],c=new Map,h=new Map;let A=0,o=0,m=0;const p=s=>{if(!Ue(s))throw new E("key",o);return s},d=s=>{if(!Le(s))throw new E("key",o);return s};function y(s,g,w="string"){var _;const l=typeof s=="string"?(_=Ie.exec(s))==null?void 0:_[1]:void 0;if(l&&h.has(l))return{from:h.get(l)};if(l!=null&&l.includes(".")){const[R,...T]=l.split(".");if(h.has(R))return{from:h.get(R),path:d(T.join("."))}}if(l&&c.has(l))return{input:c.get(l),kind:w};const f="v"+(e.length+1),x=/password|passwd|pwd|token|secret|auth|credential|session|cookie|api[-_]?key/i.test(g);return e.push({key:f,label:o+" · "+g,kind:w,mask:x}),l&&c.set(l,f),{input:f,kind:w}}function b(s,g,w){return Array.isArray(s)?{array:s.map((l,f)=>b(l,g+"["+f+"]",w))}:s&&typeof s=="object"?{entries:Object.entries(s).map(([l,f])=>[p(l),b(f,g+"."+l,w)])}:s===null?{null:!0}:y(s,g,w.has(s)?"json":typeof s)}function j(s){const g=new Set,w=s.replace(Re,(f,x)=>x?(g.add(f),JSON.stringify(f)):f);let l;try{l=JSON.parse(w)}catch{throw new E("json",o)}return b(l,"body",g)}const P=t.steps.map((s,g)=>{var M;o=g+1;const w=String(s.method||"GET").toUpperCase(),l=String(s.fullPath||""),f=Ve(a,w,l,o),x=Q(l),_=f.map((i,r)=>i.startsWith(":")?y(x[r]===i?"${"+i.slice(1)+"}":x[r],i):null),R=(s.queryParams||[]).filter(i=>i.key).map(i=>[p(i.key),y(i.value,"query."+i.key)]),T=new Map;for(const[i,r]of[...Object.entries(t.defaultHeaders||{}),...(s.headers||[]).map(n=>[n.key,n.value])])if(i){if($e.test(i)){A++;continue}T.set(p(i).toLowerCase(),r)}const J=[...T].map(([i,r])=>[i,y(r,"header."+i)]),D=["POST","PUT","PATCH"].includes(w)&&((M=s.body)!=null&&M.trim())?j(s.body):null,L=String(s.expectStatus||"2xx").trim()||"2xx";if(!/^[1-5](?:\d\d|xx)(?:\s*,\s*[1-5](?:\d\d|xx))*$/i.test(L))throw new E("status",o);const H=(s.extractions||[]).filter(i=>i.varName&&i.jsonPath).map(i=>{const r="result"+ ++m;return h.set(p(i.varName),r),[r,d(i.jsonPath)]}),q=(s.assertions||[]).filter(i=>i.path).map(i=>{const r=i.op||"exists";if(!Oe.has(r))throw new E("key",o);const n=d(i.path),k=["exists","notEmpty","empty"].includes(r)?null:y(i.value,"check."+n);return{path:n,op:r,expected:k}});return{method:w,path:"/"+f.join("/"),pathFields:_,query:R,headers:J,data:D,expectStatus:L,extracts:H,assertions:q,stopOnFailure:s.stopOnFailure!==!1,delayMs:Math.min(6e4,Math.max(0,Number(s.delayMs)||0))}});return{inputs:e,steps:P,omittedHeaders:A}}var le;const qe=String.raw(le||(le=ne([`<script setup>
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
`]))),ze=String.raw`import { useEffect, useRef, useState } from 'react';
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
`,Be=String.raw`* { box-sizing: border-box; }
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
`,Je=String.raw`import api from './api/axios.js';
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
`,C=(t,a)=>({path:t,content:a}),K=(t,a)=>C(t,JSON.stringify(a,null,2)+`
`);function De({scenario:t,routes:a,config:e,bxpSdk:c,enterprise:h=!1},A="ko"){const o=Fe(t,a),m=(e==null?void 0:e.clientFramework)==="react",p=(e==null?void 0:e.apiTransport)==="bxp";if(p&&(!h||!c))throw new E("unavailable");const d=m?"react":"vue",y={config:{clientFramework:d,apiTransport:p?"bxp":"http"}};p&&(y.bxpSdk=c);const b=(l,f)=>A==="ko"?l:f,j=(m?"React":"Vue 3")+" · "+(p?"BXP":"HTTP"),P=o.steps.some(l=>l.method!=="GET"),s={stack:j,title:b("API 시나리오 실행","Run API scenario"),note:P?b("등록·수정·삭제 요청이 포함되어 있습니다. 시험 서버에서만 실행하세요.","This scenario can change records. Use a test server."):b("연결할 시험 서버는 .env 파일에서 지정합니다.","Configure the test server in .env."),send:b("순서대로 실행","Run steps"),cancel:b("중지","Stop"),pass:b("통과","passed"),fail:b("실패","failed")},g=m?"main.jsx":"main.js";return[K("package.json",{name:"aidot-scenario-"+d,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{axios:"1.22.0",...m?{react:"19.3.1","react-dom":"19.3.1"}:{vue:"3.5.47"}},devDependencies:{vite:"8.4.2",["@vitejs/plugin-"+d]:m?"6.3.1":"6.1.1"}}),C("index.html",`<!doctype html>
<html lang="${A==="ko"?"ko":"en"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${s.title}</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/${g}"><\/script>
</body>
</html>
`),C("vite.config.js",`import { fileURLToPath } from 'node:url';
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
${xe(y)}        '/api': { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`),C(".gitignore",`node_modules/
dist/
.env.local
*.log
`),C(".env",`VITE_API_PROXY_TARGET=https://127.0.0.1:7901
VITE_API_BASE_URL=/api
VITE_API_TIMEOUT=15000
`+ke(y)),C("src/"+g,m?`import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('app')).render(<App />);
`:`import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
`),C(m?"src/App.jsx":"src/App.vue",m?ze:qe),C("src/style.css",Be),K("src/labels.json",s),K("src/steps.json",o),C("src/run.js",Je),Se(y),...Ae(y),C("README.md","# Aidot Express · "+j+`

`+b("1. Node.js 24 LTS를 준비하고 이 폴더에서 `npm install`을 실행합니다.\n2. `.env`의 `VITE_API_PROXY_TARGET`을 시험 서버 주소로 바꿉니다. 사설 인증서를 쓰면 Node 실행 전 `NODE_EXTRA_CA_CERTS`에 해당 CA 인증서 경로를 지정하세요.\n3. `npm run dev`를 실행하고 표시된 주소를 엽니다. 단계 번호와 필드명에 맞춰 시험값을 입력한 후 실행합니다. JSON 입력값은 문자열이면 큰따옴표로 감쌉니다.\n\n`src/steps.json`은 요청 순서, 필드, 검증 규칙을 담습니다. `src/run.js`는 앞 단계의 응답에서 값을 꺼내 다음 단계에 전달합니다. 상태 코드와 통과 여부만 표시합니다.\n\n원래 입력값·인증 헤더·쿠키를 복사하지 않습니다. 인증이 필요하면 별도의 시험 계정 인증을 연결하세요. `VITE_*`에는 비밀값을 넣지 마세요. 이미 처리된 데이터는 중지해도 되돌아가지 않습니다.\n","1. Install Node.js 24 LTS and run `npm install` in this folder.\n2. Point `VITE_API_PROXY_TARGET` in `.env` to a test server. For private CAs set `NODE_EXTRA_CA_CERTS` to the CA certificate path before starting Node.\n3. Run `npm run dev`, open the printed address, and enter test values. Use double quotes around strings in JSON fields.\n\n`src/steps.json` describes the steps and checks. `src/run.js` passes extracted values between requests. Only status and test results are displayed.\n\nOriginal inputs, credentials and cookies are not copied. Integrate your own test login if needed. Do not put secrets in `VITE_*`. Cancellation cannot undo changes already made.\n")+Ee(y,A))]}const Me=["aria-label","title","disabled"],Ze={key:0,class:"ms-1"},He={class:"client-config"},Xe=["disabled"],Ge=["disabled"],Ye={key:0,value:"bxp"},We={key:0,role:"status",class:"my-3"},Ke={key:1,role:"alert",class:"alert alert-warning mt-3 mb-0"},Qe={class:"client-note",role:"status"},et={class:"client-select"},tt=["aria-label"],nt=["value"],st={class:"client-code",tabindex:"0"},at={class:"client-guide"},rt=["disabled"],ot={__name:"ScenarioClientButton",props:{scenario:Object,scenarioId:String,catalog:Array,compact:Boolean,disabled:Boolean},setup(t){const a=t,e=(r,n)=>re.value==="ko"?r:n,c=fe(),h=U(!1),A=U("vue"),o=U("http"),m=oe([]),p=U("src/run.js"),d=U(!1),y=U(!1),b=U(""),j=U(""),P=oe(null),s=Z(()=>c.enterpriseActive),g=Z(()=>e("클라이언트 코드","Client code")),w=Z(()=>m.value.find(r=>r.path===p.value)),l=Z(()=>!d.value&&!y.value&&!!m.value.length&&!b.value);let f=null,x=0,_=null,R=[],T;function J(r){const n=e("단계 ","Step ")+r.step+" · ";if(r instanceof E){const k={empty:e("업무 API 단계를 하나 이상 추가하세요.","Add at least one business API step."),route:n+e("등록된 업무 API를 선택하고 쿼리는 별도 입력란에 적어 주세요.","Choose a registered business route. Enter query parameters separately."),status:n+e("기대 상태에 200, 2xx 같은 값을 사용하세요.","Use a status like 200 or 2xx."),json:n+e("요청 본문의 JSON 형식을 확인하세요.","Check the JSON request body."),key:n+e("필드 이름과 추출·검증 경로를 확인하세요.","Check field names, extraction and assertion paths."),unavailable:e("전송 방식 또는 사용 권한이 바뀌었습니다. 창을 다시 열어 주세요.","The edition or permissions changed. Reopen this dialog.")};if(k[r.code])return k[r.code]}return e("코드를 만들 수 없습니다. 로그인과 서버 연결을 확인하세요.","Check your login and server connection before retrying.")}function D(){x++,f==null||f.abort(),f=null,m.value=[],j.value=b.value="",d.value=y.value=!1,P.value=null}function L(){h.value=!1,D(),_=null,R=[]}me(L),ve(s,r=>{!r&&o.value==="bxp"&&(o.value="http",h.value&&q())},{flush:"sync"});async function H(){var n,k;L(),T=B(),h.value=!0,d.value=!0;const r=++x;try{const[v,V]=await Promise.all([a.scenario||ee(a.scenarioId),a.catalog||F.get("/api/admin/routes").then(({data:I})=>I.data.filter($=>!$.isAdmin).flatMap($=>$.routes))]);if(x!==r)return;if(!v||T!==B())throw new E("unavailable");_=v,R=V,A.value=((n=v.config)==null?void 0:n.clientFramework)==="react"?"react":"vue",o.value=s.value&&((k=v.config)==null?void 0:k.apiTransport)==="bxp"?"bxp":"http",p.value="src/run.js",await q()}catch(v){x===r&&(b.value=J(v),d.value=!1)}}async function q(){D();const r=x;d.value=!0;const n=o.value==="bxp";try{if(!_||T!==B())throw new E("unavailable");let k;if(n){if(!s.value)throw new E("unavailable");f=new AbortController;const I=await F.get("/api/admin/screen-wizard/bxp-sdk",{signal:f.signal,timeout:12e3});if(r!==x)return;if(T!==B()||!s.value)throw new E("unavailable");k=I.data.data}const v={clientFramework:A.value,apiTransport:o.value},V=De({scenario:_,routes:R,config:v,enterprise:s.value,bxpSdk:k},re.value);P.value=JSON.parse(V.find(I=>I.path==="src/steps.json").content),m.value=V,w.value||(p.value="src/run.js")}catch(k){x===r&&(b.value=J(k))}finally{x===r&&(d.value=!1)}}async function M(){if(!l.value)return;const r=x;y.value=!0;try{const{default:n}=await ge(async()=>{const{default:$}=await import("./jszip.min-DvbXqdIg.js").then(pe=>pe.j);return{default:$}},[]),k=new n;for(const $ of m.value)k.file($.path,$.content);const v=await k.generateAsync({type:"blob",compression:"DEFLATE"});if(o.value==="bxp"&&await c.load(),r!==x)return;if(T!==B()||o.value==="bxp"&&!s.value)throw new E("unavailable");const V=URL.createObjectURL(v),I=document.createElement("a");I.href=V,I.download="aidot-scenario-"+A.value+"-"+o.value+".zip",I.click(),setTimeout(()=>URL.revokeObjectURL(V),1e3)}catch(n){r===x&&(b.value=J(n))}finally{r===x&&(y.value=!1)}}async function i(){if(!(!w.value||T!==B()))try{await navigator.clipboard.writeText(w.value.content),j.value=e("복사됨","Copied")}catch{j.value=e("복사할 수 없음","Copy unavailable")}}return(r,n)=>(O(),N(W,null,[u("button",{type:"button",class:he(["btn btn-sm btn-outline-primary text-nowrap",{"me-1":t.compact}]),"data-testid":"scenario-client","aria-label":g.value,title:g.value,disabled:t.disabled,onClick:H},[n[4]||(n[4]=u("i",{class:"bi bi-code-slash","aria-hidden":"true"},null,-1)),t.compact?X("",!0):(O(),N("span",Ze,S(g.value),1))],10,Me),be(we,{open:h.value,title:g.value,icon:"bi-code-slash",size:"lg",onClose:L},{footer:se(()=>[u("button",{type:"button",class:"btn btn-sm btn-outline-secondary",onClick:L},S(e("닫기","Close")),1),u("button",{type:"button",class:"btn btn-sm btn-primary",disabled:!l.value,onClick:M,"data-testid":"scenario-zip"},[n[11]||(n[11]=u("i",{class:"bi bi-download me-1","aria-hidden":"true"},null,-1)),z(S(e("프로젝트 ZIP","Project ZIP")),1)],8,rt)]),default:se(()=>{var k;return[u("div",He,[u("label",null,[z(S(e("프레임워크","Framework"))+" ",1),G(u("select",{"onUpdate:modelValue":n[0]||(n[0]=v=>A.value=v),disabled:d.value||y.value||!ae(_),class:"form-select form-select-sm","data-testid":"scenario-framework",onChange:q},[...n[5]||(n[5]=[u("option",{value:"vue"},"Vue 3",-1),u("option",{value:"react"},"React",-1)])],40,Xe),[[Y,A.value]])]),u("label",null,[z(S(e("전송 방식","Transport"))+" ",1),G(u("select",{"onUpdate:modelValue":n[1]||(n[1]=v=>o.value=v),disabled:!s.value||d.value||y.value||!ae(_),class:"form-select form-select-sm","data-testid":"scenario-transport",onChange:q},[n[6]||(n[6]=u("option",{value:"http"},"HTTP / HTTPS",-1)),s.value?(O(),N("option",Ye,"BXP · Enterprise")):X("",!0)],40,Ge),[[Y,o.value]])])]),d.value?(O(),N("p",We,S(e("코드를 준비하고 있습니다.","Preparing files…")),1)):b.value?(O(),N("div",Ke,S(b.value),1)):P.value?(O(),N(W,{key:2},[u("div",Qe,[u("strong",null,S(e("요청","Requests"))+" "+S(P.value.steps.length)+" · "+S(e("실행 시 입력","Runtime inputs"))+" "+S(P.value.inputs.length),1),u("span",null,S(e("입력값과 인증 정보를 제외하고 코드만 내보냅니다.","The download excludes input values and credentials.")),1)]),u("div",et,[G(u("select",{"onUpdate:modelValue":n[2]||(n[2]=v=>p.value=v),"aria-label":e("미리 볼 파일","Preview file"),onChange:n[3]||(n[3]=v=>j.value=""),class:"form-select form-select-sm"},[(O(!0),N(W,null,ye(m.value,v=>(O(),N("option",{key:v.path,value:v.path},S(v.path),9,nt))),128))],40,tt),[[Y,p.value]]),u("button",{type:"button",class:"btn btn-sm btn-outline-secondary text-nowrap",onClick:i},[n[7]||(n[7]=u("i",{class:"bi bi-copy me-1","aria-hidden":"true"},null,-1)),z(S(j.value||e("코드 복사","Copy")),1)])]),u("pre",st,[u("code",null,S((k=w.value)==null?void 0:k.content),1)]),u("div",at,[z(S(e("압축을 푼 뒤 .env에서 시험 서버 주소를 확인하세요.","Extract the ZIP and check the test server in .env."))+" ",1),n[8]||(n[8]=u("code",null,"npm install",-1)),n[9]||(n[9]=z(" → ",-1)),n[10]||(n[10]=u("code",null,"npm run dev",-1))])],64)):X("",!0)]}),_:1},8,["open","title"])],64))}},ht=_e(ot,[["__scopeId","data-v-58377e5f"]]);export{ht as S,ft as d,mt as e,ee as g,vt as i,dt as l,Ce as s};
