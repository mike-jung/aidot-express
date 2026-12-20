// Validate the *entire* proposed file. The command interpreter never runs user
// code during preview. A source edit cannot change imports, routes, injections,
// SQL identifiers, credentials, authorization or executable call sites.
import {parse} from '@babel/parser';
import {SqlRegistry} from '../../../src/core/sqlLoader.js';

export function fail(message,status=400){
  throw Object.assign(new Error(message),{studio:true,status});
}
const unsafeSql=()=>fail('하나의 SELECT에서 정렬, 조회 개수 또는 기존 결과 열의 표시만 바꿀 수 있습니다. 쿼리 이름, 조회 대상과 조건은 유지합니다.');
const unsafeCode=()=>fail('업무 메서드 안의 표시 문구, 값 또는 계산식 한 곳만 수정합니다. 호출, 접근 권한, 선언과 메타데이터는 유지합니다.');
export const secret=/password|passwd|passphrase|secret|bearer\s+|credential|private[_ -]?key|access[_ -]?token|refresh[_ -]?token|api[_ -]?key|auth(?:orization)?\s*[:=]\s*["']|set-cookie|cookie\s*[:=]|process\s*\.\s*env|BEGIN [\w ]*KEY|비밀번호|암호키|https?:\/\/[^/\s"'`]*@|(?:^|[^\w])[a-z0-9_-]{20,}\.[a-z0-9_-]{10,}\.[a-z0-9_-]{10,}/i;
export function safeContent(text){
  if(typeof text!=='string'||secret.test(text)||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/u.test(text))
    fail('인증정보나 숨은 제어 문자가 포함된 파일과 요청은 작업하지 않습니다.');
}
const reserved=/^(?:__proto__|constructor|prototype|toString|valueOf|then|require|eval|process|globalThis|global|window|module|exports|this|Function|arguments|response|req|res|headers?|cookies?|session|user|admin|role[s]?|auth\w*|permissions?|token|guard|allow\w*|isAdmin|status|statusCode|sql|query|command|path|url|host|port)$/i;
const arithmetic=new Set(['+','-','/','*','%','??','||','&&','===','!==','<','>','<=','>=']);
function pure(n,refs){
  if(!n)return false;
  switch(n.type){
    case 'NumericLiteral':return Number.isFinite(n.value)&&Math.abs(n.value)<=1e12;
    case 'BooleanLiteral':case 'NullLiteral':return true;
    case 'StringLiteral':
      safeContent(n.value);
      return !/https?:|file:|<\s*\/?\s*(script|iframe|img)|javascript:|[\\/]?\.{2}[/\\]|\b(?:select|insert|update|delete|truncate|alter|drop|grant)\b.*\b(?:from|into|set|table|database)\b/i.test(n.value);
    case 'Identifier':
      if(reserved.test(n.name))return false;
      refs.push(n.name);return true;
    case 'MemberExpression':
      if(n.computed||n.property.type!=='Identifier'||reserved.test(n.property.name))return false;
      refs.push('.'+n.property.name);return pure(n.object,refs);
    case 'ArrayExpression':return n.elements.every(e=>pure(e,refs));
    case 'ObjectExpression':return n.properties.every(p=>p.type==='ObjectProperty'&&!p.computed&&
      !reserved.test(p.key.name??p.key.value)&&pure(p.value,refs));
    case 'ConditionalExpression':return pure(n.test,refs)&&pure(n.consequent,refs)&&pure(n.alternate,refs);
    case 'UnaryExpression':return ['+','-'].includes(n.operator)&&pure(n.argument,refs);
    case 'BinaryExpression':case 'LogicalExpression':
      return arithmetic.has(n.operator)&&pure(n.left,refs)&&pure(n.right,refs);
    case 'TemplateLiteral':
      return n.quasis.every(q=>q.value.cooked!=null&&pure({type:'StringLiteral',value:q.value.cooked},refs))
        &&n.expressions.every(e=>pure(e,refs));
    default:return false;
  }
}

// A whole method body proposed by a model may introduce intermediate local
// constants and computations. Inputs must come from the existing signature or
// from locals declared above. No new imports, side effects, loops or dispatch.
function pureBody(method,source,choices){
  if(!method.params.every(p=>p.type==='Identifier'&&!reserved.test(p.name))||method.body.directives?.length)return;
  const vars=new Set(method.params.map(p=>p.name));
  const safeValue=expr=>{
    const refs=[];
    return pure(expr,refs)&&refs.every(r=>r.startsWith('.')||vars.has(r));
  };
  const lines=method.body.body;
  if(!lines.length||lines.length>30||lines.at(-1).type!=='ReturnStatement')return;
  for(const stmt of lines.slice(0,-1)){
    if(stmt.type!=='VariableDeclaration'||stmt.kind!=='const')return;
    for(const d of stmt.declarations){
      if(d.id.type!=='Identifier'||reserved.test(d.id.name)||vars.has(d.id.name)||!safeValue(d.init))return;
      vars.add(d.id.name);
    }
  }
  if(safeValue(lines.at(-1).argument))choices.push({tag:'local calculation',
    prefix:source.slice(0,method.body.start),tail:source.slice(method.body.end)});
}

function slots(source,offset,length,isTS){
  let body;
  try{
    body=parse(source,{sourceType:'module',plugins:['decorators-legacy',...(isTS?['typescript']:[])],attachComment:false}).program.body;
  }catch{fail('JavaScript 또는 TypeScript 구문을 확인합니다. 파일은 수정하지 않았습니다.');}
  const choices=[];
  function visit(n,context=''){
    if(!n||!Number.isInteger(n.start)||offset<n.start||offset+length>n.end)return;
    const refs=[];
    if(context&&pure(n,refs)){
      choices.push({tag:JSON.stringify([context,refs]),prefix:source.slice(0,n.start),tail:source.slice(n.end)});
      return;
    }
    // Deliberately descend only through business data expressions. In particular
    // do not visit conditionals' tests, assignments, decorators or arbitrary calls.
    switch(n.type){
      case 'BlockStatement':for(const line of n.body)visit(line);break;
      case 'IfStatement':visit(n.consequent);visit(n.alternate);break;
      case 'TryStatement':visit(n.block);visit(n.handler?.body);break;
      case 'ReturnStatement':visit(n.argument,'return');break;
      case 'ThrowStatement':visit(n.argument);break;
      case 'ExpressionStatement':visit(n.expression);break;
      case 'VariableDeclaration':
        for(const d of n.declarations)if(d.id.type==='Identifier'&&!reserved.test(d.id.name))visit(d.init,'init');
        break;
      case 'NewExpression':if(n.callee.name==='Error')visit(n.arguments[0],'error');break;
      case 'CallExpression':
        if(n.callee.type==='MemberExpression'&&!n.callee.computed&&['json','send'].includes(n.callee.property.name))visit(n.arguments[0],'response');
        break;
      case 'ObjectExpression':
        if(context)for(const p of n.properties)
          if(p.type==='ObjectProperty'&&!p.computed&&!p.shorthand&&!reserved.test(p.key.name??p.key.value))visit(p.value,'value');
        break;
      case 'ArrayExpression':if(context)for(const item of n.elements)visit(item,'item');break;
      case 'TSAsExpression':case 'TSSatisfiesExpression':if(context)visit(n.expression,context);break;
    }
  }
  for(const top of body){
    const node=top.declaration??top;
    if(node.type==='FunctionDeclaration'&&node.id&&!reserved.test(node.id.name)&&node.body&&offset>=node.body.start&&offset+length<=node.body.end){
      pureBody(node,source,choices);
      continue;
    }
    if(node.type!=='ClassDeclaration')continue;
    for(const m of node.body.body)if(m.type==='ClassMethod'&&m.kind==='method'&&!m.static&&!m.computed
      &&!reserved.test(m.key.name)&&!/auth|login|permission|guard|admin|password|token|session|security|access/i.test(m.key.name)&&m.body&&offset>=m.body.start&&offset+length<=m.body.end){
      pureBody(m,source,choices);
      visit(m.body);
    }
  }
  return choices;
}
export function checkScript(old,next,offset,prevLength,nextLength,isTS){
  if(/\b(?:eval|require|fetch|Function|spawn|execSync|import)\s*\(|child_process|node:(?:fs|net|http|https|vm|worker_threads)|\b(?:auth|access|role|verify|permit|grant|checkPermission|guard|validate|authorize|admin|security)[A-Za-z]*\s*\(/i.test(old.replace(/@[\w]+\s*\(/g,'')))unsafeCode();
  // Exact patches copied by a model often include an unchanged signature, a
  // whole line or the trailing semicolon. Compare only the actual changed span.
  let prefix=0;
  while(prefix<Math.min(prevLength,nextLength)&&old[offset+prefix]===next[offset+prefix])prefix++;
  offset+=prefix;prevLength-=prefix;nextLength-=prefix;
  while(prevLength&&nextLength&&old[offset+prevLength-1]===next[offset+nextLength-1]){prevLength--;nextLength--;}
  const before=slots(old,offset,prevLength,isTS);
  const after=slots(next,offset,nextLength,isTS);
  // Surrounding byte equality is important: otherwise one apparent literal
  // replacement could introduce another statement at either end of the value.
  if(!before.some(b=>after.some(a=>a.tag===b.tag&&a.prefix===b.prefix&&a.tail===b.tail)))unsafeCode();
}

export function sqlStatements(name,text){
  const keys=[...text.matchAll(/^[ \t]*--\s*@name\s*:\s*([a-z_]\w*)[ \t]*\r?$/gim)].map(m=>m[1]);
  if(!keys.length||keys.length!==new Set(keys).size||keys.some(k=>Object.hasOwn(Object.prototype,k)))unsafeSql();
  const reg=new SqlRegistry();
  if(reg.registerFile(name,text).count!==keys.length)unsafeSql();
  return reg.getFile(name).statements;
}
const sqlIdentifier='(?:[a-zA-Z_][a-zA-Z_0-9]*|`[a-zA-Z_][a-zA-Z_0-9-]*`)';
const simple=new RegExp('^'+sqlIdentifier+'$','i');
function splitSelect(sql){
  // Only the suffix and projection are mutable. Do not accept trailing tokens,
  // hidden statements, subqueries, aliases or a second ORDER/LIMIT clause.
  if(/[;#]|--|\/\*|\*\/|\b(?:union|intersect|except|into|outfile|dumpfile|load_file|sleep|benchmark|join|having|group|for\s+update|procedure)\b/i.test(sql)
    ||(sql.match(/\bselect\b/gi)||[]).length!==1)unsafeSql();
  const m=sql.match(/^select\s+([\s\S]+?)\s+from\s+([\s\S]+?)(?:\s+order\s+by\s+([a-z_]\w*)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d{1,6}))?$/i);
  if(!m||/\b(?:order|limit|offset|from)\b/i.test(m[2]))unsafeSql();
  const [,projection,target,order,,limit]=m;
  if(!new RegExp('^'+sqlIdentifier+'(?:\\.'+sqlIdentifier+')?(?:\\s+where\\s+[^;]+)?$','i').test(target))unsafeSql();
  if(limit&&(+limit<1||+limit>10000))unsafeSql();
  return {projection,target,order,limit};
}
export function checkSql(name,old,next){
  const original=sqlStatements(name,old),proposed=sqlStatements(name,next);
  const keys=Object.keys(original);
  if(JSON.stringify(keys)!==JSON.stringify(Object.keys(proposed)))unsafeSql();
  const changed=keys.filter(k=>original[k]!==proposed[k]);
  if(changed.length!==1)unsafeSql();
  const query=changed[0];
  const a=splitSelect(original[query]),b=splitSelect(proposed[query]);
  if(a.target!==b.target)unsafeSql();
  const fields=a.projection.split(',').map(v=>v.trim());
  if(a.projection!==b.projection){
    const result=b.projection.split(',').map(v=>v.trim());
    if(result.some(v=>!simple.test(v)||!fields.includes(v))||result.length!==new Set(result).size)unsafeSql();
  }
  if(b.order&&b.order!==a.order&&(!fields.includes('*')&&!fields.includes(b.order)||reserved.test(b.order)||secret.test(b.order)))unsafeSql();
  return {original,proposed,query};
}
