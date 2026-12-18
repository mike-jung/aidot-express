import { renderSampleTokens } from '../../../src/database/tablePrefix.js';
import { describeUpdate } from '../../../src/database/partialUpdate.js';
import { describeInsert, requiredForInsert } from '../../../src/database/insertInputs.js';

import { analyzeSqlInputs } from './sqlInputAnalysis.js';

export const routePath = path => String(path || '/').replace(/\/+$/, '') || '/';

function inputType(name, column) {
  const type = String(column?.type || '').toLowerCase();
  if (/^(?:bool(?:ean)?\b|tinyint\(1\)|bit\(1\))/.test(type)) return 'boolean';
  if (/^(?:(?:tiny|small|medium|big)?int(?:eger)?|real|float|double|decimal|numeric|number|money)\b/.test(type)) return 'number';
  if (type) return 'string';
  if (/^(?:id|age|price|amount|count|qty|quantity|page|perPage|total|limit|offset)$/i.test(name) ||
      /(?:Id|_id|Count|Price|Amount)$/.test(name)) return 'number';
  return /^(?:is[A-Z]|has[A-Z]|enabled$|active$)/.test(name) ? 'boolean' : 'string';
}

// Only direct database constraints with an unambiguous representation are
// promoted from a hint to validation. In particular INT(11) is a 32-bit INT,
// not an 11-digit limit; BIGINT may exceed JS safe precision.
function writeConstraints(column, predicate) {
  if (!column) return {};
  const nullable = !predicate && (column.nullable===true || column.identity ||
    /\bauto_increment\b/i.test(column.extra || ''));
  const length=Number(column.maxLength);
  if (/^(?:var)?char(?:\(\d+\))?$/i.test(String(column.type || '').trim()) &&
      Number.isSafeInteger(length) && length>0) {
    return {typed:true,maxLength:length,...(nullable && {nullable:true})};
  }
  const declaration=String(column.columnType || '').trim().toLowerCase();
  const match=/^(tinyint|smallint|mediumint|int|integer)(?:\((\d+)\))?(?:\s+unsigned)?(?:\s+zerofill)?$/.exec(declaration);
  if (!match || (match[1]==='tinyint' && match[2]==='1')) return {};
  const bits={tinyint:8,smallint:16,mediumint:24,int:32,integer:32}[match[1]];
  const unsigned=/\b(?:unsigned|zerofill)\b/.test(declaration);
  const bound=2**(unsigned ? bits : bits-1);
  return {typed:true,type:'integer',coerce:true,minimum:unsigned ? 0 : -bound,maximum:bound-1,
    ...(nullable && {nullable:true})};
}

// Synthetic examples only. Never use live rows, column defaults or source literals.
function exampleFor(table, name, type) {
  if (type === 'boolean') return false;
  if (type === 'number') return name === 'price' ? 1500 : 1;
  if (table?.split('.').pop() === 'snack') {
    if (name === 'name') return '두유';
    if (name === 'memo') return '오후 간식';
  }
  return '';
}

