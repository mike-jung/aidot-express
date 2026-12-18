// Bounded lexical analysis for console hints. It never rewrites or executes
// user SQL. Only a simple identifier can reach getTableColumns. Subqueries,
// conflicting aliases and dynamic fragments deliberately reduce confidence.
const identifier = /^[A-Za-z_]\w*$/;
const tableName = /^(?:[A-Za-z_][\w-]*\.)?[A-Za-z_]\w*$/;
const isId = x => typeof x === 'string' && identifier.test(x);
const reserved = /^(?:AS|SET|WHERE|JOIN|LEFT|RIGHT|FULL|INNER|OUTER|CROSS|NATURAL|ON|USING|GROUP|HAVING|LIMIT|ORDER|OFFSET|UNION|EXCEPT|FOR|RETURNING|VALUES|INDEX|USE|FORCE|WINDOW|FETCH|WITH)$/i;
function tokens(sql) {
  if (!sql || sql.length > 65536) return [];
  // Single-pass scanner. Keep punctuation so unrelated clauses never touch.
  const parts = [];
  for (let i=0; i<sql.length && parts.length<8192;) {
    const c=sql[i], next=sql[i+1];
    if (/\s/.test(c)) { i++; continue; }
    if ((c==='-' && next==='-') || c==='#') {
      i=sql.indexOf('\n',i); if(i<0) break; continue;
    }
    if (c==='/' && next==='*') {
      i=sql.indexOf('*/',i+2); if(i<0) break; i+=2; continue;
    }
    if (c==="'" || c==='"' || c==='`') {
      const start=++i;
      while (i<sql.length) {
        if (sql[i]==='\\' || (sql[i]===c && sql[i+1]===c)) { i+=2; continue; }
        if (sql[i]===c) break;
        i++;
      }
      const value=sql.slice(start,i++);
      parts.push(c!=="'" && /^[a-z_][\w-]*$/i.test(value) ? value : '?');
      continue;
    }
    if (c===':' && next===':') { parts.push('::'); i+=2; continue; }
    if (/[a-z_]/i.test(c) || (c===':' && next && /[a-z_]/i.test(next))) {
      const start=i++;
      while (i<sql.length && /\w/.test(sql[i])) i++;
      parts.push(sql.slice(start,i)); continue;
    }
    if (/[!<>]/.test(c) && next==='=') { parts.push(c+next); i+=2; continue; }
    parts.push(c); i++;
  }
  return parts.length<8192 ? parts : [];
}

export function namedSqlInputs(sql) {
  return [...new Set(tokens(sql).filter(x=>x.startsWith(':') && x!=='::').map(x=>x.slice(1)))];
}

// Only a single-table, exact conjunction is eligible for DELETE preflight.
// OR, functions, subqueries and partial matches must never become mandatory.
function deleteKeys(t,upper) {
  const keys=new Map();
  if (upper[0]!=='DELETE' || upper[1]!=='FROM') return keys;
  let i=t[3]==='.' ? 5 : 3;
  if (upper[i++]!=='WHERE') return keys;
  const end=t.length-(t.at(-1)===';' ? 1 : 0);
  while (i<end) {
    const column=t[i++], operator=t[i++], bind=t[i++];
    if (!isId(column) || operator!=='=' || !/^:[A-Za-z_]\w*$/.test(bind)) return new Map();
    keys.set(bind.slice(1),{column,bind:bind.slice(1)});
    if (i===end) break;
    if (upper[i++]!=='AND' || i===end) return new Map();
  }
  return keys;
}

export function analyzeSqlInputs(sql) {
  const t=tokens(sql), upper=t.map(x=>x.toUpperCase());
  const operation=upper[0];
  const aliases=new Map(), tables=[], bindings=new Map();
  const ambiguous = upper.includes('WITH') || upper.includes('UNION') ||
    upper.slice(1).includes('SELECT') || t.slice(0,-1).includes(';');
  if (!ambiguous) {
    for (let i=0; i<t.length; i++) {
      if (!(upper[i]==='FROM' || upper[i]==='JOIN' || (i===0 && operation==='UPDATE')
          || (upper[i]==='INTO' && operation==='INSERT'))) continue;
      let j=i+1, table=t[j++];
      if (t[j]==='.') { table+='.'+t[j+1]; j+=2; }
      if (!table || !tableName.test(table)) continue;
      if (upper[j]==='AS') j++;
      const alias=isId(t[j]) && !reserved.test(t[j]) ? t[j] : table.split('.').at(-1);
      const key=alias.toLowerCase();
      aliases.set(key,aliases.has(key) ? null : table);
      tables.push(table);
      // A comma join cannot safely use the first table as a default.
      if (t[j]==='.' || t[j]===',' || (t[j]===alias && t[j+1]===',')) tables.push(null);
    }
  }
  const table=tables.length===1 ? tables[0] : undefined;
  const comparison=/^(?:=|!=|<>|<=?|>=?|LIKE|ILIKE)$/;
  const field=(pos,dir)=>{
    if (!isId(t[pos])) return;
    let column=t[pos], owner=table;
    if (t[pos+dir]==='.') {
      const alias=dir<0 ? t[pos-2] : t[pos];
      column=dir<0 ? t[pos] : t[pos+2];
      if (!isId(alias) || !isId(column)) return;
      owner=aliases.get(alias.toLowerCase());
    }
    if (owner) return {table:owner,column};
  };
  for (let i=0;i<t.length;i++) {
    if (!t[i].startsWith(':') || t[i]==='::') continue;
    const name=t[i].slice(1);
    if (!bindings.has(name)) bindings.set(name,{});
    const ref=bindings.get(name);
    const coalesce=t[i-1]==='(' && ['COALESCE','IFNULL','NVL'].includes(upper[i-2]) && t[i+1]===',';
    if (coalesce || (upper[i+1]==='IS' && upper[i+2]==='NULL'
        && (upper[i+3]==='OR' || upper[i-1]==='OR'))) ref.optional=true;
    const left=coalesce ? i-3 : i-1;
    const candidate=comparison.test(upper[left]) ? field(left-1,-1)
      : comparison.test(upper[i+1]) ? field(i+2,1) : undefined;
    if (!candidate || ref.conflict) continue;
    if (ref.column && (ref.table!==candidate.table || ref.column!==candidate.column)) {
      delete ref.column; delete ref.table; ref.conflict=true;
    } else Object.assign(ref,candidate);
  }
  return {operation,table,bindings,deleteKeys:table ? deleteKeys(t,upper) : new Map()};
}
