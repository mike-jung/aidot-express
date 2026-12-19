import{u as U,j as K,E as V,p as H,d as T,e as E,g as u,t as _,c as S,H as I,i as C,a5 as G,l as q,A as R}from"./index-dK-kK9dh.js";import{q as X,U as Y,P as Q,Q as Z,D as J,T as ee,o as te,t as ie,X as A,V as re}from"./previewRuntimes-BsE4zDAA.js";import{_ as ae}from"./_plugin-vue_export-helper-DlAUqK2U.js";const ne={brand:"#164ba8",background:"#f3f6fb",surface:"#ffffff",text:"#142848",radius:12};function oe(t){const i={...ne};for(const a of["brand","background","surface","text"]){const e=t==null?void 0:t[a];typeof e=="string"&&/^#[a-f0-9]{6}$/i.test(e)&&(i[a]=e)}return Number.isInteger(t==null?void 0:t.radius)&&(i.radius=Math.max(0,Math.min(32,t.radius))),i}function W(t){const[i,a,e]=t.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return i*.2126+a*.7152+e*.0722}function ze(t,i){const a=[W(t),W(i)].sort((e,n)=>e-n);return(a[1]+.05)/(a[0]+.05)}function se(t){if(!(t!=null&&t.brand))return"";const{brand:i,background:a,surface:e,text:n,radius:r}=oe(t),l=W(i)>.179?"#000":"#fff";return`
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${i};
  --bs-body-color: ${n};
  --bs-body-bg: ${e};
  --bs-border-radius: ${r}px;
}
body, .app-main, main { background-color: ${a} !important; color: ${n}; }
.card, .list-group-item { background-color: ${e}; color: ${n}; border-radius: ${r}px; }
.btn-primary {
  --bs-btn-bg: ${i};
  --bs-btn-border-color: ${i};
  --bs-btn-color: ${l};
  --bs-btn-hover-bg: color-mix(in srgb, ${i} 88%, ${l==="#fff"?"black":"white"});
  --bs-btn-hover-color: ${l};
  --bs-btn-hover-border-color: ${i};
}
`}const le="/public/vendor/vue.esm-browser.prod.js",de="/public/vendor/bootstrap.min.css",pe=new Set(["top-nav","top-and-side","hero-landing"]),ce=new Set(["sidebar-left","sidebar-dark","sidebar-both","top-and-side"]),ue=new Set(["split-panel","card-grid"]);function L(t){return pe.has(t)}function be(t){return ce.has(t)}function fe(t){return!ue.has(t==null?void 0:t.kind)}function me({project:t,authToken:i=""}={}){var x,w,$,D,O,B,M,z;if(!t)return we("프로젝트 정보가 없습니다");const a=i?`<script>window.__previewToken=${JSON.stringify(String(i)).replaceAll("<","\\u003c")};<\/script>`:"",e=he(t.layout),n=(t.screens||[]).filter(o=>o&&o.kind==="composite"),r=[];for(const o of n){const c=[],v=[];for(const y of o.rows||[]){const j=[];for(let k=0;k<(y.widgets||[]).length;k++){const N=y.widgets[k],F=X(y,k);let P=null;const h=Y(N,n);(h==null?void 0:h.type)==="endpoint"&&h.path&&(P=`ep_${String(N.id).replace(/[^a-zA-Z0-9_]/g,"_")}`,c.push({name:P,method:h.method||"GET",path:h.path,resultKey:h.resultKey||null})),j.push({widget:N,width:F,endpointVar:P})}v.push({row:y,widgets:j})}r.push({screen:o,rowDescriptors:v,endpointVars:c})}let l=Array.isArray((x=e.sidebar)==null?void 0:x.items)?e.sidebar.items:[];l.length?l=l.map(o=>{const c=n.find(v=>v.path===o.path);return{...o,screenId:(c==null?void 0:c.id)||null}}):l=n.map(o=>({label:o.title||"무제",path:o.path||`/screen-${o.id}`,icon:"bi-file-earmark",screenId:o.id}));const d=[],b=new Set;for(const{endpointVars:o}of r)for(const c of o){if(b.has(c.name))continue;b.add(c.name);const v={method:c.method,path:c.path};c.resultKey&&(v.resultKey=c.resultKey),d.push(`const ${c.name} = ${JSON.stringify(v).replaceAll("<","\\u003c")};`)}const f=JSON.stringify(l.map(o=>({label:o.label,path:o.path,icon:o.icon||"",screenId:o.screenId}))),p=r.map(o=>ge(o)).join(`
`),s=((w=n[0])==null?void 0:w.id)||null,m=(($=l[0])==null?void 0:$.path)||"/";return`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${g(t.name||"Preview")}</title>
<link rel="stylesheet" href="${de}" />
<style>
${$e}
${Q}
${xe(e)}
${se((D=t.config)==null?void 0:D.theme)}
</style>
</head>
<body>
<div id="app"></div>
${a}
<script type="module">
import { createApp, ref, computed, reactive, inject, provide, watch, onMounted, h } from '${le}';

// ---- Widget components ----
${Z}
${J(t)?ee+`
WIDGETS.FileTransferWidget=FileTransferWidget;`:""}

// ---- Endpoint definitions (전역 공유) ----
${d.join(`
`)}

// ---- 메뉴 / 화면 라우팅 (간이 SPA) ----
const MENU = ${f.replaceAll("<","\\u003c")};
/* ★ v1.9.2 — 화면 id → 정보. 메뉴에는 없는 화면(수정 화면 등)으로도 이동해야 하므로
   MENU 가 아니라 전체 화면 목록으로 만든다. */
const SCREEN_INDEX = ${JSON.stringify(Object.fromEntries(n.map(o=>[o.id,{id:o.id,title:o.title||o.id,path:o.path||""}]))).replaceAll("<","\\u003c")};
const currentScreenId = ref(${JSON.stringify(s).replaceAll("<","\\u003c")});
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
      ${d.map(o=>{var c;return(c=o.match(/const (\w+)/))==null?void 0:c[1]}).filter(Boolean).join(`,
      `)}
    };
  },
  template: \`
    <div class="app-shell layout-kind-${e.kind}">
      <!-- 상단 네비 (kind: top-nav / top-and-side / hero-landing) -->
      <header v-if="${L(e.kind)}" class="app-topbar">
        <div class="header-title">${g(((O=e.title)==null?void 0:O.text)||"")}</div>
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
          ${e.kind!=="top-and-side"?`<div class="sidebar-brand">${g(((B=e.title)==null?void 0:B.text)||t.name||"App")}</div>`:""}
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
            <div class="header-title">${g(((M=e.title)==null?void 0:M.text)||"")}</div>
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
${p.replaceAll("\\","\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${")}
            <div v-if="!currentScreenId" class="text-center text-muted py-5">
              ${fe(e)?"사이드바에서":""}화면을 선택하세요.
            </div>
          </main>
        </div>

        <!-- 우 사이드바 (kind: sidebar-right) -->
        <aside v-if="${e.kind==="sidebar-right"}" class="app-sidebar app-sidebar-right">
          <div class="sidebar-brand">${g(((z=e.title)==null?void 0:z.text)||t.name||"App")}</div>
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
</html>`}function ge({screen:t,rowDescriptors:i,endpointVars:a}){const e=[],n="'"+String(t.id).replace(/'/g,"\\'")+"'";if(e.push(`          <div v-if="currentScreenId === ${n}" class="composite-view">`),t.header&&t.header.kind!=="none"){const r=g(t.header.title||t.title||""),l=g(t.header.subtitle||"");e.push('            <div class="composite-header">'),e.push(`              <h2 class="composite-title">${r}</h2>`),l&&e.push(`              <div class="composite-subtitle">${l}</div>`),e.push("            </div>")}for(const{row:r,widgets:l}of i){const d=r.style||{},b=te(d.gap);e.push(`            <div class="row" style="${b}">`);for(const{widget:f,width:p,endpointVar:s}of l)e.push(`              <div class="${p}">`),e.push(`                ${ve(f,s)}`),e.push("              </div>");e.push("            </div>")}return e.push("          </div>"),e.join(`
`)}function ve(t,i){if(t.kind==="fileTransfer")return ie(t);const a=t.title||"",e=t.config||{},n=t.source,r=f=>`"${String(f).replace(/"/g,"&quot;")}"`,l=i&&(n==null?void 0:n.type)==="endpoint",d=n&&n.resultKey?`result-key=${r(n.resultKey)}`:"",b=t.id?`widget-id=${r(t.id)}`:"";switch(t.kind){case"button":case"chart":case"calendar":case"progress":case"image":case"search":case"timeline":case"markdown":return re(t,i);case"stat":return l?`<StatWidget label=${r(a)} :endpoint="${i}" ${d} format=${r(e.format||"number")} color=${r(e.color||"primary")} ${b} />`:`<StatWidget label=${r(a)} :value="null" format=${r(e.format||"number")} color=${r(e.color||"primary")} />`;case"list":return l?`<ListWidget title=${r(a)} :endpoint="${i}" ${d} :max-rows="${Number(e.maxRows)||20}" ${b}${A(t)} />`:`<ListWidget title=${r(a)} :rows="[]" :max-rows="${Number(e.maxRows)||5}"${A(t)} />`;case"listPaged":return l?`<ListPagedWidget title=${r(a)} :endpoint="${i}" ${d} :per-page="${Number(e.perPage)||10}" ${b}${A(t)} />`:`<ListPagedWidget title=${r(a)} :endpoint="null" :per-page="${Number(e.perPage)||10}" />`;case"detail":return l?`<DetailWidget title=${r(a)} :endpoint="${i}" ${d} ${b} />`:`<DetailWidget title=${r(a)} :record="null" />`;case"text":return l?`<TextWidget label=${r(a)} :endpoint="${i}" ${d} format=${r(e.format||"auto")} ${b} />`:`<TextWidget label=${r(a)} :value="null" format=${r(e.format||"auto")} />`;case"queryForm":{const f=JSON.stringify(e.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),p=e.submitLabel||"조회",s=e.targetWidgetId||"",m=e.endpointHint?`endpoint-hint=${r(e.endpointHint)}`:"";return`<QueryFormWidget title=${r(a)} :fields='${f}' submit-label=${r(p)} target-widget-id=${r(s)} ${m} />`}case"form":case"formDialog":{const f=JSON.stringify(e.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),p=e.buttonLabel||"실행",s=e.buttonVariant||"primary",m=e.dialogTitle||a||p,x=!!e.confirmBeforeSubmit,w=e.refreshTargetWidgetId||"",$=l?`:endpoint="${i}"`:"";return`<FormDialogWidget :inline="${t.kind==="form"}" title=${r(a)} ${$} button-label=${r(p)} button-variant=${r(s)} dialog-title=${r(m)} :fields='${f}' :confirm-before-submit="${x}" refresh-target-widget-id=${r(w)} />`}default:return`<!-- unknown widget kind: ${t.kind} -->`}}function he(t){var a,e,n,r,l,d,b,f,p,s,m;const i=t||{};return{kind:i.kind||"sidebar-left",title:{text:((a=i.title)==null?void 0:a.text)||"",bgColor:((e=i.title)==null?void 0:e.bgColor)||"#ffffff",fgColor:((n=i.title)==null?void 0:n.fgColor)||"#0f172a",height:Number((r=i.title)==null?void 0:r.height)||60,...i.title},sidebar:{items:Array.isArray((l=i.sidebar)==null?void 0:l.items)?i.sidebar.items:[],bgColor:((d=i.sidebar)==null?void 0:d.bgColor)||"#1e2a3a",fgColor:((b=i.sidebar)==null?void 0:b.fgColor)||"#cfd6de",width:Number((f=i.sidebar)==null?void 0:f.width)||220,activeBg:((p=i.sidebar)==null?void 0:p.activeBg)||"#0d6efd",...i.sidebar},mainArea:{bgColor:((s=i.mainArea)==null?void 0:s.bgColor)||"#f5f7fa",padding:Number((m=i.mainArea)==null?void 0:m.padding)||16,...i.mainArea}}}function xe(t){const i=t.title,a=t.sidebar,e=t.mainArea;return`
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
  width: ${a.width}px;
  flex-shrink: 0;
  background: ${a.bgColor};
  color: ${a.fgColor};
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
  color: ${a.fgColor};
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}
.sidebar-item:hover { background: rgba(255, 255, 255, 0.05); }
.sidebar-item.active { background: ${a.activeBg}; color: #fff; }
.sidebar-item i { width: 16px; text-align: center; font-size: 14px; }

/* ────────── 우측 보조 패널 (sidebar-both 전용) ────────── */
.app-aux-panel {
  width: ${Math.round(a.width*.6)}px;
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
  height: ${i.height}px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: ${i.bgColor};
  color: ${i.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
}
.header-title { font-weight: 600; font-size: 16px; }

/* ────────── 상단 네비 막대 (top-kind 전용) ────────── */
.app-topbar {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: ${i.height}px;
  background: ${i.bgColor};
  color: ${i.fgColor};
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
`}function g(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function we(t){return`<!DOCTYPE html><html><body style="padding:32px;font-family:sans-serif;color:#b91c1c">${g(t)}</body></html>`}const $e=`
* { box-sizing: border-box; }
body { margin: 0; }
`,ye={class:"whole-app-preview"},ke={class:"preview-toolbar"},_e={class:"d-flex align-items-center gap-2 flex-grow-1"},Se={class:"fw-semibold"},Ie={class:"text-secondary small"},Ne={class:"btn-group btn-group-sm",role:"group"},Pe={key:0,class:"empty-state"},Te={class:"mb-2"},Ee={class:"small text-secondary"},Ce=["srcdoc","sandbox"],Ae=400,We={__name:"WholeAppPreview",props:{project:{type:Object,required:!0}},setup(t){const{t:i}=q(),a=U(),e=t,n=K(e.project);let r=null;V(()=>e.project,p=>{r&&clearTimeout(r),r=setTimeout(()=>{n.value=p,r=null},Ae)},{deep:!0}),H(()=>{r&&clearTimeout(r)});const l=R(()=>{try{return me({project:n.value,authToken:a.accessToken||""})}catch(p){return`<!DOCTYPE html><html><body style="padding:32px;font-family:monospace;color:#b91c1c">Preview 빌드 오류:<br>${String(p.message||p).replace(/</g,"&lt;")}</body></html>`}}),d=K("desktop"),b={desktop:"100%",tablet:"1024px",mobile:"375px"},f=R(()=>{var p;return(((p=e.project)==null?void 0:p.screens)||[]).filter(s=>s.kind==="composite").length});return(p,s)=>(T(),E("div",ye,[u("div",ke,[u("div",_e,[s[3]||(s[3]=u("i",{class:"bi bi-app-indicator"},null,-1)),u("span",Se,_(t.project.name||"전체 앱 미리보기"),1),u("span",Ie,"· "+_(S(i)("designer.screenCount").replace("{n}",f.value)),1)]),u("div",Ne,[u("button",{class:I(["btn",d.value==="desktop"?"btn-primary":"btn-outline-secondary"]),onClick:s[0]||(s[0]=m=>d.value="desktop")},[...s[4]||(s[4]=[u("i",{class:"bi bi-laptop"},null,-1),C(" Desktop ",-1)])],2),u("button",{class:I(["btn",d.value==="tablet"?"btn-primary":"btn-outline-secondary"]),onClick:s[1]||(s[1]=m=>d.value="tablet")},[...s[5]||(s[5]=[u("i",{class:"bi bi-tablet"},null,-1),C(" Tablet ",-1)])],2),u("button",{class:I(["btn",d.value==="mobile"?"btn-primary":"btn-outline-secondary"]),onClick:s[2]||(s[2]=m=>d.value="mobile")},[...s[6]||(s[6]=[u("i",{class:"bi bi-phone"},null,-1),C(" Mobile ",-1)])],2)])]),f.value?(T(),E("div",{key:1,class:I(["preview-frame-wrap","viewport-"+d.value])},[u("iframe",{class:"preview-iframe",style:G({width:b[d.value]}),srcdoc:l.value,sandbox:S(J)(n.value)?"allow-scripts allow-same-origin allow-downloads":"allow-scripts allow-same-origin",referrerpolicy:"no-referrer"},null,12,Ce)],2)):(T(),E("div",Pe,[s[7]||(s[7]=u("i",{class:"bi bi-easel2 fs-1 d-block mb-2 opacity-50"},null,-1)),u("div",Te,_(S(i)("designer.noScreensYet")),1),u("div",Ee,_(S(i)("designer.addScreenHint")),1)]))]))}},De=ae(We,[["__scopeId","data-v-dd3bafc3"]]),je=Object.freeze(Object.defineProperty({__proto__:null,default:De},Symbol.toStringTag,{value:"Module"}));export{De as W,je as a,ze as c,W as i,oe as r,se as t};
