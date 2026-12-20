import { genApiClient, genTransportFiles } from '../screens/commonGen.js';
import { canExportBxp, transportEnv, transportProxy, transportReadme } from '../screens/transportGen.js';
import { scenarioContract, ScenarioExportError } from './contract.js';
import { vueApp, reactApp, style } from './appSource.js';
import { runnerSource } from './runnerSource.js';

const file = (path, content) => ({ path, content });
const json = (path, value) => file(path, JSON.stringify(value, null, 2) + '\n');

// Only the approved route shapes and the chosen stack enter the download.
// No user-entered .env, credentials, scenario metadata, or server responses are copied.
export function generateScenarioClient({ scenario, routes, config, bxpSdk, enterprise = false }, lang='ko') {
  const plan = scenarioContract(scenario, routes);
  const react = config?.clientFramework === 'react';
  const socket = (config?.apiTransport ?? scenario.config?.apiTransport) === 'bxp';
  if (socket && (!canExportBxp || !enterprise || !bxpSdk)) throw new ScenarioExportError('unavailable');
  const framework = react ? 'react' : 'vue';
  const project = { config: { clientFramework:framework, apiTransport:socket ? 'bxp' : 'http' } };
  if (socket) project.bxpSdk = bxpSdk;

  const tr = (ko,en) => lang === 'ko' ? ko : en;
  const stack = (react ? 'React' : 'Vue 3') + ' · ' + (socket ? 'BXP' : 'HTTP');
  const writes = plan.steps.some(s=>s.method !== 'GET');
  const labels = {
    stack,
    title: tr('API 시나리오 실행','Run API scenario'),
    note: writes ? tr('등록·수정·삭제 요청이 포함되어 있습니다. 시험 서버에서만 실행하세요.',
                      'This scenario can change records. Use a test server.')
                 : tr('연결할 시험 서버는 .env 파일에서 지정합니다.', 'Configure the test server in .env.'),
    send: tr('순서대로 실행','Run steps'), cancel: tr('중지','Stop'),
    pass: tr('통과','passed'), fail: tr('실패','failed'),
  };

  const entry = react ? 'main.jsx' : 'main.js';
  const files = [
    json('package.json', {
      name:'aidot-scenario-' + framework, version:'0.1.0', private:true, type:'module',
      engines:{ node:'>=22.19.0' },
      scripts:{ dev:'vite', build:'vite build', preview:'vite preview' },
      dependencies:{ axios:'1.22.0', ...(react ? {react:'19.3.1','react-dom':'19.3.1'} : {vue:'3.5.47'}) },
      devDependencies:{ vite:'8.4.2', ['@vitejs/plugin-'+framework]:react ? '6.3.1' : '6.1.1' },
    }),
    file('index.html', `<!doctype html>
<html lang="${lang === 'ko' ? 'ko' : 'en'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${labels.title}</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/${entry}"></script>
</body>
</html>
`),
    file('vite.config.js', `import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import ${framework} from '@vitejs/plugin-${framework}';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  if (!target) throw new Error('Set VITE_API_PROXY_TARGET in .env');
  return {
    plugins: [${framework}()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
${transportProxy(project)}        '/api': { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`),
    file('.gitignore','node_modules/\ndist/\n.env.local\n*.log\n'),
    file('.env', 'VITE_API_PROXY_TARGET=https://127.0.0.1:7901\nVITE_API_BASE_URL=/api\nVITE_API_TIMEOUT=15000\n'+transportEnv(project)),
    file('src/'+entry,react
      ? "import { createRoot } from 'react-dom/client';\nimport App from './App.jsx';\nimport './style.css';\n\ncreateRoot(document.getElementById('app')).render(<App />);\n"
      : "import { createApp } from 'vue';\nimport App from './App.vue';\nimport './style.css';\n\ncreateApp(App).mount('#app');\n"),
    file(react ? 'src/App.jsx' : 'src/App.vue', react ? reactApp : vueApp),
    file('src/style.css',style), json('src/labels.json',labels),
    json('src/steps.json',plan), file('src/run.js',runnerSource),
    genApiClient(project), ...genTransportFiles(project),
    file('README.md', '# Aidot Express · '+stack+'\n\n'+tr(
      '1. Node.js 24 LTS를 준비하고 이 폴더에서 `npm install`을 실행합니다.\n'+
      '2. `.env`의 `VITE_API_PROXY_TARGET`을 시험 서버 주소로 바꿉니다. 사설 인증서를 쓰면 Node 실행 전 `NODE_EXTRA_CA_CERTS`에 해당 CA 인증서 경로를 지정하세요.\n'+
      '3. `npm run dev`를 실행하고 표시된 주소를 엽니다. 단계 번호와 필드명에 맞춰 시험값을 입력한 후 실행합니다. JSON 입력값은 문자열이면 큰따옴표로 감쌉니다.\n\n'+
      '`src/steps.json`은 요청 순서, 필드, 검증 규칙을 담습니다. `src/run.js`는 앞 단계의 응답에서 값을 꺼내 다음 단계에 전달합니다. 상태 코드와 통과 여부만 표시합니다.\n\n'+
      '원래 입력값·인증 헤더·쿠키를 복사하지 않습니다. 인증이 필요하면 별도의 시험 계정 인증을 연결하세요. `VITE_*`에는 비밀값을 넣지 마세요. 이미 처리된 데이터는 중지해도 되돌아가지 않습니다.\n',
      '1. Install Node.js 24 LTS and run `npm install` in this folder.\n'+
      '2. Point `VITE_API_PROXY_TARGET` in `.env` to a test server. For private CAs set `NODE_EXTRA_CA_CERTS` to the CA certificate path before starting Node.\n'+
      '3. Run `npm run dev`, open the printed address, and enter test values. Use double quotes around strings in JSON fields.\n\n'+
      '`src/steps.json` describes the steps and checks. `src/run.js` passes extracted values between requests. Only status and test results are displayed.\n\n'+
      'Original inputs, credentials and cookies are not copied. Integrate your own test login if needed. Do not put secrets in `VITE_*`. Cancellation cannot undo changes already made.\n') +
      transportReadme(project,lang)),
  ];
  return files;
}
