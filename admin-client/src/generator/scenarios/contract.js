/**
 * 시나리오의 실행 구조만 내보낸다. 요청값을 가린 뒤 원본 객체를 복제하지 않는다.
 * API 경로는 관리자 라우트를 뺀 서버 카탈로그에서만 가져온다.
 */
const name = /^[a-zA-Z_$][\w$.-]{0,79}$/;
const unsafe = /(?:^|\.)(?:__proto__|prototype|constructor)(?:\.|$)/;
const variable = /^\$\{([a-zA-Z_$][\w$.]*)\}$/;
const jsonTokens = /"(?:[^"\\]|\\.)*"|\$\{([a-zA-Z_$][\w$.]*)\}/g;
const secretHeader = /auth|cookie|credential|token|secret|password|(?:-|^)key$|session|csrf|xsrf|^proxy-|^sec-|^origin$|^host$|^referer$|^content-(length|type)$|^connection$|^upgrade$/i;
const ops = new Set(['exists','notEmpty','empty','eq','ne','contains','gt','lt','matches']);
const methods = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);
const validName = k => name.test(k) && !unsafe.test(k);
const safePath = k => /^[a-zA-Z_$][\w$]*(?:\.[a-zA-Z_$][\w$]*|\[\d{1,7}\])*$/.test(k) && !unsafe.test(k) && k.length < 256;

export class ScenarioExportError extends Error {
  constructor(code, step) { super(code); this.code = code; this.step = step; }
}

function segments(path) { return path.replace(/\/$/, '').split('/').slice(1); }

// Prefer a literal route to a matching dynamic route, e.g. /api/snack/list over /:id.
function registeredPath(routes, method, path, number) {
  if (!methods.has(method) || !path.startsWith('/api/') || /[?#\\]/.test(path)) {
    throw new ScenarioExportError('route', number);
  }
  const values = segments(path);
  const matches = routes.filter(r => !r.isAdmin && r.method === method && typeof r.fullPath === 'string')
    .map(r => segments(r.fullPath))
    .filter(parts => parts.length === values.length && parts[0] === 'api' && parts[1]?.toLowerCase() !== 'admin'
      && parts.every((part, i) => /^:[A-Za-z_]\w*$/.test(part)
        ? !!values[i] : /^[a-zA-Z0-9_-]+$/.test(part) && part === values[i]))
    .sort((a,b) => a.filter(p=>p.startsWith(':')).length - b.filter(p=>p.startsWith(':')).length);
  if (!matches.length) throw new ScenarioExportError('route', number);
  return matches[0];
}

export function scenarioContract(scenario, routes) {
  if (!Array.isArray(scenario?.steps) || !scenario.steps.length) throw new ScenarioExportError('empty');
  const inputs = [];
  const bindings = new Map();
  const previous = new Map();
  let omittedHeaders = 0;
  let index = 0;
  let extractionId = 0;
  const check = key => {
    if (!validName(key)) throw new ScenarioExportError('key', index);
    return key;
  };
  const responsePath = key => {
    if (!safePath(key)) throw new ScenarioExportError('key', index);
    return key;
  };
  // Input values, including inputVars, remain in the original workspace.
  function slot(value, label, kind = 'string') {
    const ref = typeof value === 'string' ? variable.exec(value)?.[1] : undefined;
    if (ref && previous.has(ref)) return { from: previous.get(ref) };
    if (ref?.includes('.')) {
      const [base,...rest] = ref.split('.');
      if (previous.has(base)) return { from:previous.get(base), path:responsePath(rest.join('.')) };
    }
    if (ref && bindings.has(ref)) return { input: bindings.get(ref), kind };
    const key = 'v' + (inputs.length + 1);
    const mask = /password|passwd|pwd|token|secret|auth|credential|session|cookie|api[-_]?key/i.test(label);
    inputs.push({ key, label: index + ' · ' + label, kind, mask });
    if (ref) bindings.set(ref, key);
    return { input: key, kind };
  }
  function body(value, label, bare) {
    if (Array.isArray(value)) return { array: value.map((item,i) => body(item, label + '[' + i + ']', bare)) };
    if (value && typeof value === 'object') {
      return { entries: Object.entries(value).map(([k,v]) => [check(k), body(v, label + '.' + k, bare)]) };
    }
    if (value === null) return { null: true };
    return slot(value, label, bare.has(value) ? 'json' : typeof value);
  }
  function parseBody(text) {
    const bare = new Set();
    const src = text.replace(jsonTokens, (part,ref) => {
      if (!ref) return part;
      bare.add(part);
      return JSON.stringify(part);
    });
    let value;
    try { value = JSON.parse(src); }
    catch { throw new ScenarioExportError('json', index); }
    return body(value,'body',bare);
  }
  const steps = scenario.steps.map((s,i) => {
    index = i + 1;
    const method = String(s.method || 'GET').toUpperCase();
    const path = String(s.fullPath || '');
    const route = registeredPath(routes, method, path, index);
    const values = segments(path);
    const pathFields = route.map((part,n) => {
      if (!part.startsWith(':')) return null;
      return slot(values[n] === part ? '${' + part.slice(1) + '}' : values[n], part);
    });
    const query = (s.queryParams || []).filter(p=>p.key).map(p => [check(p.key),slot(p.value,'query.'+p.key)]);
    const rawHeaders = new Map();
    for (const [k,v] of [...Object.entries(scenario.defaultHeaders || {}), ...(s.headers || []).map(h=>[h.key,h.value])]) {
      if (!k) continue;
      if (secretHeader.test(k)) { omittedHeaders++; continue; }
      rawHeaders.set(check(k).toLowerCase(), v);
    }
    const headers = [...rawHeaders].map(([k,v]) => [k,slot(v,'header.'+k)]);
    const data = ['POST','PUT','PATCH'].includes(method) && s.body?.trim() ? parseBody(s.body) : null;
    const expectStatus = String(s.expectStatus || '2xx').trim() || '2xx';
    if (!/^[1-5](?:\d\d|xx)(?:\s*,\s*[1-5](?:\d\d|xx))*$/i.test(expectStatus)) {
      throw new ScenarioExportError('status', index);
    }
    const extracts = (s.extractions || []).filter(e=>e.varName && e.jsonPath).map(e=>{
      const key = 'result' + (++extractionId);
      previous.set(check(e.varName), key);
      return [key,responsePath(e.jsonPath)];
    });
    const assertions = (s.assertions || []).filter(a=>a.path).map(a=>{
      const op = a.op || 'exists';
      if (!ops.has(op)) throw new ScenarioExportError('key',index);
      const path = responsePath(a.path);
      const expected = ['exists','notEmpty','empty'].includes(op) ? null : slot(a.value, 'check.' + path);
      return { path, op, expected };
    });
    return {
      method, path: '/' + route.join('/'), pathFields, query, headers, data, expectStatus,
      extracts, assertions, stopOnFailure: s.stopOnFailure !== false,
      delayMs: Math.min(60000,Math.max(0,Number(s.delayMs)||0)),
    };
  });
  return { inputs, steps, omittedHeaders };
}
