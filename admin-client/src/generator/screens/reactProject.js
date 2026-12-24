/**
 * React 출력 전용. 화면마다 독립적인 JSX 파일을 만들고 데이터 요청과 표시는
 * 공통 훅과 컴포넌트에 둔다. 화면에 입력한 문구는 소스 코드로 삽입하지 않는다.
 */
import { collectEndpointResources, routePathFor, viewName } from './compositeGen.js';
import { camel, escapeAttr } from './helpers.js';
import { deriveAutoVars } from './deriveAutoVars.js';
import { columnClasses } from './responsiveLayout.js';
import { genApiClient, genTransportFiles } from './commonGen.js';
import { defaultProxyTarget, transportEnv, transportProxy, transportReadme } from './transportGen.js';
import { reactData, reactExpressions } from './reactData.js';
import { reactComponents, reactForms } from './reactComponents.js';
import { hasFileTransfer, withTransferLabels, transferProxy, transferHelp, transferModuleFor, transferReact } from '../widget-templates/fileTransfer.js';
import { reactLayout, reactAuth, reactStyles } from './reactLayout.js';

const file = (path, content, source = 'scaffold') => ({ path, content, source });
const json = value => JSON.stringify(value, (key, v) =>
  ['__proto__', 'prototype', 'constructor'].includes(key) ? undefined : v, 2)
  .replace(/[<>\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const pick = (obj, keys) => Object.fromEntries(keys.filter(key => obj?.[key] != null).map(key => [key, obj[key]]));
const signature = s => JSON.stringify([String(s.method || 'GET').toUpperCase(), s.path, s.resultKey || null]);
const endpoint = info => ({ method: info.method.toUpperCase(), path: info.endpointPath, resultKey: info.resultKey,
  ...(info.realtime && info.streamPath ? { streamPath: info.streamPath } : {}) });

function screensOf(project) {
  const names = new Set();
  return (project.screens || []).filter(screen => screen.kind === 'composite').map((screen, i) => {
    const path = String(screen.path || '/').replace(/\/\{(\w+)\}/g, '/:$1');
    const route = routePathFor({ ...screen, path });
    if (!/^\/(?!\/)/.test(route) || /[\\#\x00-\x1f*]/.test(route) || route.split('/').some(part => ['.', '..'].includes(part))) {
      throw new Error('화면 경로를 확인해 주세요. ' + route);
    }
    // 같은 제목, 한글·숫자 제목과 Windows의 대소문자 구분을 모두 처리한다.
    const clean = viewName(screen).replace(/[^A-Za-z0-9_]/g, '').replace(/View$/, '').slice(0, 64);
    const stem = /^[A-Za-z]/.test(clean) ? clean : 'Screen' + i;
    let name = stem + 'View';
    for (let suffix = 2; names.has(name.toLowerCase()); suffix++) name = stem + suffix + 'View';
    names.add(name.toLowerCase());
    return { ...screen, route, name, id: screen.id ?? 'screen' + i };
  });
}

// 저장소의 별칭과 같은 URL을 사용하는 여러 위젯은 한 번만 조회한다.
function screenPlan(screen, resources, endpoints) {
  const vars = new Map(deriveAutoVars(screen).map(v => [v.widgetId, v.name]));
  const slots = Object.create(null);
  const rows = (screen.rows || []).map((row, r) => ({
    style: row.style || {},
    widgets: row.widgets.map((w, i) => {
      const s = w.kind==='fileTransfer'?{}:w.source || {};
      let key;
      if (s.type === 'endpoint' && s.path) key = endpoints.get(signature(s));
      if (['storeState', 'storeCompute'].includes(s.type) && s.resourceKey) {
        key = camel(s.resourceKey);
        if (!resources.has(key)) resources.set(key, { method: 'GET', endpointPath: '/api/' + encodeURIComponent(key) + 's' });
      }
      if (key) {
        const slot = slots[key] ??= endpoint(resources.get(key));
        if (!['queryForm', 'formDialog', 'form', 'button', 'search'].includes(w.kind)) slot.auto = true;
        if (w.kind === 'listPaged') slot.perPage = Math.max(1, +w.config?.perPage || 10);
      }
      return { id: w.id ?? 'field-' + r + '-' + i, kind: w.kind, title: w.title || '', key,
        config: w.config || {}, style: w.style || {}, autoName: vars.get(w.id),
        source: pick(s, ['type', 'stateName', 'op', 'value', 'field', 'fnName', 'varName']),
        action: pick(w.onRowClick, ['action', 'target', 'params']) };
    }),
  }));
  const widgets = rows.flatMap(row => row.widgets);
  const byId = new Map(widgets.map(w => [w.id, w]));
  for (const form of widgets) {
    const slot = slots[form.key];
    if (!['form', 'formDialog'].includes(form.kind) || !/^(PUT|PATCH)$/.test(slot?.method)) continue;
    const detail = widgets.find(w => w.kind === 'detail' && slots[w.key]?.method === 'GET'
      && slots[w.key].path === slot.path);
    if (detail) form.initialKey = detail.key;
  }
  for (const w of widgets) {
    if (w.kind !== 'queryForm') continue;
    const target = byId.get(w.config.targetWidgetId);
    w.key = target?.key || w.key || widgets.find(x => x.key && /^(GET|HEAD)$/.test(slots[x.key].method))?.key;
    if (target && !target.key) target.key = w.key;
    if (w.key && w.config.fields?.some(f => f.required)) slots[w.key].queryFields = w.config.fields;
  }
  return {
    title: screen.title || '', header: screen.header || { kind: 'page-title' }, rows, slots,
    customVars: screen.customVars || [], customFns: screen.customFns || [],
  };
}

function viewFile(screen, plan, english) {
  const markup = plan.rows.map((row, r) => {
    const cells = row.widgets.map((_, i) => `        <div className=${json(columnClasses(screen.rows[r], i))}>
          <Widget screen={screen} widget={rows[${r}].widgets[${i}]} />
        </div>`).join('\n');
    return `      <div className="row mb-3" style={rowStyle(rows[${r}].style)}>
${cells}
      </div>`;
  }).join('\n');
  const content = `import { useScreen } from '@/hooks/useScreen';
import { ScreenHeader, Widget, rowStyle } from '@/components/Widgets';

// ${english ? 'This view maps API inputs to widgets by matching each widget key to a slot.' : '이 화면이 사용하는 API와 입력 필드다. 연결은 위젯의 key와 slots의 이름으로 정한다.'}
const plan = ${json(plan)};
const { rows } = plan;

export default function ${screen.name}() {
  const screen = useScreen(plan);

  return (
    <section className="designer-view">
      <ScreenHeader plan={plan} />
${markup || '      <p className="text-secondary">{screen.t("빈 화면", "Empty screen")}</p>'}
    </section>
  );
}
`;
  return { ...file('src/views/' + screen.name + '.jsx', content, 'screen'), specId: screen.id, kind: 'composite' };
}

function routerFile(screens) {
  const rows = screens.map(screen => `  { ...routes[${json(String(screen.id))}], View: lazy(() => import('../views/${screen.name}.jsx')) },`);
  return file('src/router/index.jsx', `import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router';
import { routes, home, appName, t } from '@/project';

// 경로가 바뀌면 기존 화면의 조회·구독을 정리하고 새 화면을 연다.
const pages = [
${rows.join('\n')}
];

export default function AppRoutes() {
  const location = useLocation();
  return (
    <Suspense fallback={<p role="status">{t('화면을 불러오는 중…', 'Loading…')}</p>}>
      <Routes>
        {pages.map(({ id, path, View }) => (
          <Route key={id} path={path} element={<View key={location.pathname} />} />
        ))}
        {!pages.some(page => page.path === '/') &&
          <Route path="/" element={home === '/' ? <h1>{appName}</h1> : <Navigate to={home} replace />} />}
        {!pages.some(page => page.path === '/index.html') &&
          <Route path="/index.html" element={<Navigate to={home} replace />} />}
        <Route path="*" element={<p role="alert">{t('화면을 찾을 수 없습니다.', 'Page not found.')}</p>} />
      </Routes>
    </Suspense>
  );
}
`, 'router');
}

function environment(project) {
  const config = project.config || {};
  let target = defaultProxyTarget(project);
  let base = '/api';
  const url = String(config.apiBaseUrl || '').trim();
  if (url) {
    if (!/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(url) || /[\s\\?#'"\x60$\x00-\x1f]/.test(url)) {
      throw new Error('API 주소에는 서버 또는 /로 시작하는 경로만 입력해 주세요.');
    }
    const parsed = new URL(url, target);
    if (parsed.username || parsed.password) throw new Error('API 주소에 인증 정보를 넣을 수 없습니다.');
    target = parsed.origin;
    base = parsed.pathname.replace(/\/$/, '') || '/api';
  }
  return `# 브라우저에 공개되는 값이다. 비밀번호나 토큰은 기록하지 않는다.
VITE_API_BASE_URL=${base}
VITE_API_PROXY_TARGET=${target}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=${config.authEnabled === true}
VITE_APP_BASE=/
${transportEnv(project)}`;
}

function viteConfig(project) {
  return `import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  const base = env.VITE_API_BASE_URL || '/api';

  return {
    base: env.VITE_APP_BASE || '/',
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
${transferProxy(project)}${transportProxy(project)}        [base.startsWith('/') ? base : '/api']: { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`;
}

function readme(project, lang) {
  const en = String(lang || 'ko').startsWith('en');
  return (en ? `# React app

Use Node.js 24 LTS. Run npm install, then npm run dev and open http://127.0.0.1:5173.
Run npm run build to create dist. Serve the application with a history fallback to index.html.
Keep API requests outside that fallback.

Set VITE_API_PROXY_TARGET in .env.local for development. In production, set VITE_API_BASE_URL
or configure a same-origin API proxy. Never put credentials in VITE_* values.
Use NODE_EXTRA_CA_CERTS to trust a private CA. Set VITE_AUTH_ENABLED=true for /api/auth.
For authentication tests, serve dist and /api on the same HTTPS origin. A development proxy
on another port may be denied by the server's login origin check.

Edit screens in src/views. The useScreen hook loads data and handles saves.
Custom calculations support read-only expressions, not arbitrary JavaScript.
` : `# React 프로젝트 실행

1. Node.js 24 LTS를 준비하고 이 폴더에서 npm install을 실행한다.
2. .env.local에 VITE_API_PROXY_TARGET으로 개발 서버 주소를 지정한다.
3. npm run dev를 실행하고 http://127.0.0.1:5173 에 접속한다.
4. npm run build로 dist를 만든다. 운영 서버에서 화면 경로는 index.html로 연결하고 API 경로는 분리한다.

운영 API 주소는 VITE_API_BASE_URL 또는 동일 출처의 프록시로 지정한다.
사내 인증서는 개발 서버를 시작하기 전에 NODE_EXTRA_CA_CERTS로 신뢰 경로를 설정한다.
사용자 로그인이 필요하면 VITE_AUTH_ENABLED=true로 설정한다. VITE_*에 비밀은 넣지 않는다.
로그인은 dist와 /api를 동일한 HTTPS 주소와 포트에 배치해 시험한다.
개발 프록시가 다른 포트를 사용하면 서버의 인증 요청 출처 검사에서 차단될 수 있다.

화면별 배치와 입력 항목은 src/views에 있다. src/hooks/useScreen.js가 조회와 저장을 담당한다.
사용자 변수와 함수는 값 읽기, 산술·비교, 배열 필터·집계와 단일 return 식을 지원한다.
임의의 JavaScript 실행은 허용하지 않는다. 복잡한 로직은 React 코드로 직접 작성한다.
`) + transportReadme(project, lang) + transferHelp(project, lang);
}

export function generateReactProject(project, lang = 'ko') {
  if (!project) throw new Error('프로젝트가 필요합니다.');
  project = withTransferLabels(project, lang);
  const screens = screensOf(project);
  const resources = new Map();
  collectEndpointResources(screens, resources);
  const endpoints = new Map(Array.from(resources, ([key, value]) => [signature(endpoint(value)), key]));
  const routes = Object.fromEntries(screens.map(s => [s.id, { id: s.id, path: s.route, label: s.title }]));
  const home = screens.some(s => s.route === '/') ? '/' : screens.find(s => !s.route.includes(':'))?.route || '/';
  const name = String(project.name || 'App');
  const english = String(lang).startsWith('en');
  const metronic = project.config?.cssFramework === 'metronic';
  const env = environment(project);
  const manifest = {
    name: name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^[._-]+|[._-]+$/g, '').slice(0, 80) || 'react-app',
    version: '0.1.0', private: true, type: 'module',
    engines: { node: '>=22.22.0' },
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: {"react":"19.3.1","react-dom":"19.3.1","react-router":"8.5.4","axios":"1.22.0","bootstrap":"5.3.9","bootstrap-icons":"1.13.2","acorn":"8.19.2","chart.js":"4.5.1","react-markdown":"10.1.0"},
    devDependencies: {"vite":"8.4.2","@vitejs/plugin-react":"6.3.1"},
  };
  return [
    file('package.json', json(manifest) + '\n'),
    file('.env', env), file('.env.example', env), file('.gitignore', 'node_modules/\ndist/\n.env.local\n.env.*.local\n*.log\n'),
    file('vite.config.js', viteConfig(project)),
    file('jsconfig.json', json({ compilerOptions: { jsx: 'react-jsx', baseUrl: '.', paths: { '@/*': ['./src/*'] } }, exclude: ['node_modules', 'dist'] }) + '\n'),
    file('README.md', readme(project, lang)),
    file('public/assets/README.md', 'Use this folder for images and fonts. For Metronic, copy your licensed plugins/global/plugins.bundle.css and css/style.bundle.css here.\n'),
    file('index.html', `<!doctype html>
<html lang="${english ? 'en' : 'ko'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeAttr(name).replaceAll('%', '&#37;')}</title>
${metronic ? '  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />\n  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />\n' : ''}</head>
<body${metronic ? ' id="kt_app_body" class="app-default"' : ''}>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
`),
    file('src/main.jsx', `import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/main.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
`),
    file('src/project.js', `// 공통 메뉴와 경로 설정
export const appName = ${json(name)};
export const home = ${json(home)};
export const layout = ${json(pick(project.layout, ['kind', 'title', 'mainArea', 'sidebar']))};
export const routes = ${json(routes)};
export const t = (ko, en) => ${english ? 'en' : 'ko'};
`),
    routerFile(screens),
    file('src/App.jsx', reactLayout), file('src/assets/main.css', reactStyles),
    file('src/components/Auth.jsx', reactAuth, 'common'),
    file('src/components/Widgets.jsx', (hasFileTransfer(project)
      ? "import FileTransferWidget from './FileTransferWidget';\n"
      : "const FileTransferWidget = null;\n") + reactComponents, 'widget'),
    ...(hasFileTransfer(project)?[
      file('src/components/FileTransferWidget.jsx',transferReact,'widget'),
      file('src/api/imageTransfer.js',transferModuleFor(lang),'common'),
    ]:[]),
    file('src/components/Fields.jsx', reactForms, 'widget'),
    file('src/hooks/useScreen.js', reactData, 'store'),
    file('src/hooks/expressions.js', reactExpressions, 'store'),
    genApiClient(project), ...genTransportFiles(project),
    ...screens.map(s => viewFile(s, screenPlan(s, resources, endpoints), english)),
  ].sort((a, b) => a.path.localeCompare(b.path));
}
