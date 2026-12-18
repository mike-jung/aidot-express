import { inputName } from './requestRules.js';

// Only a small, serializable vocabulary is shared with the console. Never send
// executable refinements, example requests, passwords, schema defaults or regexps.
const scalar = v => (typeof v==='string' && v.length<=256) || Number.isFinite(v) || typeof v==='boolean';
const allowedTypes = ['number','integer','string','boolean','array','object'];
const limits = ['minimum','maximum','exclusiveMinimum','exclusiveMaximum','minLength','maxLength','minItems','maxItems'];
const flags = ['required','nullable','coerce','trim','allowBlank'];
const known = new Set(['type','format','in','enum','requiredIf','items',...limits,...flags]);
export function compileRules(fields, depth=0) {
  if (!fields || typeof fields!=='object' || Array.isArray(fields) || depth>3 || Object.keys(fields).length>256)
    throw new TypeError('RequestRules는 항목별 규칙 객체를 사용하세요.');
  return Object.freeze(Object.entries(fields).map(([name,rule])=>{
    const check = ok => { if (!ok) throw new TypeError('RequestRules 설정을 확인하세요. ('+name+')'); };
    check(inputName(name) && rule && typeof rule==='object' && !Array.isArray(rule));
    for (const k of Object.keys(rule)) check(known.has(k));
    const type=rule.type || (rule.items ? 'array' : 'string');
    check(allowedTypes.includes(type));
    const dest={name,type,typed:true,required:false,nullable:false,source:'developer'};
    if (rule.in!==undefined) {
      check(!depth && ['body','query','path'].includes(rule.in));
      dest.in=rule.in;
    }
    for (const k of flags) if (Object.hasOwn(rule,k)) {
      check(typeof rule[k]==='boolean');
      dest[k]=rule[k];
    }
    if (rule.format!==undefined) {
      check(type==='string' && rule.format==='email');
      dest.format='email';
    }
    for (const k of limits) if (Object.hasOwn(rule,k)) {
      const val = rule[k];
      check(Number.isFinite(val));
      if (/Length|Items/.test(k)) check(type===(k.endsWith('Length')?'string':'array') && Number.isSafeInteger(val) && val>=0);
      else check(['number','integer'].includes(type));
      dest[k]=val;
    }
    check(!(dest.minLength>dest.maxLength || dest.minItems>dest.maxItems || dest.minimum>dest.maximum ||
      dest.exclusiveMinimum>=dest.maximum || dest.minimum>=dest.exclusiveMaximum || dest.exclusiveMinimum>=dest.exclusiveMaximum));
    if (rule.enum!==undefined) {
      check(Array.isArray(rule.enum) && rule.enum.length>0 && rule.enum.length<=128 && rule.enum.every(v=>
        scalar(v) && (type==='integer'?Number.isSafeInteger(v):typeof v===type)));
      dest.enum=Object.freeze([...rule.enum]);
    }
    if (rule.requiredIf!==undefined) {
      check(inputName(rule.requiredIf?.field) && rule.requiredIf.field!==name && scalar(rule.requiredIf.equals));
      dest.requiredIf=Object.freeze({field:rule.requiredIf.field,equals:rule.requiredIf.equals});
    }
    if (rule.items!==undefined) {
      check(type==='array');
      dest.itemRules=compileRules(rule.items,depth+1);
    }
    return Object.freeze(dest);
  }));
}

export function locateRule(rule,method,paths) {
  const location=paths.has(rule.name) ? 'path' : rule.in ||
    (['GET','DELETE'].includes(method.toUpperCase())?'query':'body');
  return {...rule,in:location,...(location==='path' && {required:true}),
    ...(rule.typed && {coerce:rule.coerce ?? (location!=='body')})};
}

export function decorateInputs(fields) {
  const rules=compileRules(fields);
  return (target,key)=>{
    const ctor=target.constructor;
    if (!Object.hasOwn(ctor,'__requestRules')) Object.defineProperty(ctor,'__requestRules',{value:Object.create(null)});
    if (Object.hasOwn(ctor.__requestRules,key)) throw new TypeError('RequestRules 중복 선언 · '+key);
    ctor.__requestRules[key]=rules;
  };
}
