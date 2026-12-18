/** 템플릿 문자열 안은 내려받는 프로젝트의 실제 순차 실행 코드다. */
export const runnerSource = String.raw`import api from './api/axios.js';
import plan from './steps.json';

// Values stay in memory. Never log a response, a header, or the caller's input.
function resolve(field, values, results) {
  if (field.from) {
    const value = field.path ? get(results[field.from],field.path) : results[field.from];
    if (value == null) throw Error('Missing extracted value');
    return value;
  }
  if (field.null) return null;
  if (field.array) return field.array.map(child => resolve(child, values, results));
  if (field.entries) return Object.fromEntries(field.entries.map(([k,v]) => [k,resolve(v, values, results)]));
  const raw = String(values[field.input] ?? '');
  if (!raw) throw Error('Missing input');
  if (field.kind === 'string') return raw;
  const parsed = JSON.parse(raw);
  if (field.kind !== 'json' && typeof parsed !== field.kind) throw Error('Check the field type');
  if (typeof parsed === 'number' && !Number.isFinite(parsed)) throw Error('Invalid number');
  return parsed;
}

function get(obj, path) {
  for (const name of path.match(/[\w$]+/g)) {
    if (obj == null || !Object.hasOwn(obj,name)) return undefined;
    obj = obj[name];
  }
  return obj;
}

function matches(actual, op, expected) {
  const empty = actual == null || actual === '' || (Array.isArray(actual) && !actual.length);
  switch (op) {
    case 'exists': return actual != null;
    case 'empty': return empty;
    case 'notEmpty': return !empty;
    case 'eq': return String(actual) === String(expected);
    case 'ne': return String(actual) !== String(expected);
    case 'gt': return Number(actual) > Number(expected);
    case 'lt': return Number(actual) < Number(expected);
    case 'contains': return Array.isArray(actual)
      ? actual.some(x => String(x) === String(expected))
      : String(actual ?? '').includes(String(expected));
    case 'matches': return new RegExp(expected).test(String(actual ?? ''));
    default: return false;
  }
}

function pause(ms,signal) {
  return new Promise(done => {
    const timer = setTimeout(finish,ms);
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener('abort',finish);
      done();
    }
    signal.addEventListener('abort',finish,{once:true});
  });
}

// A scenario can modify data. Call only on explicit submission, once per click.
export async function run(values, signal, report) {
  const results = Object.create(null);
  const read = descriptor => resolve(descriptor,values,results);
  for (const step of plan.steps) {
    if (signal.aborted) break;
    let status = 0;
    let ok = false;
    try {
      // Resolve and encode each dynamic path segment separately.
      const path = step.path.split('/').slice(1).map((name,i) => {
        if (!step.pathFields[i]) return name;
        const value = String(read(step.pathFields[i]));
        if (!value || value === '.' || value === '..') throw Error('Invalid path segment');
        return encodeURIComponent(value);
      });
      const query = new URLSearchParams(step.query.map(([k,v]) => [k, String(read(v))]));
      const url = '/' + path.join('/') + (query.size ? '?' + query : '');
      const headers = Object.fromEntries(step.headers.map(([k,v]) => [k,String(read(v))]));
      const data = step.data ? JSON.stringify(read(step.data)) : undefined;
      if (data !== undefined) headers['Content-Type'] = 'application/json';

      // The shared adapter returns the same response shape for every request.
      // A 404 can be the expected outcome after a DELETE, so check it below.
      const response = await api.request({
        method:step.method, url, data, headers, signal, withCredentials:false,
        validateStatus: () => true,
      });
      status = response.status;
      for (const [key,field] of step.extracts) results[key] = get(response.data,field);
      const statusOk = step.expectStatus.split(',').some(code => {
        const value = code.trim().toLowerCase();
        return value.endsWith('xx') ? value[0] === String(status)[0] : Number(value) === status;
      });
      ok = statusOk && step.assertions.every(rule =>
        matches(get(response.data,rule.path),rule.op,rule.expected ? read(rule.expected) : null));
    } catch {
      // Keep request and response contents out of the UI, including error bodies.
    }
    if (signal.aborted) break;
    report({ok,status});
    if (!ok && step.stopOnFailure) break;
    if (step.delayMs) await pause(step.delayMs,signal);
  }
}
`;

