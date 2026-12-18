// Resolve a copy only at send time. Keep the template intact for history and exports.
const token = /\{\{\s*([^{}\s]+)\s*\}\}/g;
const wholeToken = /^\{\{\s*([^{}\s]+)\s*\}\}$/;
const jsonParts = /"(?:[^"\\]|\\.)*"|\{\{\s*([^{}\s]+)\s*\}\}/g;
const pathSlot = /:([A-Za-z_]\w*)/g;

export class DraftError extends Error {
  constructor(key, name = '') {
    super(key);
    this.key = key;
    this.field = name;
  }
}

function resolve(variables, name) {
  const value = Object.hasOwn(variables, name) ? variables[name] : null;
  if (value == null || value === '') throw new DraftError('missingVariable', name);
  return value;
}

function interpolate(text, variables) {
  return String(text ?? '').replace(token, (_, name) => String(resolve(variables, name)));
}

function parseJson(source) {
  try { return JSON.parse(source); }
  catch { throw new DraftError('invalidJson'); }
}

// Inspect keys without resolving variables or changing the source used for sending.
export function parseTemplate(source) {
  return parseJson(source.replace(jsonParts, (part, name) => name ? JSON.stringify(part) : part));
}

// Quoted placeholders are always strings. Bare placeholders can be numbers,
// booleans or JSON values, but never inject JSON syntax into a sibling field.
export function renderJson(source, variables) {
  const body = source.replace(jsonParts, (part, name) => {
    if (!name) {
      if (!part.includes('{{')) return part;
      const text = parseJson(part);
      return JSON.stringify(interpolate(text, variables));
    }
    const value = resolve(variables, name);
    if (typeof value === 'string') {
      try { return JSON.stringify(JSON.parse(value)); }
      catch { /* Plain text is encoded as a JSON string. */ }
    }
    return JSON.stringify(value);
  });
  parseJson(body);
  return body;
}

export function fieldBody(fields, variables = null) {
  const rows = [];
  const keys = new Set();
  for (const f of fields) {
    if (!f.key) continue;
    if (keys.has(f.key)) throw new DraftError('duplicateKey', f.key);
    keys.add(f.key);
    const text = String(f.value ?? '');
    let encoded;
    if (f.type === 'number') {
      const name = wholeToken.exec(text.trim())?.[1];
      if (name && !variables) encoded = text.trim();
      else {
        const n = (name ? String(resolve(variables, name)) : text).trim();
        if (n && (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(n) || !Number.isFinite(Number(n)))) {
          throw new DraftError('invalidNumber', f.key);
        }
        encoded = n || 'null';
      }
    } else if (f.type === 'boolean') {
      encoded = text === 'true' ? 'true' : 'false';
    } else if (f.type === 'json') {
      encoded = text.trim() || 'null';
      if (variables) encoded = renderJson(encoded, variables);
      else parseTemplate(encoded);
    } else {
      encoded = JSON.stringify(variables ? interpolate(text, variables) : text);
    }
    rows.push('  ' + JSON.stringify(f.key) + ': ' + encoded);
  }
  return rows.length ? '{\n' + rows.join(',\n') + '\n}' : '{}';
}

export function draftUrl(fullPath, draft, variables = null) {
  const expand = v => variables ? interpolate(v, variables) : String(v ?? '');
  const segment = value => {
    // Even percent-escaped dot segments can be normalised by the browser.
    if (value === '.' || value === '..') {
      if (variables) throw new DraftError('invalidRequest');
      return '';
    }
    return encodeURIComponent(value);
  };
  const path = fullPath.replace(pathSlot, (_, key) => {
    const value = expand(draft.pathParams[key]);
    if (variables && !value.trim()) throw new DraftError('missingPath', key);
    return segment(value);
  });
  const url = variables ? path.replace(token, (_, name) => segment(resolve(variables, name))) : path;
  if (variables && /(?:^|\/)\.{1,2}(?:\/|$)/.test(url)) throw new DraftError('invalidRequest');
  const query = draft.queryParams.filter(p => p.enabled !== false && p.key)
    .map(p => encodeURIComponent(expand(p.key)) + '=' + encodeURIComponent(expand(p.value))).join('&');
  return query ? url + (url.includes('?') ? '&' : '?') + query : url;
}

export function prepareRequest(route, draft, variables, adminToken) {
  const url = draftUrl(route.fullPath, draft, variables);
  const headers = new Headers();
  for (const row of draft.headers) {
    if (row.enabled === false || !row.key) continue;
    const key = interpolate(row.key, variables);
    const value = interpolate(row.value, variables);
    try { headers.set(key, value); }
    catch { throw new DraftError('invalidHeader', row.key); }
  }
  if (draft.useAdminToken && adminToken && !headers.has('Authorization')) {
    headers.set('Authorization', 'Bearer ' + adminToken);
  }
  let body;
  if (draft.bodyFields) body = fieldBody(draft.bodyFields, variables);
  else if (draft.body.trim()) body = renderJson(draft.body, variables);
  if (body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  // Preserve decoded path values only on the transient request. URL values
  // (including escaped slashes) must win over same-named body/query fields.
  const pathParams = Object.create(null);
  for (const [, key] of route.fullPath.matchAll(pathSlot)) {
    pathParams[key] = interpolate(draft.pathParams[key], variables);
  }
  return { url, headers, body, pathParams };
}
