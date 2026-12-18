// Compile only the CRUD generator's UPDATE grammar. Never build identifiers
// from request keys and never drop or weaken a predicate.
const ident = '(?:[a-z_]\\w*|`[a-z_]\\w*`|"[a-z_]\\w*")';
const schema = '(?:[a-z_]\\w*|`[a-z_][\\w-]*`|"[a-z_][\\w-]*")';
const start = new RegExp('^UPDATE\\s+((?:' + schema + '\\.)?' + ident + ')\\s+SET\\s+', 'i');
const term = new RegExp('^(' + ident + ')\\s*=\\s*:([a-z_]\\w*)$', 'i');
const reserved = new Set(['__proto__', 'prototype', 'constructor']);
const plans = new Map(); // Only original templates. Do not cache 2^N field selections.
const legacy = new WeakMap();
const badInput = message => Object.assign(new Error(message), { status: 400 });

function compile(template) {
  const sql = template.trim().replace(/;$/, '').trimEnd();
  const head = start.exec(sql);
  if (!head) return null;
  const pieces = sql.slice(head[0].length).split(/\s+WHERE\s+/i);
  if (pieces.length !== 2) return null;

  const columns = new Set(), binds = new Set();
  const fields = [], keys = [];
  for (const [terms, target] of [[pieces[0].split(','), fields], [pieces[1].split(/\s+AND\s+/i), keys]]) {
    for (const value of terms) {
      const match = term.exec(value.trim());
      if (!match) return null;
      const column = match[1].replace(/[`"]/g, '');
      const bind = match[2];
      if (reserved.has(bind) || reserved.has(column) || columns.has(column.toLowerCase()) ||
          binds.has(bind.toLowerCase())) return null;
      columns.add(column.toLowerCase());
      binds.add(bind.toLowerCase());
      target.push(Object.freeze({ column, bind, text: match[0] }));
    }
  }
  return Object.freeze({ table: head[1], fields: Object.freeze(fields), keys: Object.freeze(keys),
    where: pieces[1], sql });
}

export function describeUpdate(sql) {
  if (typeof sql !== 'string' || sql.length > 32768) return null;
  if (plans.has(sql)) return plans.get(sql);
  const plan = compile(sql);
  if (plan) {
    if (plans.size >= 128) plans.delete(plans.keys().next().value);
    plans.set(sql, plan);
  }
  return plan;
}

function scalar(value) {
  if (value === null || ['bigint', 'boolean', 'string'].includes(typeof value) ||
      Number.isFinite(value) || Buffer.isBuffer(value) || value instanceof Date) return value;
  throw badInput('수정할 값과 조회 조건에는 단일 값을 입력하세요.');
}

/** Use an SQL-owned allow-list, in SQL order. Missing/undefined means keep.
 * Explicit null clears a nullable field. The database enforces NOT NULL. */
export function prepareUpdate(sql, values) {
  const plan = describeUpdate(sql);
  if (!plan) throw new Error('부분 수정은 SET 열 = :값 WHERE 키 = :키 형식만 지원합니다. 수식이나 별도 조건은 전용 SQL과 db.execute를 사용하세요.');
  if (values == null || typeof values !== 'object' || Array.isArray(values)) {
    throw badInput('수정할 항목을 객체로 전달하세요.');
  }
  const params = {}, assignments = [];
  for (const { bind, text } of plan.fields) {
    if (!Object.hasOwn(values, bind) || values[bind] === undefined) continue;
    assignments.push(text);
    params[bind] = scalar(values[bind]);
  }
  if (!assignments.length) throw badInput('수정할 항목을 하나 이상 보내세요.');
  for (const { bind } of plan.keys) {
    const value = Object.hasOwn(values, bind) ? values[bind] : undefined;
    if (value == null || (typeof value === 'string' && value.trim() === '')) {
      throw badInput('수정 대상 조건이 누락되었습니다. (' + bind + ')');
    }
    params[bind] = scalar(value);
  }
  return {
    sql: 'UPDATE ' + plan.table + ' SET ' + assignments.join(', ') + ' WHERE ' + plan.where,
    params
  };
}

// Earlier generated services pass fillPlaceholders(sql, params) straight to
// db.execute. Preserve that helper's public result and remember omission out of
// band. HTTP parameters cannot opt an arbitrary statement into this path.
export function rememberUpdate(sql, input, filled) {
  if (typeof sql !== 'string' || !/^\s*UPDATE\b/i.test(sql)) return;
  const missing = Object.keys(filled).filter(k => input == null || !Object.hasOwn(input, k) || input[k] === undefined);
  if (missing.length || describeUpdate(sql)) legacy.set(filled, { sql, missing });
}

export function legacyUpdateInput(sql, params) {
  const entry = legacy.get(params);
  if (!entry || entry.sql !== sql) return null;
  if (!describeUpdate(sql)) {
    // A custom expression is opaque. Never turn omitted bindings into writes.
    throw badInput('이 UPDATE 문에는 모든 매개변수가 필요합니다. 누락된 값을 확인하세요.');
  }
  const supplied = { ...params };
  for (const name of entry.missing) delete supplied[name];
  return supplied;
}

// Only translate an explicit NOT NULL violation in the update API. Do not
// expose driver SQL, raw parameter lists or schema names to the caller.
export function updateError(err) {
  if (err?.errno === 1048 || err?.code === 'ER_BAD_NULL_ERROR' ||
      err?.code === 'SQLITE_CONSTRAINT_NOTNULL' || err?.errcode === 1299 ||
      err?.code === '23502' || err?.errorNum === 1407) {
    return badInput('비울 수 없는 항목에 null을 보냈습니다. 기존 값을 유지하려면 해당 항목을 빼세요.');
  }
  return err;
}
