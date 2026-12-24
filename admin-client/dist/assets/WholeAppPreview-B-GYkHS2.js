import{u as V,j as R,G,s as H,d as C,e as E,g as b,t as S,c as I,I as N,i as A,a6 as q,l as Y,B as j}from"./index-B1ACPi2G.js";import{w as X,q as Q,V as Z,Q as ee,T as te,D as F,U as ae,o as re,t as ie,Y as W,X as ne}from"./previewRuntimes-Bs3oJfKR.js";import{_ as oe}from"./_plugin-vue_export-helper-DlAUqK2U.js";const se={brand:"#164ba8",background:"#f3f6fb",surface:"#ffffff",text:"#142848",radius:12};function le(e){const a={...se};for(const n of["brand","background","surface","text"]){const t=e==null?void 0:e[n];typeof t=="string"&&/^#[a-f0-9]{6}$/i.test(t)&&(a[n]=t)}return Number.isInteger(e==null?void 0:e.radius)&&(a.radius=Math.max(0,Math.min(32,e.radius))),a}function O(e){const[a,n,t]=e.slice(1).match(/../g).map(i=>parseInt(i,16)/255).map(i=>i<=.04045?i/12.92:((i+.055)/1.055)**2.4);return a*.2126+n*.7152+t*.0722}function Le(e,a){const n=[O(e),O(a)].sort((t,i)=>t-i);return(n[1]+.05)/(n[0]+.05)}function de(e){if(!(e!=null&&e.brand))return"";const{brand:a,background:n,surface:t,text:i,radius:r}=le(e),s=O(a)>.179?"#000":"#fff";return`
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${a};
  --bs-body-color: ${i};
  --bs-body-bg: ${t};
  --bs-border-radius: ${r}px;
}
body, .app-main, main { background-color: ${n} !important; color: ${i}; }
.card, .list-group-item { background-color: ${t}; color: ${i}; border-radius: ${r}px; }
.btn-primary {
  --bs-btn-bg: ${a};
  --bs-btn-border-color: ${a};
  --bs-btn-color: ${s};
  --bs-btn-hover-bg: color-mix(in srgb, ${a} 88%, ${s==="#fff"?"black":"white"});
  --bs-btn-hover-color: ${s};
  --bs-btn-hover-border-color: ${a};
}
`}const pe="/public/vendor/vue.esm-browser.prod.js",ce="/public/vendor/bootstrap.min.css",ue=new Set(["top-nav","top-and-side","hero-landing"]),be=new Set(["sidebar-left","sidebar-dark","sidebar-both","top-and-side"]),fe=new Set(["split-panel","card-grid"]);function J(e){return ue.has(e)}function me(e){return be.has(e)}function ge(e){return!fe.has(e==null?void 0:e.kind)}function ve({project:e,authToken:a="",lang:n="ko"}={}){var w,$,y,B,D,M,z,K;if(e&&(e=X(e,n)),!e)return ye("프로젝트 정보가 없습니다");const t=a?`<script>window.__previewToken=${JSON.stringify(String(a)).replaceAll("<","\\u003c")};<\/script>`:"",i=we(e.layout),r=(e.screens||[]).filter(o=>o&&o.kind==="composite"),s=[];for(const o of r){const c=[],h=[];for(const k of o.rows||[]){const L=[];for(let _=0;_<(k.widgets||[]).length;_++){const P=k.widgets[_],U=Q(k,_);let T=null;const g=Z(P,r);(g==null?void 0:g.type)==="endpoint"&&g.path&&(T=`ep_${String(P.id).replace(/[^a-zA-Z0-9_]/g,"_")}`,c.push({name:T,method:g.method||"GET",path:g.path,streamPath:g.realtime&&g.streamPath,resultKey:g.resultKey||null})),L.push({widget:P,width:U,endpointVar:T})}h.push({row:k,widgets:L})}s.push({screen:o,rowDescriptors:h,endpointVars:c})}let u=Array.isArray((w=i.sidebar)==null?void 0:w.items)?i.sidebar.items:[];u.length?u=u.map(o=>{const c=r.find(h=>h.path===o.path);return{...o,screenId:(c==null?void 0:c.id)||null}}):u=r.map(o=>({label:o.title||"무제",path:o.path||`/screen-${o.id}`,icon:"bi-file-earmark",screenId:o.id}));const d=[],f=new Set;for(const{endpointVars:o}of s)for(const c of o){if(f.has(c.name))continue;f.add(c.name);const h={method:c.method,path:c.path};c.streamPath&&(h.streamPath=c.streamPath),c.resultKey&&(h.resultKey=c.resultKey),d.push(`const ${c.name} = ${JSON.stringify(h).replaceAll("<","\\u003c")};`)}const m=JSON.stringify(u.map(o=>({label:o.label,path:o.path,icon:o.icon||"",screenId:o.screenId}))),p=s.map(o=>he(o)).join(`
`),l=(($=r[0])==null?void 0:$.id)||null,v=((y=u[0])==null?void 0:y.path)||"/";return`<!DOCTYPE html>
<html lang="${n==="en"?"en":"ko"}">
<head>
<meta charset="utf-8" />
<title>${x(e.name||"Preview")}</title>
<link rel="stylesheet" href="${ce}" />
<style>
${ke}
${ee}
${$e(i)}
${de((B=e.config)==null?void 0:B.theme)}
</style>
</head>
<body>
<div id="app"></div>
${t}
<script type="module">
import { createApp, ref, computed, reactive, inject, provide, watch, onMounted, onBeforeUnmount, h } from '${pe}';

// ---- Widget components ----
${te}
${F(e)?ae(n)+`
WIDGETS.FileTransferWidget=FileTransferWidget;`:""}

// ---- Endpoint definitions (전역 공유) ----
${d.join(`
`)}

// ---- 메뉴 / 화면 라우팅 (간이 SPA) ----
const MENU = ${m.replaceAll("<","\\u003c")};
/* ★ v1.9.2 — 화면 id → 정보. 메뉴에는 없는 화면(수정 화면 등)으로도 이동해야 하므로
   MENU 가 아니라 전체 화면 목록으로 만든다. */
const SCREEN_INDEX = ${JSON.stringify(Object.fromEntries(r.map(o=>[o.id,{id:o.id,title:o.title||o.id,path:o.path||""}]))).replaceAll("<","\\u003c")};
const currentScreenId = ref(${JSON.stringify(l).replaceAll("<","\\u003c")});
const currentPath = ref(${JSON.stringify(v).replaceAll("<","\\u003c")});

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
    <div class="app-shell layout-kind-${i.kind}">
      <!-- 상단 네비 (kind: top-nav / top-and-side / hero-landing) -->
      <header v-if="${J(i.kind)}" class="app-topbar">
        <div class="header-title">${x(((D=i.title)==null?void 0:D.text)||"")}</div>
        <nav class="topnav">
          <button v-for="m in menu" :key="m.path"
                  class="topnav-item"
                  :class="{ active: currentPath === m.path }"
                  @click="navigate(m)">{{ m.label }}</button>
        </nav>
      </header>

      <div class="app-body">
        <!-- 좌 사이드바 (kind: sidebar-left / sidebar-dark / sidebar-both / top-and-side) -->
        <aside v-if="${me(i.kind)}" class="app-sidebar app-sidebar-left">
          ${i.kind!=="top-and-side"?`<div class="sidebar-brand">${x(((M=i.title)==null?void 0:M.text)||e.name||"App")}</div>`:""}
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
          <header v-if="${!J(i.kind)}" class="app-header">
            <div class="header-title">${x(((z=i.title)==null?void 0:z.text)||"")}</div>
          </header>
          <main class="app-content ${i.kind==="split-panel"?"is-split":""} ${i.kind==="card-grid"?"is-grid":""}">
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
              ${ge(i)?"사이드바에서":""}화면을 선택하세요.
            </div>
          </main>
        </div>

        <!-- 우 사이드바 (kind: sidebar-right) -->
        <aside v-if="${i.kind==="sidebar-right"}" class="app-sidebar app-sidebar-right">
          <div class="sidebar-brand">${x(((K=i.title)==null?void 0:K.text)||e.name||"App")}</div>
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
        <aside v-if="${i.kind==="sidebar-both"}" class="app-aux-panel">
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
</html>`}function he({screen:e,rowDescriptors:a,endpointVars:n}){const t=[],i="'"+String(e.id).replace(/'/g,"\\'")+"'";if(t.push(`          <div v-if="currentScreenId === ${i}" class="composite-view">`),e.header&&e.header.kind!=="none"){const r=x(e.header.title||e.title||""),s=x(e.header.subtitle||"");t.push('            <div class="composite-header">'),t.push(`              <h2 class="composite-title">${r}</h2>`),s&&t.push(`              <div class="composite-subtitle">${s}</div>`),t.push("            </div>")}for(const{row:r,widgets:s}of a){const u=r.style||{},d=re(u.gap);t.push(`            <div class="row" style="${d}">`);for(const{widget:f,width:m,endpointVar:p}of s)t.push(`              <div class="${m}">`),t.push(`                ${xe(f,p)}`),t.push("              </div>");t.push("            </div>")}return t.push("          </div>"),t.join(`
`)}function xe(e,a){if(e.kind==="fileTransfer")return ie(e);const n=e.title||"",t=e.config||{},i=e.source,r=m=>`"${String(m).replace(/"/g,"&quot;")}"`,s=a&&(i==null?void 0:i.type)==="endpoint",u=Array.isArray(t.columns)&&t.columns.length?":columns="+r(JSON.stringify(t.columns).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")):"",d=i&&i.resultKey?`result-key=${r(i.resultKey)}`:"",f=e.id?`widget-id=${r(e.id)}`:"";switch(e.kind){case"button":case"chart":case"calendar":case"progress":case"image":case"search":case"timeline":case"markdown":return ne(e,a);case"stat":return s?`<StatWidget label=${r(n)} :endpoint="${a}" ${d} format=${r(t.format||"number")} color=${r(t.color||"primary")} ${f} />`:`<StatWidget label=${r(n)} :value="null" format=${r(t.format||"number")} color=${r(t.color||"primary")} />`;case"list":return s?`<ListWidget title=${r(n)} :endpoint="${a}" ${u} ${d} :max-rows="${Number(t.maxRows)||20}" ${f}${W(e)} />`:`<ListWidget title=${r(n)} :rows="[]" :max-rows="${Number(t.maxRows)||5}"${W(e)} />`;case"listPaged":return s?`<ListPagedWidget title=${r(n)} :endpoint="${a}" ${u} ${d} :per-page="${Number(t.perPage)||10}" ${f}${W(e)} />`:`<ListPagedWidget title=${r(n)} :endpoint="null" :per-page="${Number(t.perPage)||10}" />`;case"detail":return s?`<DetailWidget title=${r(n)} :endpoint="${a}" ${d} ${f} />`:`<DetailWidget title=${r(n)} :record="null" />`;case"text":return s?`<TextWidget label=${r(n)} :endpoint="${a}" ${d} format=${r(t.format||"auto")} ${f} />`:`<TextWidget label=${r(n)} :value="null" format=${r(t.format||"auto")} />`;case"queryForm":{const m=JSON.stringify(t.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),p=t.submitLabel||"조회",l=t.targetWidgetId||"",v=t.endpointHint?`endpoint-hint=${r(t.endpointHint)}`:"";return`<QueryFormWidget title=${r(n)} :fields='${m}' submit-label=${r(p)} target-widget-id=${r(l)} ${v} />`}case"form":case"formDialog":{const m=JSON.stringify(t.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),p=t.buttonLabel||"실행",l=t.buttonVariant||"primary",v=t.dialogTitle||n||p,w=!!t.confirmBeforeSubmit,$=t.refreshTargetWidgetId||"",y=s?`:endpoint="${a}"`:"";return`<FormDialogWidget :inline="${e.kind==="form"}" title=${r(n)} ${y} button-label=${r(p)} button-variant=${r(l)} dialog-title=${r(v)} :fields='${m}' :confirm-before-submit="${w}" refresh-target-widget-id=${r($)} />`}default:return`<!-- unknown widget kind: ${e.kind} -->`}}function we(e){var n,t,i,r,s,u,d,f,m,p,l;const a=e||{};return{kind:a.kind||"sidebar-left",title:{text:((n=a.title)==null?void 0:n.text)||"",bgColor:((t=a.title)==null?void 0:t.bgColor)||"#ffffff",fgColor:((i=a.title)==null?void 0:i.fgColor)||"#0f172a",height:Number((r=a.title)==null?void 0:r.height)||60,...a.title},sidebar:{items:Array.isArray((s=a.sidebar)==null?void 0:s.items)?a.sidebar.items:[],bgColor:((u=a.sidebar)==null?void 0:u.bgColor)||"#1e2a3a",fgColor:((d=a.sidebar)==null?void 0:d.fgColor)||"#cfd6de",width:Number((f=a.sidebar)==null?void 0:f.width)||220,activeBg:((m=a.sidebar)==null?void 0:m.activeBg)||"#0d6efd",...a.sidebar},mainArea:{bgColor:((p=a.mainArea)==null?void 0:p.bgColor)||"#f5f7fa",padding:Number((l=a.mainArea)==null?void 0:l.padding)||16,...a.mainArea}}}function $e(e){const a=e.title,n=e.sidebar,t=e.mainArea;return`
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
  width: ${n.width}px;
  flex-shrink: 0;
  background: ${n.bgColor};
  color: ${n.fgColor};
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
  color: ${n.fgColor};
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}
.sidebar-item:hover { background: rgba(255, 255, 255, 0.05); }
.sidebar-item.active { background: ${n.activeBg}; color: #fff; }
.sidebar-item i { width: 16px; text-align: center; font-size: 14px; }

/* ────────── 우측 보조 패널 (sidebar-both 전용) ────────── */
.app-aux-panel {
  width: ${Math.round(n.width*.6)}px;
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
  height: ${a.height}px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: ${a.bgColor};
  color: ${a.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
}
.header-title { font-weight: 600; font-size: 16px; }

/* ────────── 상단 네비 막대 (top-kind 전용) ────────── */
.app-topbar {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: ${a.height}px;
  background: ${a.bgColor};
  color: ${a.fgColor};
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
  background: ${t.bgColor};
  padding: ${t.padding}px;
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
.layout-kind-hero-landing .composite-view { max-width: 1200px; margin: 0 auto; padding: ${t.padding}px; }

/* split-panel: 메인 영역 2분할 (composite-view 내부 구성은 화면이 담당) */
.layout-kind-split-panel .app-content { padding: ${t.padding}px; }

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
`}function x(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function ye(e){return`<!DOCTYPE html><html><body style="padding:32px;font-family:sans-serif;color:#b91c1c">${x(e)}</body></html>`}const ke=`
* { box-sizing: border-box; }
body { margin: 0; }
`,_e={class:"whole-app-preview"},Se={class:"preview-toolbar"},Ie={class:"d-flex align-items-center gap-2 flex-grow-1"},Ne={class:"fw-semibold"},Pe={class:"text-secondary small"},Te={class:"btn-group btn-group-sm",role:"group"},Ce={key:0,class:"empty-state"},Ee={class:"mb-2"},Ae={class:"small text-secondary"},We=["srcdoc","sandbox"],Oe=400,Be={__name:"WholeAppPreview",props:{project:{type:Object,required:!0}},setup(e){const{t:a,locale:n}=Y(),t=V(),i=e,r=R(i.project);let s=null;G(()=>i.project,p=>{s&&clearTimeout(s),s=setTimeout(()=>{r.value=p,s=null},Oe)},{deep:!0}),H(()=>{s&&clearTimeout(s)});const u=j(()=>{try{return ve({project:r.value,lang:n.value,authToken:t.accessToken||""})}catch(p){return`<!DOCTYPE html><html><body style="padding:32px;font-family:monospace;color:#b91c1c">Preview 빌드 오류:<br>${String(p.message||p).replace(/</g,"&lt;")}</body></html>`}}),d=R("desktop"),f={desktop:"100%",tablet:"1024px",mobile:"375px"},m=j(()=>{var p;return(((p=i.project)==null?void 0:p.screens)||[]).filter(l=>l.kind==="composite").length});return(p,l)=>(C(),E("div",_e,[b("div",Se,[b("div",Ie,[l[3]||(l[3]=b("i",{class:"bi bi-app-indicator"},null,-1)),b("span",Ne,S(e.project.name||"전체 앱 미리보기"),1),b("span",Pe,"· "+S(I(a)("designer.screenCount").replace("{n}",m.value)),1)]),b("div",Te,[b("button",{class:N(["btn",d.value==="desktop"?"btn-primary":"btn-outline-secondary"]),onClick:l[0]||(l[0]=v=>d.value="desktop")},[...l[4]||(l[4]=[b("i",{class:"bi bi-laptop"},null,-1),A(" Desktop ",-1)])],2),b("button",{class:N(["btn",d.value==="tablet"?"btn-primary":"btn-outline-secondary"]),onClick:l[1]||(l[1]=v=>d.value="tablet")},[...l[5]||(l[5]=[b("i",{class:"bi bi-tablet"},null,-1),A(" Tablet ",-1)])],2),b("button",{class:N(["btn",d.value==="mobile"?"btn-primary":"btn-outline-secondary"]),onClick:l[2]||(l[2]=v=>d.value="mobile")},[...l[6]||(l[6]=[b("i",{class:"bi bi-phone"},null,-1),A(" Mobile ",-1)])],2)])]),m.value?(C(),E("div",{key:1,class:N(["preview-frame-wrap","viewport-"+d.value])},[b("iframe",{class:"preview-iframe",style:q({width:f[d.value]}),srcdoc:u.value,sandbox:I(F)(r.value)?"allow-scripts allow-same-origin allow-downloads":"allow-scripts allow-same-origin",referrerpolicy:"no-referrer"},null,12,We)],2)):(C(),E("div",Ce,[l[7]||(l[7]=b("i",{class:"bi bi-easel2 fs-1 d-block mb-2 opacity-50"},null,-1)),b("div",Ee,S(I(a)("designer.noScreensYet")),1),b("div",Ae,S(I(a)("designer.addScreenHint")),1)]))]))}},De=oe(Be,[["__scopeId","data-v-2bf10690"]]),Re=Object.freeze(Object.defineProperty({__proto__:null,default:De},Symbol.toStringTag,{value:"Module"}));export{De as W,Re as a,Le as c,O as i,le as r,de as t};
