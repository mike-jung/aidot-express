// Query names can themselves contain personal data. Only keep a short,
// numeric pagination allowlist, rejecting ambiguous duplicate parameters.
const paging = ['page','pageSize','limit','offset'];
export function redactUrl(value) {
  try {
    const url = new URL(String(value), 'http://redaction.invalid');
    const route=url.pathname.split('/').map((v,i,parts)=>{
      if(!v)return v;
      if(/^(?:password|reset|token|access_token|secret|ticket|email|phone|key|code|verify)$/i.test(parts[i-1])||
        /[%@=+;]|\d{4,}|^[0-9]+$|^[0-9a-f]{24,}|^[a-z0-9_-]{40,}/i.test(v)||
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v))return ':redacted';
      return v;
    }).join('/');
    if (/^\/api\/(?:(?:workspace-)?lab\/|admin\/(?:mci-lab|remote-support)(?:\/|$))/i.test(url.pathname)) return route;
    const safe = new URLSearchParams();
    for (const key of paging) {
      const values = url.searchParams.getAll(key);
      if (values.length === 1 && /^(?:0|[1-9]\d{0,5})$/.test(values[0])) safe.set(key, values[0]);
    }
    return route + (safe.size ? '?' + safe.toString() : '');
  } catch { return '[invalid URL]'; }
}
