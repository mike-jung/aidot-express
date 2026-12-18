import { parseTemplate } from './apiRequestDraft.js';
import { inputName, isInputRequired, validateInputs } from '../../../src/core/requestRules.js';

const supported = new Set(['string', 'integer', 'number', 'boolean', 'array', 'object']);

// The server has already resolved aliases into the public request name.
// Never use SQL or MCI field names to synthesize additional request keys.
export function parameterHints(items, paths, supportsBody) {
  const seen = new Set();
  const hints = [];
  for (const item of Array.isArray(items) ? items : []) {
    const name = item?.name;
    if (!inputName(name) || seen.has(name) || (item.type != null && !supported.has(item.type))) continue;
    const path = item.in === 'path';
    if (path !== paths.includes(name)) continue;
    if (!path && item.in !== 'query' && !(item.in === 'body' && supportsBody)) continue;
    seen.add(name);
    let value = item.example;
    if (item.type === 'number' || item.type === 'integer') value = Number.isFinite(value) ? value : null;
    else if (item.type === 'boolean') value = value === true || value === 'true';
    else if (item.type === 'array') {
      const fields = Array.isArray(item.itemRules)
        ? item.itemRules.filter(r => inputName(r.name) && r.required) : [];
      value = item.minItems > 0 && fields.length
        ? [Object.fromEntries(fields.map(r => [r.name, r.type === 'string' ? '' : null]))] : [];
    }
    else if (item.type === 'object') value = {};
    else value = typeof value === 'string' ? value : '';
    const partial = item.in === 'body' && item.partial === true && item.required === false;
    // Older servers did not send source or typed. A guessed type can help
    // populate the editor but must never become a constraint on its own.
    const required = path || item.required === true;
    const condition = item.requiredIf;
    const requiredIf = inputName(condition?.field) && Object.hasOwn(condition, 'equals') ? condition : undefined;
    hints.push({ ...item, type: item.type ?? 'string', value, partial, required, requiredIf,
      unknown: !required && !requiredIf && (item.unknown === true || typeof item.required !== 'boolean') });
  }
  return hints;
}

export function editorRow(hint) {
  if (hint.type === 'array' || hint.type === 'object')
    return { key: hint.name, type: 'json', value: JSON.stringify(hint.value, null, 2) };
  return { key: hint.name, type: hint.type === 'integer' ? 'number' : hint.type, value: hint.value ?? '' };
}

// Evaluate final, expanded values, in the same order as mergeParams(req).
// Preserve duplicates in the query as arrays instead of silently losing them.
function resolvedInputs(hints, request) {
  const query = Object.create(null);
  for (const [key, value] of new URL(request.url, 'https://localhost').searchParams) {
    if (!Object.hasOwn(query, key)) query[key] = value;
    else if (Array.isArray(query[key])) query[key].push(value);
    else query[key] = [query[key], value];
  }
  const body = readBodyObject(request.body || '') || {};
  const path = request.pathParams || {};
  const params = { ...query, ...body, ...path };
  const rules = hints.map(h => {
    const fromUrl = Object.hasOwn(path, h.name) || !Object.hasOwn(body, h.name) && Object.hasOwn(query, h.name);
    return fromUrl && h.typed && h.coerce !== false && ['integer', 'number', 'boolean'].includes(h.type)
      ? { ...h, coerce: true } : h;
  });
  return { rules, params };
}

export function activeRequirements(hints, request) {
  const { rules, params } = resolvedInputs(hints, request);
  return new Set(rules.filter(h => isInputRequired(h, params)).map(h => h.name));
}

export function requestFieldIssues(hints, request, pending = null) {
  if (!hints.length) return [];
  const { rules, params } = resolvedInputs(hints, request);
  const issues = [];
  const seen = new Set();
  for (const { field, code, row, itemField, itemCode } of validateInputs(rules, params)) {
    if (!field || seen.has(field)) continue;
    if (pending?.(params[field])) continue;
    // A captured value may be unknown in row one. Keep checking static
    // siblings and later rows before the first write in a collection.
    if (pending && code === 'items') {
      const nested = rules.find(h=>h.name===field)?.itemRules || [];
      for (const [index,item] of params[field].entries()) {
        if (pending(item)) continue;
        const problem = !item || typeof item!=='object' || Array.isArray(item)
          ? {code:'type'}
          : validateInputs(nested.filter(h=>!pending(item[h.name])),item)[0];
        if (problem) {
          issues.push({name:field,reason:'items',row:index+1,itemField:problem.field,itemCode:problem.code});
          seen.add(field);
          break;
        }
      }
      continue;
    }
    seen.add(field);
    const reason = code !== 'required' ? code : params[field] === null ? 'nullValue'
      : Object.hasOwn(params, field) ? 'blank' : 'missing';
    issues.push({ name: field, reason, unknown: false, ...(code === 'items' && { row, itemField, itemCode }) });
  }
  const update = rules.filter(h => h.partial);
  if (update.length && !update.some(h => Object.hasOwn(params, h.name))) issues.push({ reason: 'chooseChange' });
  return issues;
}

// Echo only field identifiers, never a server error/SQL fragment or user values.
export function responseFields(status, text) {
  if (status !== 400 && status !== 422) return [];
  const payload = readBodyObject(text);
  const fields = Array.isArray(payload?.fields) ? [...payload.fields] : [];
  if (Array.isArray(payload?.errors)) fields.push(...payload.errors.slice(0, 50).map(error => error?.field));
  return [...new Set(fields.filter(inputName))].slice(0, 50);
}

export function readBodyObject(source, allowTemplate = false) {
  if (!source.trim()) return {};
  try {
    const parsed = allowTemplate ? parseTemplate(source) : JSON.parse(source);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// Preserve every existing JSON token (including integers beyond JS safe precision).
// The caller must first validate the object and filter out existing keys.
export function appendBodyKeys(source, hints) {
  if (!hints.length) return source;
  const entries = Object.fromEntries(hints.map(h => [h.name, h.value]));
  const proposed = JSON.stringify(entries, null, 2);
  const end = source.lastIndexOf('}');
  const before = source.slice(0, end).trimEnd();
  if (!source.trim() || before.endsWith('{')) return proposed;
  return before + ',\n' + proposed.slice(2, -2) + source.slice(before.length);
}
