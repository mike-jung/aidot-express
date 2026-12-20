import{u as F,j as K,G as V,s as G,d as C,e as E,g as u,t as S,c as I,I as N,i as A,a6 as H,l as q,B as R}from"./index-CFq3XtrI.js";import{q as Y,V as X,Q,T as Z,D as J,U as ee,o as te,t as re,Y as W,X as ae}from"./previewRuntimes-C3-KzJD8.js";import{_ as ie}from"./_plugin-vue_export-helper-DlAUqK2U.js";const ne={brand:"#164ba8",background:"#f3f6fb",surface:"#ffffff",text:"#142848",radius:12};function oe(t){const r={...ne};for(const i of["brand","background","surface","text"]){const e=t==null?void 0:t[i];typeof e=="string"&&/^#[a-f0-9]{6}$/i.test(e)&&(r[i]=e)}return Number.isInteger(t==null?void 0:t.radius)&&(r.radius=Math.max(0,Math.min(32,t.radius))),r}function O(t){const[r,i,e]=t.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return r*.2126+i*.7152+e*.0722}function ze(t,r){const i=[O(t),O(r)].sort((e,n)=>e-n);return(i[1]+.05)/(i[0]+.05)}function se(t){if(!(t!=null&&t.brand))return"";const{brand:r,background:i,surface:e,text:n,radius:a}=oe(t),l=O(r)>.179?"#000":"#fff";return`
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${r};
  --bs-body-color: ${n};
  --bs-body-bg: ${e};
  --bs-border-radius: ${a}px;
}
body, .app-main, main { background-color: ${i} !important; color: ${n}; }
.card, .list-group-item { background-color: ${e}; color: ${n}; border-radius: ${a}px; }
.btn-primary {
  --bs-btn-bg: ${r};
  --bs-btn-border-color: ${r};
  --bs-btn-color: ${l};
  --bs-btn-hover-bg: color-mix(in srgb, ${r} 88%, ${l==="#fff"?"black":"white"});
  --bs-btn-hover-color: ${l};
  --bs-btn-hover-border-color: ${r};
}
`}const le="/public/vendor/vue.esm-browser.prod.js",de="/public/vendor/bootstrap.min.css",pe=new Set(["top-nav","top-and-side","hero-landing"]),ce=new Set(["sidebar-left","sidebar-dark","sidebar-both","top-and-side"]),ue=new Set(["split-panel","card-grid"]);function L(t){return pe.has(t)}function be(t){return ce.has(t)}function fe(t){return!ue.has(t==null?void 0:t.kind)}function me({project:t,authToken:r=""}={}){var x,w,$,y,B,D,M,z;if(!t)return we("프로젝트 정보가 없습니다");const i=r?`<script>window.__previewToken=${JSON.stringify(String(r)).replaceAll("<","\\u003c")};<\/script>`:"",e=he(t.layout),n=(t.screens||[]).filter(s=>s&&s.kind==="composite"),a=[];for(const s of n){const c=[],v=[];for(const k of s.rows||[]){const j=[];for(let _=0;_<(k.widgets||[]).length;_++){const P=k.widgets[_],U=Y(k,_);let T=null;const g=X(P,n);(g==null?void 0:g.type)==="endpoint"&&g.path&&(T=`ep_${String(P.id).replace(/[^a-zA-Z0-9_]/g,"_")}`,c.push({name:T,method:g.method||"GET",path:g.path,streamPath:g.realtime&&g.streamPath,resultKey:g.resultKey||null})),j.push({widget:P,width:U,endpointVar:T})}v.push({row:k,widgets:j})}a.push({screen:s,rowDescriptors:v,endpointVars:c})}let l=Array.isArray((x=e.sidebar)==null?void 0:x.items)?e.sidebar.items:[];l.length?l=l.map(s=>{const c=n.find(v=>v.path===s.path);return{...s,screenId:(c==null?void 0:c.id)||null}}):l=n.map(s=>({label:s.title||"무제",path:s.path||`/screen-${s.id}`,icon:"bi-file-earmark",screenId:s.id}));const p=[],b=new Set;for(const{endpointVars:s}of a)for(const c of s){if(b.has(c.name))continue;b.add(c.name);const v={method:c.method,path:c.path};c.streamPath&&(v.streamPath=c.streamPath),c.resultKey&&(v.resultKey=c.resultKey),p.push(`const ${c.name} = ${JSON.stringify(v).replaceAll("<","\\u003c")};`)}const f=JSON.stringify(l.map(s=>({label:s.label,path:s.path,icon:s.icon||"",screenId:s.screenId}))),d=a.map(s=>ge(s)).join(`
`),o=((w=n[0])==null?void 0:w.id)||null,m=(($=l[0])==null?void 0:$.path)||"/";return`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${h(t.name||"Preview")}</title>
<link rel="stylesheet" href="${de}" />
<style>
${$e}
${Q}
${xe(e)}
${se((y=t.config)==null?void 0:y.theme)}
</style>
</head>
<body>
<div id="app"></div>
${i}
<script type="module">
import { createApp, ref, computed, reactive, inject, provide, watch, onMounted, onBeforeUnmount, h } from '${le}';

// ---- Widget components ----
${Z}
${J(t)?ee+`
WIDGETS.FileTransferWidget=FileTransferWidget;`:""}

// ---- Endpoint definitions (전역 공유) ----
${p.join(`
`)}

// ---- 메뉴 / 화면 라우팅 (간이 SPA) ----
const MENU = ${f.replaceAll("<","\\u003c")};
/* ★ v1.9.2 — 화면 id → 정보. 메뉴에는 없는 화면(수정 화면 등)으로도 이동해야 하므로
   MENU 가 아니라 전체 화면 목록으로 만든다. */
const SCREEN_INDEX = ${JSON.stringify(Object.fromEntries(n.map(s=>[s.id,{id:s.id,title:s.title||s.id,path:s.path||""}]))).replaceAll("<","\\u003c")};
const currentScreenId = ref(${JSON.stringify(o).replaceAll("<","\\u003c")});
const currentPath = ref(${JSON.stringify(m).replaceAll("<","\\u003c")});

function navigate(item) {
  navParams.value = {};
  __previewNav.params = {};
  __previewNav.version++;
  currentScreenId.value = item.screenId;
  currentPath.value = item.path;
}

/* ★ v1.9.2 — 행 클릭으로 화면 이동.
   전체 앱 미리보기는 iframe 안에서 currentScreenId 로 화면을 갈아 끼운다.
   생성 코드처럼 router.push 를 부르면 **콘솔 화면 자체가 이동하므로** 쓰지 않는다.

   ⚠ 뒤로 가기를 함께 넣는다. 없으면 수정 화면으로 넘어간 뒤 갇힌다 —
     메뉴에 없는 화면(수정 화면 등)으로 이동하면 돌아갈 길이 사라진다. */
const navStack = ref([]);
const navParams = ref({});
watch(currentScreenId, () => { screenSearch.value = ''; });

function __previewNavigate(targetScreenId, params, row) {
  const resolved = {};
  for (const [k, v] of Object.entries(params || {})) {
    /* 정규식 리터럴을 쓰지 않는다 — 이 코드는 템플릿 문자열을 거쳐 문서에 새겨지는데,
         그 과정에서 백슬래시가 먹혀 매칭이 어긋난다(실제로 값이 안 풀리고
         'row.id' 문자열이 그대로 넘어갔다). 문자열 조작이면 그 문제가 없다. */
    const sv = String(v);
    resolved[k] = sv.indexOf('row.') === 0 ? (row ?? __previewNav.params)?.[sv.slice(4)] : v;
  }
  const target = SCREEN_INDEX[targetScreenId];
  if (!target) {
    __previewToast("'" + targetScreenId + "' 화면을 찾을 수 없습니다 — 지워졌거나 이름이 바뀌었습니다");
    return;
  }
  navStack.value.push({ screenId: currentScreenId.value, path: currentPath.value, params: navParams.value });
  currentScreenId.value = targetScreenId;
  currentPath.value = target.path || '';
  navParams.value = resolved;
  /* ★ v1.11.7 — 위젯 런타임에 파라미터를 넘긴다. 상세 화면의 GET /api/books/:id 가 여기서 id 를 받는다 */
  if (window.__previewNav) { window.__previewNav.params = resolved; window.__previewNav.version++; }

  const desc = Object.entries(resolved).map(function (e) { return e[0] + ': ' + e[1]; }).join(', ');
  __previewToast('→ ' + (target.title || targetScreenId) + (desc ? ' (' + desc + ')' : ''));
}

function __previewBack() {
  const prev = navStack.value.pop();
  if (!prev) return;
  currentScreenId.value = prev.screenId;
  currentPath.value = prev.path;
  navParams.value = prev.params || {};
  if (window.__previewNav) { window.__previewNav.params = navParams.value; window.__previewNav.version++; }
}

function __previewToast(text) {
  let el = document.getElementById('__preview_toast');
  if (!el) {
    el = document.createElement('div');
    el.id = '__preview_toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);' +
      'background:#1e2129;color:#fff;padding:9px 15px;border-radius:9px;font-size:13px;' +
      'z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.28);max-width:88%;transition:opacity .3s';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = '1';
  clearTimeout(el.__t);
  el.__t = setTimeout(function () { el.style.opacity = '0'; }, 2200);
}
window.__previewNavigate = __previewNavigate;
/* ★ v1.11.7 — 템플릿의 @click="__previewBack()" 는 setup 이 돌려준 값 중 _ 로 시작하는 이름을 못 본다(Vue 예약 접두어)
   → 전역에도 둔다. 예전에는 [← 뒤로] 를 누르면 ReferenceError 로 미리보기가 통째로 죽었다. */
window.__previewBack = __previewBack;

const App = {
  components: WIDGETS,
  setup() {
    // Phase 31 (patch-10): 전역 row context (queryForm ↔ 결과 widget 연결용)
    provide(ROW_CONTEXT_KEY, createRowContext());
    return {
      menu: MENU,
      currentScreenId,
      currentPath,
      navigate,
      __previewNavigate, screenSearch, runButton,
      __previewBack,
      navStack,
      navParams,
      ${p.map(s=>{var c;return(c=s.match(/const (\w+)/))==null?void 0:c[1]}).filter(Boolean).join(`,
      `)}
    };
  },
  template: \`
    <div class="app-shell layout-kind-${e.kind}">
      <!-- 상단 네비 (kind: top-nav / top-and-side / hero-landing) -->
      <header v-if="${L(e.kind)}" class="app-topbar">
        <div class="header-title">${h(((B=e.title)==null?void 0:B.text)||"")}</div>
        <nav class="topnav">
          <button v-for="m in menu" :key="m.path"
                  class="topnav-item"
                  :class="{ active: currentPath === m.path }"
                  @click="navigate(m)">{{ m.label }}</button>
        </nav>
      </header>

      <div class="app-body">
        <!-- 좌 사이드바 (kind: sidebar-left / sidebar-dark / sidebar-both / top-and-side) -->
        <aside v-if="${be(e.kind)}" class="app-sidebar app-sidebar-left">
          ${e.kind!=="top-and-side"?`<div class="sidebar-brand">${h(((D=e.title)==null?void 0:D.text)||t.name||"App")}</div>`:""}
          <nav class="sidebar-nav">
            <button v-for="m in menu" :key="m.path"
                    class="sidebar-item"
                    :class="{ active: currentPath === m.path }"
                    @click="navigate(m)">
              <i v-if="m.icon" :class="'bi ' + m.icon"></i>
              <span>{{ m.label }}</span>
            </button>
          </nav>
        </aside>

        <!-- 메인 (공통) -->
        <div class="app-main">
          <!-- 상단 타이틀 — top-kind 가 아닐 때만 (top-kind 는 header 가 외부에 있음) -->
          <header v-if="${!L(e.kind)}" class="app-header">
            <div class="header-title">${h(((M=e.title)==null?void 0:M.text)||"")}</div>
          </header>
          <main class="app-content ${e.kind==="split-panel"?"is-split":""} ${e.kind==="card-grid"?"is-grid":""}">
            <!-- ★ v1.9.2 — 행 클릭으로 넘어왔을 때만 뜨는 뒤로 가기.
                 수정 화면은 메뉴에 없는 경우가 많아, 없으면 그 화면에 갇힌다. -->
            <div v-if="navStack.length" class="d-flex align-items-center gap-2 mb-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" @click="__previewBack()">
                ← 뒤로
              </button>
              <small class="text-muted" v-if="Object.keys(navParams).length">
                받은 값:
                <code v-for="(v, k) in navParams" :key="k" class="me-1">{{ k }}={{ v }}</code>
              </small>
            </div>
${d.replaceAll("\\","\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${")}
            <div v-if="!currentScreenId" class="text-center text-muted py-5">
              ${fe(e)?"사이드바에서":""}화면을 선택하세요.
            </div>
          </main>
        </div>

        <!-- 우 사이드바 (kind: sidebar-right) -->
        <aside v-if="${e.kind==="sidebar-right"}" class="app-sidebar app-sidebar-right">
          <div class="sidebar-brand">${h(((z=e.title)==null?void 0:z.text)||t.name||"App")}</div>
          <nav class="sidebar-nav">
            <button v-for="m in menu" :key="m.path"
                    class="sidebar-item"
                    :class="{ active: currentPath === m.path }"
                    @click="navigate(m)">
              <i v-if="m.icon" :class="'bi ' + m.icon"></i>
              <span>{{ m.label }}</span>
            </button>
          </nav>
        </aside>

        <!-- 우 보조 패널 (kind: sidebar-both) -->
        <aside v-if="${e.kind==="sidebar-both"}" class="app-aux-panel">
          <div class="aux-title">보조 패널</div>
          <div class="aux-body">알림 · 퀵 액션 영역</div>
        </aside>
      </div>
    </div>
  \`,
};

const app = createApp(App);
app.config.globalProperties.__previewNavigate = __previewNavigate;
app.config.globalProperties.__previewBack = __previewBack;
app.config.errorHandler = (err) => {
  document.getElementById('app').innerHTML =
    '<div style="padding:32px;color:#b91c1c;font-family:monospace;white-space:pre-wrap">' +
    'Preview 오류:<br>' +
    String(err && err.stack || err).replace(/</g, '&lt;') + '</div>';
};
app.mount('#app');
<\/script>
</body>
</html>`}function ge({screen:t,rowDescriptors:r,endpointVars:i}){const e=[],n="'"+String(t.id).replace(/'/g,"\\'")+"'";if(e.push(`          <div v-if="currentScreenId === ${n}" class="composite-view">`),t.header&&t.header.kind!=="none"){const a=h(t.header.title||t.title||""),l=h(t.header.subtitle||"");e.push('            <div class="composite-header">'),e.push(`              <h2 class="composite-title">${a}</h2>`),l&&e.push(`              <div class="composite-subtitle">${l}</div>`),e.push("            </div>")}for(const{row:a,widgets:l}of r){const p=a.style||{},b=te(p.gap);e.push(`            <div class="row" style="${b}">`);for(const{widget:f,width:d,endpointVar:o}of l)e.push(`              <div class="${d}">`),e.push(`                ${ve(f,o)}`),e.push("              </div>");e.push("            </div>")}return e.push("          </div>"),e.join(`
`)}function ve(t,r){if(t.kind==="fileTransfer")return re(t);const i=t.title||"",e=t.config||{},n=t.source,a=d=>`"${String(d).replace(/"/g,"&quot;")}"`,l=r&&(n==null?void 0:n.type)==="endpoint",p=Array.isArray(e.columns)&&e.columns.length?":columns="+a(JSON.stringify(e.columns).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")):"",b=n&&n.resultKey?`result-key=${a(n.resultKey)}`:"",f=t.id?`widget-id=${a(t.id)}`:"";switch(t.kind){case"button":case"chart":case"calendar":case"progress":case"image":case"search":case"timeline":case"markdown":return ae(t,r);case"stat":return l?`<StatWidget label=${a(i)} :endpoint="${r}" ${b} format=${a(e.format||"number")} color=${a(e.color||"primary")} ${f} />`:`<StatWidget label=${a(i)} :value="null" format=${a(e.format||"number")} color=${a(e.color||"primary")} />`;case"list":return l?`<ListWidget title=${a(i)} :endpoint="${r}" ${p} ${b} :max-rows="${Number(e.maxRows)||20}" ${f}${W(t)} />`:`<ListWidget title=${a(i)} :rows="[]" :max-rows="${Number(e.maxRows)||5}"${W(t)} />`;case"listPaged":return l?`<ListPagedWidget title=${a(i)} :endpoint="${r}" ${p} ${b} :per-page="${Number(e.perPage)||10}" ${f}${W(t)} />`:`<ListPagedWidget title=${a(i)} :endpoint="null" :per-page="${Number(e.perPage)||10}" />`;case"detail":return l?`<DetailWidget title=${a(i)} :endpoint="${r}" ${b} ${f} />`:`<DetailWidget title=${a(i)} :record="null" />`;case"text":return l?`<TextWidget label=${a(i)} :endpoint="${r}" ${b} format=${a(e.format||"auto")} ${f} />`:`<TextWidget label=${a(i)} :value="null" format=${a(e.format||"auto")} />`;case"queryForm":{const d=JSON.stringify(e.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),o=e.submitLabel||"조회",m=e.targetWidgetId||"",x=e.endpointHint?`endpoint-hint=${a(e.endpointHint)}`:"";return`<QueryFormWidget title=${a(i)} :fields='${d}' submit-label=${a(o)} target-widget-id=${a(m)} ${x} />`}case"form":case"formDialog":{const d=JSON.stringify(e.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),o=e.buttonLabel||"실행",m=e.buttonVariant||"primary",x=e.dialogTitle||i||o,w=!!e.confirmBeforeSubmit,$=e.refreshTargetWidgetId||"",y=l?`:endpoint="${r}"`:"";return`<FormDialogWidget :inline="${t.kind==="form"}" title=${a(i)} ${y} button-label=${a(o)} button-variant=${a(m)} dialog-title=${a(x)} :fields='${d}' :confirm-before-submit="${w}" refresh-target-widget-id=${a($)} />`}default:return`<!-- unknown widget kind: ${t.kind} -->`}}function he(t){var i,e,n,a,l,p,b,f,d,o,m;const r=t||{};return{kind:r.kind||"sidebar-left",title:{text:((i=r.title)==null?void 0:i.text)||"",bgColor:((e=r.title)==null?void 0:e.bgColor)||"#ffffff",fgColor:((n=r.title)==null?void 0:n.fgColor)||"#0f172a",height:Number((a=r.title)==null?void 0:a.height)||60,...r.title},sidebar:{items:Array.isArray((l=r.sidebar)==null?void 0:l.items)?r.sidebar.items:[],bgColor:((p=r.sidebar)==null?void 0:p.bgColor)||"#1e2a3a",fgColor:((b=r.sidebar)==null?void 0:b.fgColor)||"#cfd6de",width:Number((f=r.sidebar)==null?void 0:f.width)||220,activeBg:((d=r.sidebar)==null?void 0:d.activeBg)||"#0d6efd",...r.sidebar},mainArea:{bgColor:((o=r.mainArea)==null?void 0:o.bgColor)||"#f5f7fa",padding:Number((m=r.mainArea)==null?void 0:m.padding)||16,...r.mainArea}}}function xe(t){const r=t.title,i=t.sidebar,e=t.mainArea;return`
/* ════════════════════════════ 공통 shell ════════════════════════════ */
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans KR', sans-serif;
}
.app-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

/* ────────── 공통 사이드바 ────────── */
.app-sidebar {
  width: ${i.width}px;
  flex-shrink: 0;
  background: ${i.bgColor};
  color: ${i.fgColor};
  display: flex;
  flex-direction: column;
}
.app-sidebar-right { order: 2; }       /* sidebar-right 에서 flex order 로 오른쪽 배치 */

.sidebar-brand {
  padding: 16px 20px;
  font-weight: 700;
  font-size: 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  color: #fff;
}
.sidebar-nav {
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  color: ${i.fgColor};
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}
.sidebar-item:hover { background: rgba(255, 255, 255, 0.05); }
.sidebar-item.active { background: ${i.activeBg}; color: #fff; }
.sidebar-item i { width: 16px; text-align: center; font-size: 14px; }

/* ────────── 우측 보조 패널 (sidebar-both 전용) ────────── */
.app-aux-panel {
  width: ${Math.round(i.width*.6)}px;
  flex-shrink: 0;
  background: #f8fafc;
  border-left: 1px solid #e5e7eb;
  padding: 16px;
  color: #64748b;
  order: 3;
}
.aux-title { font-weight: 600; color: #0f172a; margin-bottom: 8px; }
.aux-body { font-size: 13px; }

/* ────────── 메인 영역 ────────── */
.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  order: 1;
}

/* ────────── 상단 헤더 (좌 사이드바형) ────────── */
.app-header {
  height: ${r.height}px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: ${r.bgColor};
  color: ${r.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
}
.header-title { font-weight: 600; font-size: 16px; }

/* ────────── 상단 네비 막대 (top-kind 전용) ────────── */
.app-topbar {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: ${r.height}px;
  background: ${r.bgColor};
  color: ${r.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
  flex-shrink: 0;
}
.topnav {
  display: flex;
  gap: 4px;
  align-items: center;
}
.topnav-item {
  padding: 6px 14px;
  color: inherit;
  background: none;
  border: none;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
  font-family: inherit;
}
.topnav-item:hover { background: rgba(0,0,0,0.05); }
.topnav-item.active {
  background: rgba(13, 110, 253, 0.12);
  color: #0d6efd;
  font-weight: 600;
}

/* ────────── 메인 콘텐츠 ────────── */
.app-content {
  flex: 1;
  background: ${e.bgColor};
  padding: ${e.padding}px;
  overflow-y: auto;
}
.app-content.is-split {
  display: flex;
  gap: 16px;
  overflow: hidden;
}
.app-content.is-split .composite-view { flex: 1; overflow-y: auto; }
.app-content.is-grid .composite-view {
  max-width: none;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-content: flex-start;
}
.app-content.is-grid .composite-view > .composite-header {
  flex: 0 0 100%;
}
.app-content.is-grid .composite-view > *:not(.composite-header) {
  flex: 1 1 300px;
  max-width: 100%;
}

/* ════════════════════════════ kind-specific 오버라이드 ════════════════════════════ */

/* sidebar-right: app-body 내 flex order 로 메인 왼쪽 + 사이드바 오른쪽 */
.layout-kind-sidebar-right .app-sidebar-right { border-left: 1px solid #e5e7eb; border-right: none; }

/* sidebar-both: 좌 사이드바 + 메인 + 우 aux 순서 */
.layout-kind-sidebar-both .app-sidebar-left { order: 0; }
.layout-kind-sidebar-both .app-main { order: 1; }
.layout-kind-sidebar-both .app-aux-panel { order: 2; }

/* top-and-side: 상단 네비 + 좌 서브메뉴 + 메인 — 좌 사이드바는 상단 헤더 없이 */
.layout-kind-top-and-side .app-sidebar { padding-top: 8px; }

/* hero-landing: 상단 네비 고정 + 메인은 전체 폭 */
.layout-kind-hero-landing .app-topbar {
  background: transparent;
  border-bottom: none;
  position: sticky;
  top: 0;
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, 0.8);
  z-index: 10;
}
.layout-kind-hero-landing .app-content { max-width: none; padding: 0; }
.layout-kind-hero-landing .composite-view { max-width: 1200px; margin: 0 auto; padding: ${e.padding}px; }

/* split-panel: 메인 영역 2분할 (composite-view 내부 구성은 화면이 담당) */
.layout-kind-split-panel .app-content { padding: ${e.padding}px; }

/* card-grid: 메인 영역 그리드는 위의 .app-content.is-grid 규칙이 담당 */

/* ════════════════════════════ composite-view 공통 ════════════════════════════ */
.composite-view {
  max-width: 1400px;
  margin: 0 auto;
}
.composite-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e6ef;
}
.composite-title { margin: 0 0 4px; font-size: 20px; font-weight: 600; color: #0f172a; }
.composite-subtitle { font-size: 13px; color: #64748b; }
`}function h(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function we(t){return`<!DOCTYPE html><html><body style="padding:32px;font-family:sans-serif;color:#b91c1c">${h(t)}</body></html>`}const $e=`
* { box-sizing: border-box; }
body { margin: 0; }
`,ye={class:"whole-app-preview"},ke={class:"preview-toolbar"},_e={class:"d-flex align-items-center gap-2 flex-grow-1"},Se={class:"fw-semibold"},Ie={class:"text-secondary small"},Ne={class:"btn-group btn-group-sm",role:"group"},Pe={key:0,class:"empty-state"},Te={class:"mb-2"},Ce={class:"small text-secondary"},Ee=["srcdoc","sandbox"],Ae=400,We={__name:"WholeAppPreview",props:{project:{type:Object,required:!0}},setup(t){const{t:r}=q(),i=F(),e=t,n=K(e.project);let a=null;V(()=>e.project,d=>{a&&clearTimeout(a),a=setTimeout(()=>{n.value=d,a=null},Ae)},{deep:!0}),G(()=>{a&&clearTimeout(a)});const l=R(()=>{try{return me({project:n.value,authToken:i.accessToken||""})}catch(d){return`<!DOCTYPE html><html><body style="padding:32px;font-family:monospace;color:#b91c1c">Preview 빌드 오류:<br>${String(d.message||d).replace(/</g,"&lt;")}</body></html>`}}),p=K("desktop"),b={desktop:"100%",tablet:"1024px",mobile:"375px"},f=R(()=>{var d;return(((d=e.project)==null?void 0:d.screens)||[]).filter(o=>o.kind==="composite").length});return(d,o)=>(C(),E("div",ye,[u("div",ke,[u("div",_e,[o[3]||(o[3]=u("i",{class:"bi bi-app-indicator"},null,-1)),u("span",Se,S(t.project.name||"전체 앱 미리보기"),1),u("span",Ie,"· "+S(I(r)("designer.screenCount").replace("{n}",f.value)),1)]),u("div",Ne,[u("button",{class:N(["btn",p.value==="desktop"?"btn-primary":"btn-outline-secondary"]),onClick:o[0]||(o[0]=m=>p.value="desktop")},[...o[4]||(o[4]=[u("i",{class:"bi bi-laptop"},null,-1),A(" Desktop ",-1)])],2),u("button",{class:N(["btn",p.value==="tablet"?"btn-primary":"btn-outline-secondary"]),onClick:o[1]||(o[1]=m=>p.value="tablet")},[...o[5]||(o[5]=[u("i",{class:"bi bi-tablet"},null,-1),A(" Tablet ",-1)])],2),u("button",{class:N(["btn",p.value==="mobile"?"btn-primary":"btn-outline-secondary"]),onClick:o[2]||(o[2]=m=>p.value="mobile")},[...o[6]||(o[6]=[u("i",{class:"bi bi-phone"},null,-1),A(" Mobile ",-1)])],2)])]),f.value?(C(),E("div",{key:1,class:N(["preview-frame-wrap","viewport-"+p.value])},[u("iframe",{class:"preview-iframe",style:H({width:b[p.value]}),srcdoc:l.value,sandbox:I(J)(n.value)?"allow-scripts allow-same-origin allow-downloads":"allow-scripts allow-same-origin",referrerpolicy:"no-referrer"},null,12,Ee)],2)):(C(),E("div",Pe,[o[7]||(o[7]=u("i",{class:"bi bi-easel2 fs-1 d-block mb-2 opacity-50"},null,-1)),u("div",Te,S(I(r)("designer.noScreensYet")),1),u("div",Ce,S(I(r)("designer.addScreenHint")),1)]))]))}},Oe=ie(We,[["__scopeId","data-v-dd3bafc3"]]),je=Object.freeze(Object.defineProperty({__proto__:null,default:Oe},Symbol.toStringTag,{value:"Module"}));export{Oe as W,je as a,ze as c,O as i,oe as r,se as t};
