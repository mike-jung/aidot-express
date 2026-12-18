/** 소스를 실행하지 않고 라우트별 호출 관계를 읽는다. 메타의 CRUD 추정값은 사용하지 않는다. */
import fs from 'node:fs';
import { namedSqlInputs } from './sqlInputAnalysis.js';
import { parse } from '@babel/parser';
import { displayPath } from '../../../src/core/appPaths.js';

const member = node => ['MemberExpression', 'OptionalMemberExpression'].includes(node?.type);
const call = node => ['CallExpression', 'OptionalCallExpression'].includes(node?.type);
const key = node => node?.name ?? node?.value;
// obj[name]의 name은 실제 속성 이름이 아니다. 상수인 대괄호 표기만 해석한다.
const memberKey = node => node?.computed ? literal(node.property) : key(node?.property);

// Track how the handler's first argument (merged request params) reaches DB binds.
// A single field is a string. A spread/object is a Map. Only sources proved to
// come from the request are exposed, never constants or earlier query results.
const ALL = Symbol('request');
const FALLBACK = Symbol('default');
const input = source => typeof source === 'string' ? { name: source } : source?.name ? source : undefined;
function field(source, name) {
  if (!(source instanceof Map) || typeof name !== 'string') return;
  if (source.has(name)) return source.get(name);
  if (source.has(ALL)) return source.has(FALLBACK) ? {name, optional:true} : name;
}

function transformed(source) {
  if (input(source)) return {...input(source),transformed:true};
}

function withDefault(source) {
  if (source instanceof Map) {
    const result=new Map([[FALLBACK,true]]);
    for (const [k,v] of source) result.set(k,k===ALL ? true : withDefault(v));
    return result;
  }
  if (input(source)) return {...input(source),optional:true};
}

