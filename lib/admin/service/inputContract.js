import { parse } from '@babel/parser';
import { sqlParameterSet, routePath } from './routeParameters.js';
import { inputName } from '../../../src/core/requestRules.js';
import { enterpriseEnabled } from '../../../src/core/license/license.js';
import { renderSampleTokens } from '../../../src/database/tablePrefix.js';
import registry from '../../../src/core/sqlLoader.js';
import { currentAdapter, workspaceInputColumns } from '../../../src/database/db.js';

const normalize=s=>renderSampleTokens(s).trim().replace(/;\s*$/,'').trim();
const reserved=new Set(['requestCode','__proto__','prototype','constructor','toString','hasOwnProperty']);
const propName=n=>!n.computed && n.key?.type==='Identifier'?n.key.name:n.key?.value;

// Non-SQL handlers may only read a subset of their arguments. Read the method
// that is registered, never execute it and do not assume a read implies required.
export function controllerReads(method,where,paths) {
  if (!method) return [];
  const found=new Map();
  const add=(name,location)=>{
    if (inputName(name) && !paths.has(name) && !reserved.has(name) && !found.has(name))
      found.set(name,{name,in:location,type:'string',required:false,source:'controller',unknown:true,example:''});
  };
  try {
    const node=parse('class Handler { '+Function.prototype.toString.call(method)+' }',
      {sourceType:'module',attachComment:false}).program.body[0].body.body[0];
    const first=node.params[0]?.left || node.params[0];
    const req=node.params[1]?.name;
    const aliases=new Map();
    function bind(arg,location) {
      if (!location || !arg) return;
      if (arg.type==='Identifier') aliases.set(arg.name,location);
      else if (arg.type==='ObjectPattern') for (const p of arg.properties) add(propName(p),location);
    }
    bind(first,where);
    const key=n=>n.computed?n.property?.value:n.property?.name;
    function root(n) {
      if (n?.type==='Identifier') return aliases.get(n.name);
      if (n && req && n.object?.name===req && ['body','query'].includes(key(n))) return key(n);
    }
    function visit(n) {
      if (!n || typeof n!=='object') return;
      if (/Function|ClassMethod|ObjectMethod/.test(n.type)) return;
      if (n.type==='VariableDeclarator') bind(n.id,root(n.init));
      if (['MemberExpression','OptionalMemberExpression'].includes(n.type)) {
        const location=root(n.object);
        if (location) add(key(n),location);
      }
      for (const [k,v] of Object.entries(n)) if (!['loc','extra','comments'].includes(k)) visit(v);
    }
    visit(node.body);
  } catch { /* Native, bound, or private methods still have explicit rules. */ }
  return [...found.values()];
}

function matchesLoadedSql(details) {
  return !details.conditional && /^\s*(INSERT|UPDATE|DELETE)\b/i.test(details.sql) && matchesRegisteredStatement(details);
}
export function matchesRegisteredStatement(details) {
  if(!details.sql)return false;
  if (details.sqlFile==='inline.sql' && !details.filePath) return true;
  try {
    const file=registry.getFile(details.sqlFile.replace(/\.sql$/i,''));
    return normalize(file.get(details.queryName))===normalize(details.sql);
  } catch { return false; }
}

// A developer may add a format or a narrower limit without repeating SQL
// constraints. A trusted direct write cannot silently lose its required key.
// A Zod parser, on the other hand, may deliberately supply a missing default.
function overlay(base,extra) {
  if (!base || base.unknown) return extra;
  const combined={...extra,required:!!(extra.required || base.required)};
  if (base.partial && !combined.required) combined.partial=true;
  if (base.nullable===false || (base.required && !base.nullable)) combined.nullable=false;
  const same=base.type===extra.type || ['integer','number'].includes(base.type) &&
    ['integer','number'].includes(extra.type);
  if (same) {
    if (base.type==='integer') combined.type='integer';
    for (const key of ['minimum','exclusiveMinimum','minItems','minLength','maximum','exclusiveMaximum','maxItems','maxLength']) {
      if (!Number.isFinite(base[key])) continue;
      const choose=/min/i.test(key)?Math.max:Math.min;
      combined[key]=Number.isFinite(extra[key])?choose(base[key],extra[key]):base[key];
    }
    if (base.format && !combined.format) combined.format=base.format;
    if (base.itemRules && !combined.itemRules) combined.itemRules=base.itemRules;
    if (base.enum && !combined.enum) combined.enum=base.enum;
  }
  return combined;
}

export async function analyzeInputs({flow,route,sqlMetaService,fullPath,contract,method,runtime=false}) {
  const verb=route.method.toUpperCase(), handler=route.handler || route.handlerName;
  const where=['GET','DELETE'].includes(verb)?'query':'body';
  const paths=new Set([...fullPath.matchAll(/:([a-z_]\w*)/gi)].map(m=>m[1]));
  const selected=flow?.routes.find(r=>r.handlerName===handler && r.method===verb && routePath(r.path)===routePath(route.path));
  const nodes=selected?.nodes || [];
  const inputs=new Map(), rules=new Map();
  if (selected && nodes.some(n=>n.kind==='sql')) {
    // Runtime rules come only from unconditional statements actually registered.
    // Console inspection also covers edited SQL, joins and dynamic filters.
    const candidate=runtime ? {...flow,routes:[{...selected,nodes:nodes.filter(n=>n.kind==='sql' && matchesLoadedSql(n.details))}]} : flow;
    // Table names without a schema must resolve in the same DB as the write.
    // The generic SQL editor may have several databases with identical names.
    const metadata=flow.origin==='workspace' && currentAdapter()==='mariadb'
      ? {getTableColumns:workspaceInputColumns} : sqlMetaService;
    const sql=await sqlParameterSet(candidate,route,metadata);
    for (const h of sql.parameters) inputs.set(h.name,{...h,source:'sql'});
    for (const h of sql.rules) rules.set(h.name,h);
  }
  if (nodes.some(n=>n.kind==='mci') && enterpriseEnabled()) {
    const {mciParameters}=await import('../../../src/core/mci/requestFields.js');
    for (const {details} of nodes.filter(n=>n.kind==='mci')) {
      for (const h of mciParameters(details,flow.mci,where)) {
        if (paths.has(h.name)) continue;
        if (details.conditional) {
          if (!inputs.has(h.name)) inputs.set(h.name,{name:h.name,type:h.type,in:h.in,source:'mci',unknown:true,required:false});
          continue;
        }
        const rule=overlay(inputs.get(h.name),h);
        inputs.set(h.name,rule);
        rules.set(h.name,rule);
      }
    }
  }
  for (const h of (contract?.hints() || [])) {
    if (contract.schema) {
      inputs.set(h.name,h);
      rules.delete(h.name);
    } else {
      inputs.set(h.name,overlay(inputs.get(h.name),h));
      // Both direct SQL and MCI checks remain in force, even if the
      // requested API field also has a developer-declared constraint.
    }
  }
  if (!runtime && !nodes.some(n=>['sql','mci'].includes(n.kind)) && !contract?.schema) {
    for (const h of controllerReads(method,where,paths)) if (!inputs.has(h.name)) inputs.set(h.name,h);
  }
  return {parameters:[...inputs.values()],rules:[...rules.values()]};
}
