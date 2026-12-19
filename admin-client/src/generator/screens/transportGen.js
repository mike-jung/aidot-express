// The console never bundles the Enterprise codec. Fetch it from the authenticated
// SDK endpoint for this export only. Do not persist project.bxpSdk in a project.
export function needsBxpSdk(project) {
  return project?.config?.apiTransport === 'bxp';
}

export function genTransportFiles(project) {
  if (!needsBxpSdk(project)) return [];
  const sdk = project.bxpSdk;
  const paths = ['src/api/bxp/socketCodec.mjs', 'src/api/bxp/socket-rest.mjs',
    'src/api/bxp/scope.mjs', 'src/api/bxp/axios-adapter.mjs'];
  if (sdk?.version !== 1 || !Array.isArray(sdk.files) || sdk.files.length !== paths.length) {
    throw new Error('BXP SDK를 가져오지 못했습니다. Enterprise 사용 권한과 관리자 로그인을 확인하세요.');
  }
  return paths.map(path => {
    const entry = sdk.files.find(file => file?.path === path);
    if (typeof entry?.content !== 'string' || !entry.content.trim() || entry.content.length > 256 * 1024) {
      throw new Error('BXP SDK 파일이 올바르지 않습니다. 다시 내보내세요.');
    }
    return { path, content: entry.content, source: 'common' };
  });
}

export function transportEnv(project) {
  if (!needsBxpSdk(project)) return '';
  if (/^http:\/\//i.test(String(project.config.apiBaseUrl || '').trim())) {
    throw new Error('BXP는 HTTPS 서버 주소를 사용합니다. 예) https://127.0.0.1:7901');
  }
  return 'VITE_API_TRANSPORT=bxp\nVITE_BXP_BASE_URL=\n';
}

export function transportProxy(project) {
  if (!needsBxpSdk(project)) return '';
  // Keep Origin unchanged. The server, not the proxy, validates this browser.
  return `        '^/_bxp/scope$': { target, secure: true, changeOrigin: true },
        '^/_bxp$': {
          target,
          ws: true,
          secure: true,
          changeOrigin: true,
          rewriteWsOrigin: false,
          configure() {
            const upstream = new URL(target);
            if (upstream.protocol !== 'https:' || upstream.username || upstream.password ||
                upstream.pathname !== '/' || upstream.search || upstream.hash) {
              throw new Error('Use an HTTPS origin for VITE_API_PROXY_TARGET');
            }
          },
        },
`;
}

export function transportClient(project) {
  if (!needsBxpSdk(project)) return { imports: '', setup: '', preventReplay: '' };
  return {
    imports: "\nimport { createBxpAdapter } from './bxp/axios-adapter.mjs';",
    setup: String.raw`
// 서버의 BXP 적용 범위를 한 번 조회한다. 선택하지 않은 API와 인증·파일·스트림은 HTTPS로 보낸다.
if ((import.meta.env.VITE_API_TRANSPORT || 'bxp') === 'bxp') {
  const origin = globalThis.location?.origin;
  const direct = import.meta.env.VITE_BXP_BASE_URL;
  const baseUrl = direct || new URL(baseURL, origin).origin;
  const localProxy = import.meta.env.DEV && !direct && baseUrl === origin;
  const adapter = createBxpAdapter({ baseUrl, allowInsecureLoopback: localProxy });
  api.defaults.adapter = adapter;
  globalThis.addEventListener?.('pagehide', adapter.close);
  import.meta.hot?.dispose(() => {
    globalThis.removeEventListener?.('pagehide', adapter.close);
    adapter.close();
  });
}
`,
    preventReplay: String.raw`
    // 쓰기가 서버에 반영됐을 수 있다. 인증을 갱신하더라도 자동으로 다시 보내지 않는다.
    if (original?._bxpRequest && !/^(get|head)$/i.test(original.method)) throw error;
`,
  };
}

export function transportReadme(project, lang) {
  if (!needsBxpSdk(project)) return '';
  const en = String(lang || '').startsWith('en');
  return (en ? `
## BXP · Enterprise

Enable BXP for all business APIs on the server. For a subset, use the console
to select APIs or enter a filter such as /api/snack/**. Restart and reload the app.
` : `
## BXP · Enterprise

아래 설정은 전체 업무 API에 BXP를 적용합니다. 일부만 쓸 때는 콘솔의 기능 관리에서
BXP 전송 범위를 선택하고 /api/snack/** 등의 필터를 추가하세요. 서버를 재시작하고 앱을 새로고침하세요.
`) + `
~~~dotenv
SOCKET_ENABLED=true
SOCKET_API_SCOPE=all
SOCKET_ORIGINS=http://127.0.0.1:5173
CORS_ORIGIN=http://127.0.0.1:5173
~~~
` + (en ? `
1. Set VITE_API_PROXY_TARGET=https://127.0.0.1:7901 in .env. If the server uses
   a private CA, point NODE_EXTRA_CA_CERTS to the public CA file before starting Vite.
2. Open http://127.0.0.1:5173. The adapter reads /_bxp/scope once before the first
   business request. In Network → WS look for /_bxp and binary messages.
3. In production, proxy /api, /_bxp/scope and the WebSocket upgrade at /_bxp through the same
   HTTPS origin. For a separate server, set VITE_API_BASE_URL=https://api.example.org/api
   and VITE_BXP_BASE_URL=https://api.example.org. Trust its CA in your browser and
   allow only the actual frontend origin in both server settings above.
4. Out-of-scope APIs, authentication, uploads and streams use HTTPS. A 426 response
   means the server requires BXP for that route. Check the server scope before
   switching to VITE_API_TRANSPORT=http. Never replay a failed write blindly.
` : `
1. .env에서 VITE_API_PROXY_TARGET=https://127.0.0.1:7901로 설정합니다.
   자체 인증서를 쓴다면 Vite 실행 전에 NODE_EXTRA_CA_CERTS에 발급 CA의 공개 인증서 경로를 지정하세요.
2. http://127.0.0.1:5173을 엽니다. 첫 업무 요청 전에 /_bxp/scope에서 적용 범위를 한 번 조회합니다.
   개발자 도구의 네트워크 → WS에서 /_bxp 연결과 바이너리 메시지를 확인하세요.
   호출 경로는 /api/snack 그대로입니다.
3. 운영 환경에서는 /api, /_bxp/scope와 /_bxp의 WebSocket 연결을 같은 HTTPS 주소로 전달합니다.
   서버를 분리하면 VITE_API_BASE_URL=https://api.example.org/api 및
   VITE_BXP_BASE_URL=https://api.example.org로 설정합니다. 브라우저에서 CA를 신뢰하고
   위 두 서버 설정에는 운영 프런트엔드 주소만 허용하세요.
4. 선택하지 않은 API와 인증·파일·스트림은 HTTPS를 사용합니다. 426 응답은 BXP가 필요한 경로입니다.
   VITE_API_TRANSPORT=http로 전환하려면 먼저 서버의 적용 범위를 확인하세요.
   등록·수정 요청이 실패하면 서버의 저장 여부를 먼저 확인하세요.
`);
}

// A local HTTPS console is also the API server. Carry its origin into the
// downloaded project without copying credentials, paths or remote hosts.
export function defaultProxyTarget(project) {
  if (needsBxpSdk(project)) return 'https://127.0.0.1:7901';
  const origin = globalThis.location?.origin;
  if (typeof origin === 'string' && /^https:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(origin)) {
    try { return new URL(origin).origin; } catch { /* use the standalone default */ }
  }
  return 'http://localhost:7901';
}