function trackInputs(method, args) {
  let values = new Map();
  function value(n) {
    if (!n) return;
    if (n.type === 'Identifier') return values.get(n.name);
    if (member(n)) return field(value(n.object), memberKey(n));
    if (n.type === 'LogicalExpression') {
      const source=value(n.left) ?? value(n.right);
      return n.operator==='&&' ? source : withDefault(source);
    }
    if (n.type === 'TSAsExpression' || n.type === 'TSNonNullExpression') return value(n.expression);
    if (call(n) && n.callee.name === 'fillPlaceholders') return value(n.arguments[1]);
    if (call(n) && ['String', 'Number', 'Boolean', 'parseInt', 'parseFloat'].includes(n.callee.name))
      return transformed(value(n.arguments[0]));
    if (call(n) && member(n.callee) && ['trim','toLowerCase','toUpperCase'].includes(memberKey(n.callee)))
      return transformed(value(n.callee.object));
    if (n.type === 'ObjectExpression') {
      const fields = new Map();
      for (const p of n.properties) {
        if (p.type === 'SpreadElement') {
          const spread = value(p.argument);
          if (spread instanceof Map) {
            if (spread.has(ALL)) {
              // Later spread wins except for keys excluded by object rest.
              for (const k of fields.keys()) if (!spread.has(k)) fields.delete(k);
            }
            for (const [k,v] of spread) {
              if (v!==undefined || !fields.has(k)) fields.set(k,v);
            }
          }
        } else if (p.type === 'ObjectProperty') {
          const k=p.computed ? literal(p.key) : key(p.key);
          if (typeof k==='string') fields.set(k,value(p.value));
        }
      }
      return fields;
    }
  }
  function assign(node, source) {
    if (!node) return;
    if (node.type === 'Identifier') values.set(node.name, source);
    if (node.type === 'AssignmentPattern') assign(node.left, withDefault(source));
    if (node.type === 'ObjectPattern') {
      const rest=source instanceof Map ? new Map(source) : undefined;
      for (const prop of node.properties) {
        if (prop.type === 'RestElement') assign(prop.argument, rest);
        else {
          const k=prop.computed ? literal(prop.key) : key(prop.key);
          assign(prop.value, field(source,k));
          rest?.set(k,undefined);
        }
      }
    }
    if (member(node) && node.object.type==='Identifier') {
      const data=value(node.object), k=memberKey(node);
      if (data instanceof Map && typeof k==='string') values.set(node.object.name,new Map(data).set(k,source));
    }
  }
  method.params.forEach((param, i) => assign(param, args[i]));
  return {
    value,
    declare: decl => assign(decl.id, value(decl.init)),
    change: expr => assign(expr.left,expr.operator==='=' ? value(expr.right) : undefined),
    enter(params=[]) {
      const previous=values;
      values=new Map(previous);
      for (const p of params) assign(p,undefined);
      return ()=>{ values=previous; };
    },
    bindings(c, names, paged) {
      const data = value(c.arguments[1]);
      const entries = names.map(bind => ({ bind, ...input(field(data,bind)) }));
      if (paged) {
        const opts = value(c.arguments[2]);
        for (const bind of ['page', 'perPage']) entries.push({ bind, ...input(field(opts,bind)), paging: true });
      }
      return entries.filter(item => typeof item.name === 'string');
    },
    mci(c) {
      const data = field(value(c.arguments[0]),'input');
      const requestBindings=[];
      const visit=(map,block,depth)=>{
        if (!(map instanceof Map) || depth>5) return;
        for (const [bind,source] of map) {
          if (typeof bind!=='string') continue;
          if (source instanceof Map) visit(source,bind,depth+1);
          else if (input(source)) requestBindings.push({bind,...input(source),...(block && {block})});
        }
      };
      visit(data,null,0);
      return {requestBindings,...(data instanceof Map && data.has(ALL) && {
        inputSpread:true,inputOverrides:[...data.keys()].filter(k=>typeof k==='string')
      })};
    },
  };
}
function literal(node) {
  if (!node) return undefined;
  if (['StringLiteral', 'NumericLiteral', 'BooleanLiteral'].includes(node.type)) return node.value;
  if (node.type === 'NullLiteral') return null;
  if (node.type === 'ArrayExpression') return node.elements.map(literal);
  if (node.type === 'ObjectExpression') return Object.fromEntries(node.properties
    .filter(p => p.type === 'ObjectProperty').map(p => [key(p.key), literal(p.value)]));
  if (node.type === 'TemplateLiteral' && !node.expressions.length) return node.quasis[0].value.cooked;
}
function readClass(source) {
  const ast = parse(source, { sourceType: 'unambiguous', plugins: ['decorators-legacy', 'typescript'], attachComment: false });
  const declarations = ast.program.body;
  let cls = declarations.find(n => n.type === 'ExportDefaultDeclaration')?.declaration;
  if (cls?.type === 'Identifier') cls = declarations.find(n => n.type === 'ClassDeclaration' && n.id?.name === cls.name);
  if (cls?.type !== 'ClassDeclaration') cls = declarations.find(n => n.type === 'ClassDeclaration');
  if (!cls) cls = declarations.find(n=>n.type==='ExportNamedDeclaration' && n.declaration?.type==='ClassDeclaration')?.declaration;
  if (!cls) throw new Error('클래스 선언을 찾지 못했습니다.');
  const aliases = new Map(), databases = new Set(['db','tx']), dbFunctions = new Map();
  for (const n of declarations.filter(n => n.type === 'ImportDeclaration')) {
    for (const item of n.specifiers) {
      aliases.set(item.local.name,item.imported?.name || item.local.name);
      if (!/(?:^|\/)database\/(?:appDb|db)(?:\.js)?$/.test(n.source.value)) continue;
      if (item.imported?.name) dbFunctions.set(item.local.name,item.imported.name);
      else databases.add(item.local.name);
    }
  }
  const decorators = node => (node.decorators || []).map(d => {
    const expression = d.expression;
    const name = call(expression) ? key(expression.callee) : key(expression);
    return { name: aliases.get(name) || name, args: call(expression) ? expression.arguments.map(literal) : [] };
  });
  const fields = { services: new Map(), sqls: new Map() };
  const methods = new Map();
  for (const item of cls.body.body) {
    const name = key(item.key);
    for (const d of decorators(item)) {
      if (d.name === 'Autowired' && typeof d.args[0] === 'string') fields.services.set(name, d.args[0]);
      if (d.name === 'Sql' && typeof d.args[0] === 'string') fields.sqls.set(name, d.args[0].replace(/\.sql$/i, ''));
    }
    if (item.type === 'ClassMethod') methods.set(name, item);
  }
  return { source, cls, decorators, methods, databases, dbFunctions, ...fields, text: node => source.slice(node?.start ?? 0, node?.end ?? 0) };
}

