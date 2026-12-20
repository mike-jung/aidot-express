// Query names can themselves contain personal data. Only keep a short,
// numeric pagination allowlist, rejecting ambiguous duplicate parameters.
const paging = ['page','pageSize','limit','offset'];
export function redactUrl(value) {
  try {
    const url = new URL(String(value), 'http://redaction.invalid');
    if (/^\/api\/(?:(?:workspace-)?lab\/|admin\/(?:mci-lab|remote-support)(?:\/|$))/i.test(url.pathname)) return url.pathname;
    const safe = new URLSearchParams();
    for (const key of paging) {
      const values = url.searchParams.getAll(key);
      if (values.length === 1 && /^(?:0|[1-9]\d{0,5})$/.test(values[0])) safe.set(key, values[0]);
    }
    return url.pathname + (safe.size ? '?' + safe.toString() : '');
  } catch { return '[invalid URL]'; }
}
