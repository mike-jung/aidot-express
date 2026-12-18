// Direct, named INSERT statements from the workspace SQL editor. Leave SQL
// expressions, multi-row statements, procedures and INSERT ... SELECT alone.
const ident = '(?:[a-z_]\\w*|`[a-z_]\\w*`|"[a-z_]\\w*")';
const schema = '(?:[a-z_]\\w*|`[a-z_][\\w-]*`|"[a-z_][\\w-]*")';
const insert = new RegExp('^INSERT\\s+INTO\\s+(?:(' + schema + ')\\.)?(' + ident
  + ')\\s*\\(([^()]+)\\)\\s*VALUES\\s*\\(([^()]+)\\)\\s*;?$', 'i');
const columnId = new RegExp('^'+ident+'$', 'i');
const unquote = value => value?.replace(/[`"]/g,'');
const reserved = new Set(['__proto__','prototype','constructor']);

export function describeInsert(sql) {
  if (typeof sql !== 'string' || sql.length > 32768) return null;
  const match = insert.exec(sql.trim());
  if (!match) return null;
  const columns = match[3].split(',').map(s=>s.trim());
  const values = match[4].split(',').map(s=>s.trim());
  if (columns.length !== values.length) return null;
  const fields = [];
  for (const [i, name] of columns.entries()) {
    if (!columnId.test(name) || !/^:[a-z_]\w*$/i.test(values[i])) return null;
    const column = unquote(name), bind = values[i].slice(1);
    if (reserved.has(column) || reserved.has(bind)) return null;
    fields.push({column, bind});
  }
  return { schema: unquote(match[1]), table: unquote(match[2]), fields };
}

// An explicit placeholder writes a value even if the table declares a default.
// Auto-generated identifiers are the exception (NULL asks for the next ID).
export function requiredForInsert(column) {
  if (!column || typeof column.nullable !== 'boolean') return undefined;
  if (/\bauto_increment\b/i.test(column.extra || '') || column.identity) return false;
  return !column.nullable;
}

const blank = value => value == null || (typeof value === 'string' && value.trim() === '');
export class RequestFieldsError extends Error {
  constructor(fields) {
    const unique = [...new Set(fields)];
    super('필수 요청 항목을 입력해 주세요. (' + unique.join(', ') + ')');
    this.status = 400;
    this.fields = unique;
  }
}

async function readColumns(plan, adapter, query) {
  const {schema,table} = plan;
  if (adapter === 'sqlite') {
    // Only identifiers accepted above, never a request key or value.
    const prefix = schema ? '"' + schema + '".' : '';
    const {rows} = await query('PRAGMA '+prefix+'table_info("'+table+'")',{});
    return rows.map(r=>({name:r.name,nullable:!r.notnull,
      identity:!!r.pk && /^integer$/i.test(r.type) && rows.filter(c=>c.pk).length===1}));
  }
  if (adapter === 'mariadb') {
    const {rows} = await query(
      'SELECT COLUMN_NAME, IS_NULLABLE, EXTRA, DATA_TYPE, COLUMN_TYPE, CHARACTER_MAXIMUM_LENGTH FROM INFORMATION_SCHEMA.COLUMNS '+
      'WHERE TABLE_SCHEMA = '+(schema ? ':schema' : 'DATABASE()')+' AND TABLE_NAME = :table',
      schema ? {schema,table} : {table});
    return rows.map(r=>({name:r.COLUMN_NAME ?? r.column_name,
      type:r.DATA_TYPE ?? r.data_type,columnType:r.COLUMN_TYPE ?? r.column_type,
      maxLength:Number(r.CHARACTER_MAXIMUM_LENGTH ?? r.character_maximum_length) || null,
      nullable:(r.IS_NULLABLE ?? r.is_nullable)==='YES',extra:r.EXTRA ?? r.extra}));
  }
  if (adapter === 'oracle') {
    const {rows} = await query(
      'SELECT COLUMN_NAME, NULLABLE, IDENTITY_COLUMN FROM ALL_TAB_COLUMNS WHERE OWNER = '+
      (schema ? ':owner' : "SYS_CONTEXT('USERENV','CURRENT_SCHEMA')")+' AND TABLE_NAME = :tableName',
      {tableName:table.toUpperCase(),...(schema && {owner:schema.toUpperCase()})});
    return rows.map(r=>({name:r.COLUMN_NAME,nullable:r.NULLABLE==='Y',identity:r.IDENTITY_COLUMN==='YES'}));
  }
  return [];
}

// Reuse an in-flight lookup per table. Switching workspace pools automatically
// discards the previous schema. Never retain user values, rows or failed reads.
const schemas = new WeakMap();
export async function columnsFor(pool,plan,adapter,query) {
  if (!pool) return [];
  let cache = schemas.get(pool);
  if (!cache) schemas.set(pool,cache=new Map());
  const key = JSON.stringify([adapter,plan.schema,plan.table]);
  const now = Date.now();
  const prev = cache.get(key);
  if (prev && now < prev.until) return prev.columns;
  if (cache.size >= 128) cache.delete(cache.keys().next().value);
  const entry = { until:now+30000, columns:readColumns(plan,adapter,query) };
  cache.set(key,entry);
  try {
    const columns = await entry.columns;
    if (columns.length) return columns;
    if (cache.get(key)===entry) cache.delete(key);
    return [];
  } catch (error) {
    if (cache.get(key)===entry) cache.delete(key);
    throw error;
  }
}

function missingBindFromDriver(error,plan,params) {
  // Only return the matching public placeholder. Never return vendor messages.
  const text = String(error?.message || '');
  let name;
  if (error?.errno===1048 || error?.code==='ER_BAD_NULL_ERROR') {
    name = /Column '([a-z_]\w*)' cannot be null/i.exec(text)?.[1];
  } else if (error?.code==='SQLITE_CONSTRAINT_NOTNULL' || error?.errcode===1299) {
    name = /NOT NULL constraint failed: (?:\w+\.)?([a-z_]\w*)/i.exec(text)?.[1];
  } else if (error?.code==='23502') name = error.column;
  const field = plan.fields.find(f=>f.column.toLowerCase()===name?.toLowerCase());
  return field && blank(params[field.bind]) ? field.bind : null;
}

export async function runInsert(plan, input, pool, adapter, query, send) {
  const params = {...input};
  const candidates = plan.fields.filter(f=>blank(params[f.bind]));
  if (candidates.length) {
    const columns = await columnsFor(pool,plan,adapter,query);
    const byName = new Map(columns.map(c=>[c.name?.toLowerCase(),c]));
    const missing = [];
    for (const {column,bind} of candidates) {
      if (requiredForInsert(byName.get(column.toLowerCase()))) missing.push(bind);
      if (params[bind]===undefined) params[bind]=null;
    }
    if (missing.length) throw new RequestFieldsError(missing);
  }
  try {
    return await send(params);
  } catch (error) {
    const bind = missingBindFromDriver(error,plan,params);
    if (!bind) throw error;
    schemas.delete(pool);
    throw new RequestFieldsError([bind]);
  }
}