export function analyzeControllerFlow(ctrl, { findServiceFile, findSqlFile, parseSql }) {
  const result = { id: ctrl.id, name: ctrl.name, basePath: ctrl.basePath, routes: [], services: [], sqlFiles: [], warnings: [] };
  if (ctrl.mci || ctrl.meta?.mci) result.mci = ctrl.mci || ctrl.meta.mci;
  let parsed;
  try { parsed = readClass(ctrl.source || ''); }
  catch (error) {
    result.warnings.push(error.message);
    result.routes = (ctrl.routes || []).map(r => ({ ...r, nodes: [], edges: [], warnings: ['소스 분석을 지원하지 않는 컨트롤러입니다.'] }));
    return result;
  }
  result.basePath = parsed.decorators(parsed.cls).find(d => d.name === 'Controller')?.args[0] ?? ctrl.basePath ?? '';
  const services = new Map();
  const sqlFiles = new Map();
  function service(name) {
    if (services.has(name)) return services.get(name);
    const file = findServiceFile(name);
    const info = { name, filePath: file ? displayPath(file) : null, sqls: [], parsed: null };
    services.set(name, info);
    if (file) {
      try { info.parsed = readClass(fs.readFileSync(file, 'utf8')); info.sqls = [...new Set(info.parsed.sqls.values())]; }
      catch (error) { info.error = error.message; }
    }
    return info;
  }
  function sqlInfo(name) {
    if (sqlFiles.has(name)) return sqlFiles.get(name);
    const file = findSqlFile(name);
    const info = { name, filePath: file ? displayPath(file) : null, queries: file ? parseSql(fs.readFileSync(file, 'utf8')) : [] };
    sqlFiles.set(name, info);
    return info;
  }
  // 파라미터 탭에는 컨트롤러에 직접 주입한 SQL도 포함한다.
  for (const name of parsed.sqls.values()) sqlInfo(name);
  for (const [propertyName, name] of parsed.services) {
    const info = service(name);
    info.propertyName = propertyName;
    for (const sql of info.sqls) sqlInfo(sql);
  }

  for (const [handlerName, methodNode] of parsed.methods) {
    const decorators = parsed.decorators(methodNode);
    for (const mapping of decorators.filter(d => /^(Get|Post|Put|Patch|Delete|Options|Head|Sse|Request)Mapping$/.test(d.name))) {
      const arg = mapping.args[0];
      const method = mapping.name === 'RequestMapping' ? String(arg?.method || 'get') : mapping.name.replace('Mapping', '').replace('Sse', 'Get');
      const routePath = mapping.name === 'RequestMapping' ? (typeof arg === 'string' ? arg : arg?.path || '') : arg || '';
      const route = { handlerName, method: method.toUpperCase(), path: routePath, nodes: [], edges: [], warnings: [], sqlRefs: [] };
      const fullPath = '/' + [result.basePath, routePath].map(s => String(s).replace(/^\/+|\/+$/g, '')).filter(Boolean).join('/');
      let guard = {};
      // 실제 legacy decorator 적용 순서와 동일하게 읽는다.
      for (const d of [...decorators].reverse()) {
        if (d.name === 'Auth') guard = { auth: true, ...d.args[0] };
        if (d.name === 'Roles') guard = { ...guard, auth: true, roles: d.args.flat() };
      }
      route.auth = !!guard.auth;
      route.roles = guard.roles || [];
      const addNode = (id, kind, label, details) => {
        route.nodes.push({ id, kind, label, details });
        return id;
      };
      const edge = (from, to, label, details = {}) => route.edges.push({ id: `edge-${route.edges.length}`, source: from, target: to, label, details: { from, to, ...details } });
      addNode('client', 'client', `${route.method} ${fullPath}`, { method: route.method, path: fullPath, auth: route.auth, roles: route.roles, realm: guard.realm || 'admin' });
      addNode('controller', 'controller', `${ctrl.name}.${handlerName}()`, { controller: ctrl.name, handler: handlerName, filePath: ctrl.file_path, source: parsed.text(methodNode) });
      edge('client', 'controller', `${route.method} ${fullPath}`);
      let dbNeeded = false;
      const visited = new Set();
      const visitMethod = (owner, methodName, parentId, depth = 0, args = [], guarded = false) => {
        const node = owner.methods.get(methodName);
        const visitKey = `${owner.cls.id?.name}.${methodName}`;
        if (!node || visited.has(visitKey) || depth > 8) {
          route.warnings.push(`${visitKey}: ${!node ? '메서드 소스를 찾지 못했습니다.' : '재귀 호출은 한 번만 표시합니다.'}`);
          return;
        }
        visited.add(visitKey);
        let expressions = new Map(), extensions = new Map();
        const inputs = trackInputs(node, args);
        // The AST is walked in statement order. Each block/callback has a scope,
        // so a later declaration cannot change an earlier SQL call's bindings.
        function visit(n, conditional=guarded) {
          if (!n || typeof n!=='object') return;
          if (Array.isArray(n)) {
            let maySkip=conditional;
            for (const item of n) {
              visit(item,maySkip);
              if (item?.type==='IfStatement' && /\b(?:return|throw)\b/.test(owner.text(item))) maySkip=true;
            }
            return;
          }
          if (!n.type) return;
          const callback=['ArrowFunctionExpression','FunctionExpression','FunctionDeclaration'].includes(n.type);
          const scope=callback || n.type==='BlockStatement';
          const previous=expressions, previousExtensions=extensions;
          const leave=scope && inputs.enter(callback ? n.params : []);
          if (scope) {
            expressions=new Map(expressions);
            extensions=new Map(extensions);
          }
          if (n.type==='VariableDeclarator') {
            inputs.declare(n);
            if (n.id.type==='Identifier') {
              expressions.set(n.id.name,n.init);
              extensions.set(n.id.name,[]);
            }
          }
          if (n.type==='AssignmentExpression') {
            inputs.change(n);
            if (n.left.type==='Identifier') {
              const name=n.left.name;
              if (n.operator==='+=' || conditional) extensions.get(name)?.push(n.right);
              else {
                expressions.set(name,n.operator==='=' ? n.right : null);
                extensions.set(name,[]);
              }
            }
          }
          if (call(n)) inspect(n,conditional || n.optional===true);
          const nested=conditional || callback || ['IfStatement','ConditionalExpression','LogicalExpression',
            'SwitchCase','ForStatement','ForOfStatement','ForInStatement','WhileStatement','CatchClause'].includes(n.type);
          for (const [k,v] of Object.entries(n)) {
            if (!['loc','extra','comments','tokens'].includes(k)) visit(v,nested);
          }
          if (scope) { leave(); expressions=previous; extensions=previousExtensions; }
        }
        function queryRefs(n, seen = new Set(), dynamic = false) {
          if (!n || seen.size>=128 || seen.has(n)) return [];
          seen.add(n);
          if (n.type==='Identifier') {
            const parts=extensions.get(n.name) || [];
            return [expressions.get(n.name),...parts].flatMap(part=>queryRefs(part,seen,dynamic || !!parts.length));
          }
          if (['TSAsExpression','TSNonNullExpression'].includes(n.type)) return queryRefs(n.expression,seen,dynamic);
          if (n.type==='ConditionalExpression') return [n.consequent,n.alternate].flatMap(item=>queryRefs(item,seen,true));
          if (n.type==='BinaryExpression' && n.operator==='+') {
            return [n.left,n.right].flatMap(item=>queryRefs(item,seen,true));
          }
          if (call(n) && member(n.callee) && memberKey(n.callee)==='get') {
            const object=n.callee.object;
            if (!member(object) || object.object.type!=='ThisExpression' || !owner.sqls.has(memberKey(object))) return [];
            const arg=n.arguments[0], keyNode=arg?.type==='Identifier' ? expressions.get(arg.name) : arg;
            const keys=keyNode?.type==='ConditionalExpression' ? [keyNode.consequent,keyNode.alternate] : [keyNode];
            return keys.map(k=>({sqlFile:owner.sqls.get(memberKey(object)),
              queryName:typeof literal(k)==='string' ? literal(k) : null,expression:owner.text(arg),
              dynamic:dynamic || keys.length>1}));
          }
          const interpolated=n.type==='TemplateLiteral' && n.expressions.length>0;
          const text=interpolated ? n.quasis.map(q=>q.value.cooked).join(' ? ') : literal(n);
          if (typeof text!=='string' || (!dynamic && !/^\s*(?:SELECT|WITH|UPDATE|INSERT|DELETE)\b/i.test(text))) return [];
          const interpolations=interpolated ? n.expressions.flatMap(e=>queryRefs(e,seen,true)) : [];
          const inputParams=namedSqlInputs(text);
          if (dynamic && !inputParams.length) return interpolations;
          return [...interpolations,{inline:{name:'inline',text,inputParams},dynamic:dynamic || interpolated,queryName:'inline'}];
        }
        function inspect(c,conditional) {
          const imported=c.callee.type==='Identifier' && owner.dbFunctions.get(c.callee.name);
          if (!member(c.callee) && !imported) return;
          const target = imported ? c.callee : c.callee.object;
          const calledMethod = imported || memberKey(c.callee);
          if (calledMethod === undefined) {
            route.warnings.push(`${owner.cls.id?.name}.${methodName}: 동적 메서드 호출은 확정할 수 없습니다 (${owner.text(c.callee)}).`);
            return;
          }
          if (['execute', 'query', 'executeList', 'executeUpdate'].includes(calledMethod) && target.type === 'Identifier' && (imported || owner.databases.has(target.name))) {
            const refs = queryRefs(c.arguments[0]);
            // Only the update helper and the legacy generated binder support sparse SETs.
            // A raw db.execute(sql, params) can still require every placeholder.
            const arg = c.arguments[1];
            const binder = arg?.type === 'Identifier' ? expressions.get(arg.name) : arg;
            const legacyUpdate = calledMethod === 'execute' && call(binder)
              && binder.callee.name === 'fillPlaceholders'
              && owner.text(binder.arguments[0]) === owner.text(c.arguments[0]);
            if (!refs.length) route.warnings.push(`${owner.cls.id?.name}.${methodName}: SQL 파일/쿼리를 정적으로 확정할 수 없습니다 (${owner.text(c.arguments[0])}).`);
            for (const reference of refs) {
              const file = reference.inline ? {name:'inline',queries:[reference.inline]} : sqlInfo(reference.sqlFile);
              // Match SqlFile.get's legacy update/updateName fallback.
              const alias = reference.queryName === 'update' ? 'updateName' : reference.queryName === 'updateName' ? 'update' : null;
              const query = file.queries.find(q => q.name === reference.queryName) ||
                (alias && file.queries.find(q => q.name === alias));
              const id = `sql-${route.nodes.filter(n => n.kind === 'sql').length}`;
              addNode(id, 'sql', `${file.name}.sql\n${reference.queryName || reference.expression}`, {
                sqlFile: `${file.name}.sql`, queryName: reference.queryName,
                filePath: file.filePath, action: `${target.name}.${calledMethod}`,
                ...((conditional || reference.dynamic) && {conditional:true}),
                ...((calledMethod === 'executeUpdate' || legacyUpdate) && { partialUpdate: true }),
                params: owner.text(c.arguments[1]), options: owner.text(c.arguments[2]),
                resolved: !!query, inputParams: query?.inputParams || [], outputColumns: query?.outputColumns || [],
                requestBindings: inputs.bindings(c, query?.inputParams || [], calledMethod === 'executeList'),
                sql: query?.text || null,
              });
              if (!reference.inline) route.sqlRefs.push({ name: file.name, queryName: reference.queryName });
              edge(parentId, id, `${target.name}.${calledMethod}`, { queryName: reference.queryName, sqlFile: file.name, source: owner.text(c) });
              edge(id, 'db', calledMethod);
              dbNeeded = true;
              if (!query) route.warnings.push(`${file.name}.sql / ${reference.queryName || reference.expression}: 쿼리를 확인하지 못했습니다.`);
            }
            if (!refs.length) { edge(parentId, 'db', `${target.name}.${calledMethod}`, { source: owner.text(c) }); dbNeeded = true; }
          }
          if (member(target) && target.object.type === 'ThisExpression' && target.computed && memberKey(target) === undefined) {
            route.warnings.push(`${owner.cls.id?.name}.${methodName}: 동적 주입 속성은 확정할 수 없습니다 (${owner.text(target)}).`);
          }
          if (member(target) && target.object.type === 'ThisExpression' && owner.services.has(memberKey(target))) {
            const name = owner.services.get(memberKey(target));
            const info = service(name);
            const id = `service-${route.nodes.filter(n => n.kind === 'service').length}`;
            addNode(id, 'service', `${name}.${calledMethod}()`, {
              serviceName: name, method: calledMethod, propertyName: memberKey(target),
              filePath: info.filePath, arguments: c.arguments.map(owner.text),
            });
            edge(parentId, id, `this.${memberKey(target)}.${calledMethod}()`);
            if (name === 'MciService') {
              const first=c.arguments[0];
              const options = literal(first?.type==='Identifier' ? expressions.get(first.name) : first) || {};
              const mciId = `mci-${id}`;
              addNode(mciId, 'mci', 'MCI Server', { ...options, ...inputs.mci(c), ...(conditional && {conditional:true}), request: owner.text(c.arguments[0]) });
              edge(id, mciId, calledMethod);
            } else if (info.parsed) visitMethod(info.parsed, calledMethod, id, depth + 1, c.arguments.map(inputs.value), conditional);
            else route.warnings.push(`${name}: ${info.error || '서비스 파일을 찾지 못했습니다.'}`);
          } else if (target.type === 'ThisExpression' && owner.methods.has(calledMethod)) {
            visitMethod(owner, calledMethod, parentId, depth + 1, c.arguments.map(inputs.value), conditional);
          }
        }
        visit(node.body);
        visited.delete(visitKey);
      };
      const request=new Map([[ALL,true]]);
      const req=new Map([['body',request],['query',request],['params',request]]);
      visitMethod(parsed, handlerName, 'controller', 0, [request,req]);
      if (mapping.name === 'SseMapping') {
        addNode('sse', 'sse', 'SSE stream', { handler: handlerName, source: parsed.text(methodNode) });
        edge('controller', 'sse', 'Server-Sent Events');
      }
      if (dbNeeded) addNode('db', 'db', 'Database', { driver: 'src/database/db.js' });
      result.routes.push(route);
    }
  }
  result.services = [...services.values()].map(({ parsed, ...info }) => info);
  result.sqlFiles = [...sqlFiles.values()];
  return result;
}
