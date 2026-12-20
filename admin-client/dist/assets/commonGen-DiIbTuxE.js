import{P as i,s as c}from"./pageRows-CJnBtpE5.js";function o(e){var t;return((t=e==null?void 0:e.config)==null?void 0:t.apiTransport)==="bxp"}function l(e){if(!o(e))return[];const t=e.bxpSdk,r=["src/api/bxp/socketCodec.mjs","src/api/bxp/socket-rest.mjs","src/api/bxp/scope.mjs","src/api/bxp/axios-adapter.mjs"];if((t==null?void 0:t.version)!==1||!Array.isArray(t.files)||t.files.length!==r.length)throw new Error("BXP SDK를 가져오지 못했습니다. Enterprise 사용 권한과 관리자 로그인을 확인하세요.");return r.map(a=>{const s=t.files.find(n=>(n==null?void 0:n.path)===a);if(typeof(s==null?void 0:s.content)!="string"||!s.content.trim()||s.content.length>256*1024)throw new Error("BXP SDK 파일이 올바르지 않습니다. 다시 내보내세요.");return{path:a,content:s.content,source:"common"}})}function h(e){if(!o(e))return"";if(/^http:\/\//i.test(String(e.config.apiBaseUrl||"").trim()))throw new Error("BXP는 HTTPS 서버 주소를 사용합니다. 예) https://127.0.0.1:7901");return`VITE_API_TRANSPORT=bxp
VITE_BXP_BASE_URL=
`}function f(e){return o(e)?`        '^/_bxp/scope$': { target, secure: true, changeOrigin: true },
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
`:""}function p(e){return o(e)?{imports:`
import { createBxpAdapter } from './bxp/axios-adapter.mjs';`,setup:String.raw`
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
`,preventReplay:String.raw`
    // 쓰기가 서버에 반영됐을 수 있다. 인증을 갱신하더라도 자동으로 다시 보내지 않는다.
    if (original?._bxpRequest && !/^(get|head)$/i.test(original.method)) throw error;
`}:{imports:"",setup:"",preventReplay:""}}function d(e,t){if(!o(e))return"";const r=String(t||"").startsWith("en");return(r?`
## BXP · Enterprise

Enable BXP for all business APIs on the server. For a subset, use the console
to select APIs or enter a filter such as /api/snack/**. Restart and reload the app.
`:`
## BXP · Enterprise

아래 설정은 전체 업무 API에 BXP를 적용합니다. 일부만 쓸 때는 콘솔의 기능 관리에서
BXP 전송 범위를 선택하고 /api/snack/** 등의 필터를 추가하세요. 서버를 재시작하고 앱을 새로고침하세요.
`)+`
~~~dotenv
SOCKET_ENABLED=true
SOCKET_API_SCOPE=all
SOCKET_ORIGINS=http://127.0.0.1:5173
CORS_ORIGIN=http://127.0.0.1:5173
~~~
`+(r?`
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
`:`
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
`)}function g(e){var r;if(o(e))return"https://127.0.0.1:7901";const t=(r=globalThis.location)==null?void 0:r.origin;if(typeof t=="string"&&/^https:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(t))try{return new URL(t).origin}catch{}return"http://localhost:7901"}function m(e){const t=p(e);return{path:"src/api/axios.js",source:"common",content:String.raw`import axios from 'axios';${t.imports}

// Store와 View에서 같은 인스턴스를 가져와 api.get()/api.post()로 요청한다.
// 서버 주소와 제한 시간은 .env에서 설정한다. 응답은 Axios의 response.data를 유지한다.
const baseURL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const timeout = Math.max(1000, Number(import.meta.env.VITE_API_TIMEOUT) || 15000);
const config = {
  baseURL,
  timeout,
  withCredentials: true,
};

const api = axios.create(config);
${t.setup}
// 토큰 갱신에는 재시도 인터셉터가 없는 인스턴스를 사용해 무한 반복을 막는다.
const authApi = axios.create(config);
let accessToken = null;
let refreshPromise = null;
let sessionVersion = 0;
const tokenListeners = new Set();

// 요청 전: API 경로를 맞추고 현재 토큰을 헤더에 넣는다.
api.interceptors.request.use(config => {
  config.url = apiPath(config.url);
  config._authToken = accessToken;
  config._sessionVersion = sessionVersion;

  if (accessToken) {
    config.headers.set('Authorization', 'Bearer ' + accessToken);
  } else {
    config.headers.delete('Authorization');
  }

  return config;
});

// 응답 후: 인증이 만료된 요청만 토큰 갱신 후 한 번 재시도한다.
api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config;
${t.preventReplay}    const isAuthRequest = /(?:^|\/)auth(?:\/|$)/.test(original?.url || '');

    if (!original || error.response?.status !== 401 || isAuthRequest
        || original._retried || original.signal?.aborted) {
      throw error;
    }

    original._retried = true;
    let token = accessToken;

    if (!token || token === original._authToken) {
      // 요청 중 로그아웃했다면 예전 요청으로 인증을 복구하지 않는다.
      if (original._sessionVersion !== sessionVersion) {
        throw error;
      }

      token = await refreshAccessToken();
    }

    if (!token || original.signal?.aborted) {
      throw error;
    }

    return api.request(original);
  },
);

export default api;
${i}
// 응답 처리: aidot-express의 { code, data } 등을 벗기고 일반 응답은 그대로 돌려준다.
export function unwrapResponse(response, { paged = false } = {}) {
  const body = response.data;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return body;
  }

  const isEnvelope = Object.hasOwn(body, 'data') && (
    'code' in body || 'header' in body || 'message' in body || Object.keys(body).length === 1
  );

  if (!isEnvelope) return body;
  return paged ? pageRows(body.data, body.header) : body.data;
}

export function errorMessage(error) {
  return error?.response?.data?.message
    || error?.message
    || '요청을 처리하지 못했습니다.';
}

export function isCanceled(error) {
  return axios.isCancel(error) || error?.name === 'AbortError';
}

// 디자이너의 /api/books와 직접 작성한 /books를 모두 지원한다.
export function apiPath(path) {
  const value = String(path || '');

  if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(value)) {
    throw new Error('Use a relative API path');
  }

  const basePath = new URL(baseURL, 'http://local.invalid').pathname.replace(/\/$/, '');
  const hasApiPrefix = value === '/api' || value.startsWith('/api/');

  if (basePath.endsWith('/api') && hasApiPrefix) {
    return value.slice(4) || '/';
  }

  return value;
}

export ${c}

// EventSource처럼 절대 주소가 필요한 클라이언트도 같은 서버 설정을 사용한다.
export function apiUrl(path) {
  const origin = globalThis.location?.origin || 'http://localhost';
  const relativePath = apiPath(path).replace(/^\//, '');

  return new URL(baseURL + '/' + relativePath, origin).href;
}

// :id 또는 {id}는 URL에 넣고, 나머지 값은 쿼리/본문으로 반환한다.
export function requestPath(template, values = {}) {
  const params = { ...values };

  function pathValue(name) {
    const value = values[name];

    if (value === undefined || value === null || value === '') {
      throw new Error('필수 경로 값이 없습니다: ' + name);
    }

    delete params[name];
    return encodeURIComponent(String(value));
  }

  const url = String(template)
    .replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, name) => pathValue(name))
    .replace(/\/:([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) => '/' + pathValue(name));

  return { url, params };
}

// 디자이너의 resultKey(예: rows, result.items)로 필요한 데이터를 선택한다.
export function resultValue(data, key) {
  if (!key) {
    return data;
  }

  let value = data;

  for (const part of key.split('.')) {
    value = value?.[part];
  }

  return value ?? data;
}

// 인증 Store와 Axios가 같은 메모리 토큰을 사용하도록 동기화한다.
export function setAccessToken(token) {
  sessionVersion++;
  accessToken = token || null;

  for (const listener of tokenListeners) {
    listener(accessToken);
  }
}

export function getAccessToken() {
  return accessToken;
}

export function onAccessTokenChange(listener) {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}

// 여러 요청이 동시에 401을 받아도 토큰 갱신은 한 번만 실행한다.
export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = requestAccessToken().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function requestAccessToken() {
  const version = sessionVersion;

  try {
    const response = await authApi.post(apiPath('/api/auth/refresh'), {});
    const data = unwrapResponse(response);

    // 갱신 도중 로그인/로그아웃했다면 그 상태를 우선한다.
    if (version !== sessionVersion) {
      return null;
    }

    setAccessToken(data?.accessToken);
    return accessToken;
  } catch {
    if (version === sessionVersion) {
      setAccessToken(null);
    }

    return null;
  }
}
`}}function T(){return{path:"src/stores/auth.js",source:"common",content:`import { ref, computed, onScopeDispose } from 'vue';
import { defineStore } from 'pinia';
import api, {
  unwrapResponse,
  setAccessToken,
  getAccessToken,
  onAccessTokenChange,
  refreshAccessToken,
} from '@/api/axios';

export const useAuthStore = defineStore('auth', () => {
  // 사용자와 인증 상태를 화면에 제공한다. 토큰은 디스크에 저장하지 않는다.
  const user = ref(null);
  const token = ref(getAccessToken());
  const authReady = ref(false);
  const loading = ref(false);
  const isAuthenticated = computed(() => !!token.value);

  let bootstrapPromise = null;
  let revision = 0;

  const unsubscribe = onAccessTokenChange(value => {
    token.value = value;

    if (!value) {
      user.value = null;
    }
  });

  onScopeDispose(unsubscribe);

  // 로그인 요청 중 로그아웃한 경우에는 늦은 응답을 적용하지 않는다.
  async function login(credentials) {
    const ownRevision = ++revision;
    loading.value = true;

    try {
      const response = await api.post('/api/auth/login', credentials);
      const data = unwrapResponse(response);

      if (ownRevision !== revision) {
        return null;
      }

      setAccessToken(data?.accessToken);
      user.value = data?.user || null;
      authReady.value = true;

      return data;
    } finally {
      if (ownRevision === revision) {
        loading.value = false;
      }
    }
  }

  // 새로고침 시 쿠키로 인증을 복원한다. 여러 화면이 호출해도 한 번만 실행한다.
  async function bootstrap() {
    if (authReady.value) {
      return isAuthenticated.value;
    }

    if (!bootstrapPromise) {
      bootstrapPromise = restoreSession().finally(() => {
        bootstrapPromise = null;
      });
    }

    return bootstrapPromise;
  }

  async function restoreSession() {
    const ownRevision = revision;
    const restored = await refreshAccessToken();

    if (restored && ownRevision === revision) {
      try {
        const response = await api.get('/api/auth/me');
        const data = unwrapResponse(response);

        if (ownRevision === revision) {
          user.value = data?.user || data || null;
        }
      } catch {
        if (ownRevision === revision) {
          clearLocal();
        }
      }
    }

    authReady.value = true;
    return isAuthenticated.value;
  }

  function clearLocal() {
    revision++;
    user.value = null;
    loading.value = false;
    authReady.value = true;
    setAccessToken(null);
  }

  async function logout() {
    clearLocal();

    try {
      await api.post('/api/auth/logout');
    } catch {
      // 통신 실패와 관계없이 이 화면의 로그인 상태는 이미 해제했다.
    }
  }

  return {
    user,
    authReady,
    loading,
    isAuthenticated,

    login,
    bootstrap,
    logout,
    clearLocal,
  };
});
`}}export{h as a,l as b,d as c,g as d,T as e,m as g,o as n,f as t};
