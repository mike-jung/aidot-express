// Only server-owned configuration selects the Ollama origin and credentials.
import { isIP } from 'node:net';

export function gemmaEndpoint(origin = process.env.AIDOT_GEMMA_URL) {
  let url;
  const bad = () => Object.assign(Error('AIDOT_GEMMA_URL에 유효한 Ollama 기본 주소를 지정하세요.'), {status:503});
  try { url = new URL(origin || 'http://127.0.0.1:11434'); }
  catch { throw bad(); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') throw bad();
  const host = url.hostname.replace(/^\[|\]$/g,'').toLowerCase();
  const local = ['localhost','127.0.0.1','::1'].includes(host);
  const v = isIP(host), parts = host.split('.').map(Number);
  const pin = process.env.AIDOT_GEMMA_TLS_SHA256;
  if (pin && (local || url.protocol !== 'https:' || !v || !/^(?:[0-9a-f]{64}|(?:[0-9a-f]{2}:){31}[0-9a-f]{2})$/i.test(pin)))
    throw Object.assign(Error('AIDOT_GEMMA_TLS_SHA256에는 원격 HTTPS IP의 인증서 SHA-256 지문을 지정하세요.'), {status:503});
  if (!local) {
    if (v === 4 && (parts[0] === 0 || parts[0] === 127 || parts[0] >= 224 || parts[0] === 169 && parts[1] === 254)) throw bad();
    if (v === 6 && (host === '::' || host.startsWith('::ffff:') || /^(fe[89ab]|ff)/.test(host))) throw bad();
    if (url.protocol === 'http:') {
      const privateIp = v === 4 && (parts[0] === 10 || parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31 || parts[0] === 192 && parts[1] === 168) || v === 6 && /^f[cd]/.test(host);
      if (!privateIp || process.env.AIDOT_GEMMA_ALLOW_PRIVATE_HTTP !== 'true')
        throw Object.assign(Error('원격 Ollama는 HTTPS를 사용하세요. 승인된 사설망의 HTTP는 사설 IP와 AIDOT_GEMMA_ALLOW_PRIVATE_HTTP=true가 필요합니다.'), {status:503});
    }
  }
  return { endpoint:url.origin, remote:!local };
}

export function ollamaHeaders(headers) {
  const result = new Headers(headers);
  const token = process.env.AIDOT_GEMMA_TOKEN;
  if (token) {
    if (token.length > 8192 || /[^\x21-\x7e]/.test(token)) throw Error('Invalid Ollama API token configuration.');
    result.set('Authorization','Bearer '+token);
  }
  return result;
}

export function matchesGemmaEndpoint(saved, current = gemmaEndpoint()) {
  return saved.endpoint ? saved.endpoint === current.endpoint : !current.remote;
}

export async function ollamaFetch(route, options, configured) {
  const {endpoint} = gemmaEndpoint(configured);
  assertSameCredentialOrigin(endpoint);
  const url = new URL(route,endpoint);
  if(url.origin!==endpoint) throw Error('Unexpected Ollama request origin.');
  const init={...options,headers:ollamaHeaders(options.headers),redirect:'error'};
  if(process.env.AIDOT_GEMMA_TLS_SHA256) {
    const {pinnedFetch} = await import('../../../src/core/ipTls.cjs');
    return pinnedFetch(url,init,process.env.AIDOT_GEMMA_TLS_SHA256);
  }
  return fetch(url,init);
}


// An operator must explicitly rotate or remove the bound secret before changing its destination.
export function assertSameCredentialOrigin(endpoint) {
  if ((process.env.AIDOT_GEMMA_TOKEN || process.env.AIDOT_GEMMA_TLS_SHA256) && endpoint !== gemmaEndpoint().endpoint)
    throw Object.assign(Error('서버에 등록된 토큰 또는 인증서의 주소와 일치하지 않습니다.'), {status: 409});
}