// A SELECT, a conditional branch or an unresolved expression is a suggestion,
// never a write obligation. The same projection drives the console and the
// authoritative subset; no controller/SQL execution in either path.
export async function sqlParameterSet(flow, route, sqlMetaService) {
  const method = String(route.method || 'GET').toUpperCase();
  const selected = flow.routes.find(r => r.handlerName === (route.handler || route.handlerName)
    && r.method === method && routePath(r.path) === routePath(route.path));
  if (!selected) return {parameters:[],rules:[]};
  const where = ['POST', 'PUT', 'PATCH'].includes(method) ? 'body' : 'query';
  const pathNames = new Set([...(flow.basePath + '/' + selected.path).matchAll(/:([a-zA-Z_]\w*)/g)].map(m => m[1]));
  const inputs = new Map(), rules = new Map(), columns = new Map();
  function add(map,item) {
    const existing=map.get(item.name);
    // A mandatory use dominates an earlier optional one, irrespective of order.
    if (!existing || (!existing.required && (item.required || (existing.unknown && !item.unknown)))) {
      map.set(item.name,item);
    }
  }
  async function columnFor(table,name) {
    if (!table) return;
    if (!columns.has(table)) {
      if (columns.size>=32) return;
      try {
        const info=await sqlMetaService.getTableColumns(table);
        columns.set(table,new Map((info?.columns || []).map(c=>[c.name.toLowerCase(),c])));
      } catch { columns.set(table,new Map()); }
    }
    return columns.get(table).get(name.toLowerCase());
  }
  for (const {kind,details} of selected.nodes) {
    if (kind !== 'sql' || !details.resolved || !details.sql) continue;
    const sql=renderSampleTokens(details.sql);
    const analysis=analyzeSqlInputs(sql);
    const update=describeUpdate(sql);
    const sparse=!!details.partialUpdate;
    const insert=describeInsert(sql);
    const bindings=details.requestBindings ?? (details.inputParams || []).map(name=>({bind:name,name}));
    for (const {name,bind,paging,optional,transformed} of bindings) {
      if (!/^[A-Za-z_]\w*$/.test(name) || ['__proto__','prototype','constructor'].includes(name)
          || pathNames.has(name)) continue;
      if (paging) {
        add(inputs,{name,in:where,type:'number',required:false,example:bind==='page'?1:20});
        continue;
      }
      const ref=analysis.bindings.get(bind);
      const predicate=update?.keys.find(k=>k.bind===bind) ?? analysis.deleteKeys.get(bind);
      const assignment=update?.fields.find(f=>f.bind===bind);
      const partial=!!assignment && sparse && !details.conditional;
      // A repeated placeholder can write more than one column. Every target
      // must permit omission before the public input can be called optional.
      const inserted=insert?.fields.filter(f=>f.bind===bind) || [];
      const table=ref?.table ?? analysis.table;
      const columnName=predicate?.column ?? assignment?.column ?? inserted[0]?.column ?? ref?.column ?? bind;
      const column=ref?.conflict ? undefined : await columnFor(table,columnName);
      const type=inputType(columnName,column);
      let required;
      if (optional || ref?.optional || partial) required=false;
      else if (details.conditional) required=undefined;
      else if (predicate) required=true;
      else if (inserted.length) {
        const checks=[];
        for (const target of inserted) checks.push(requiredForInsert(await columnFor(table,target.column)));
        if (checks.includes(true)) required=true;
        else if (checks.every(c=>c===false)) required=false;
      } else if (assignment && typeof column?.nullable==='boolean') required=true;
      // A NOT NULL column can still appear in an optional filter. An unguarded
      // SELECT parameter remains advisory until an explicit rule is supplied.
      const direct=!details.conditional && !optional && !transformed && required!==undefined &&
        (inserted.length===1 || predicate || assignment);
      const item={name,in:where,type,required:required===true,
        ...(direct && writeConstraints(column,predicate)),
        ...(required===undefined && {unknown:true}),
        ...(partial && column?.nullable===false && {nullable:false}),
        // A raw full replacement needs its placeholder even when the caller
        // can explicitly send null to clear a nullable column.
        ...(assignment && !sparse && required && column?.nullable && {nullable:true,allowBlank:true}),
        ...(partial && {partial:true}),example:exampleFor(table,columnName,type)};
      add(inputs,item);
      if (!details.conditional && !optional && required!==undefined &&
          (inserted.length || predicate || assignment)) {
        add(rules,{...item,source:'sql'});
      }
    }
  }
  return {parameters:[...inputs.values()],rules:[...rules.values()]};
}

export async function routeParameters(flow, route, sqlMetaService) {
  return (await sqlParameterSet(flow,route,sqlMetaService)).parameters;
}

export async function sqlRequestRules(flow, route, sqlMetaService) {
  return (await sqlParameterSet(flow,route,sqlMetaService)).rules;
}
