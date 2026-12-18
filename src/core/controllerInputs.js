import { z } from 'zod';
import { inputName, InputValidationError, validateInputs } from './requestRules.js';
import { locateRule } from './declaredInputs.js';

const wrappers = new Set(['default','prefault','optional','nonoptional','nullable','readonly','catch','exact_optional']);
function unwrap(schema) {
  let nullable=false;
  for (let n=0;n<12;n++) {
    const def=schema?._zod?.def;
    if (!def) break;
    if (def.type==='pipe') schema=def.in;
    else if (wrappers.has(def.type)) {
      if (def.type==='nullable') nullable=true;
      schema=def.innerType;
    } else return {schema,nullable};
  }
  return {};
}

// Traverse only known input nodes. Converting the entire object may execute a
// .default(fn) factory or expose constants. Never probe a validator with data.
export function schemaHints(validator) {
  const {schema:root}=unwrap(validator);
  if (root?.type!=='object') return [];
  const hints=[];
  for (const [name,field] of Object.entries(root.shape)) {
    if (!inputName(name) || hints.length>=256) continue;
    const {schema,nullable}=unwrap(field);
    const required=!field?._zod?.optin;
    const rule={name,required,source:'developer',nullable,allowBlank:true,coerce:false};
    if (schema && ['number','string','boolean','enum'].includes(schema.type)) {
      const json=z.toJSONSchema(schema,{io:'input',unrepresentable:'any'});
      if (['number','integer','string','boolean'].includes(json.type)) {
        rule.type=json.type;
        rule.typed=true;
        rule.coerce=schema.def.coerce===true;
        if (rule.type==='string') rule.lengthUnit='utf16';
        for (const key of ['minLength','maxLength','minimum','maximum','exclusiveMinimum','exclusiveMaximum']) {
          if (Number.isFinite(json[key]) && Math.abs(json[key])<Number.MAX_SAFE_INTEGER) rule[key]=json[key];
        }
        if (json.format==='email') rule.format='email';
        if (schema.type==='enum' && Array.isArray(json.enum) && json.enum.length<=128 &&
            !/password|secret|token|key|credential/i.test(name) && json.enum.every(v=>typeof v==='string' && v.length<=128))
          rule.enum=json.enum;
      }
    } else if (['object','array'].includes(schema?.type)) {
      rule.type=schema.type;
      rule.typed=true;
    } else if (!schema || ['any','unknown','union','lazy','custom','transform','intersection'].includes(schema.type)) {
      rule.required=false;
      rule.unknown=true;
      delete rule.nullable;
    }
    hints.push(rule);
  }
  return hints;
}

export function handlerContract(Ctor, route, fullPath) {
  const key=route.handler;
  const schema=Ctor.__validators?.[key];
  const paths = new Set([...fullPath.matchAll(/:([A-Za-z_]\w*)/g)].map(m=>m[1]));
  const rules=(Ctor.__requestRules?.[key] || []).map(r=>locateRule(r,route.method,paths));
  const declared=new Map();
  let schemaRead=false;
  return {
    hints() {
      if (!schemaRead) {
        schemaRead=true;
        if (schema) {
          try {
            for (const h of schemaHints(schema)) declared.set(h.name,locateRule(h,route.method,paths));
          } catch { /* Some custom Zod nodes cannot be represented. Use the original parser. */ }
        }
        for (const h of rules) {
          const zod=declared.get(h.name);
          declared.set(h.name,{...zod,...h,required:h.required || !!zod?.required,unknown:false});
        }
      }
      return [...declared.values()].map(h=>({...h}));
    },
    get explicit() {return rules.length>0;},
    validate(params) {
      const issues=validateInputs(rules,params);
      if (issues.length) throw new InputValidationError(issues);
    },
    schema,
  };
}

// Preserve standard Zod codes; identify omitted fields without echoing input in errors.
export function schemaProblems(parsed, params) {
  const issues=parsed.error.issues.map(error=>{
    const field=error.path.join('.');
    const missing=error.code==='invalid_type' && error.path.length===1 && !Object.hasOwn(params,field);
    return {field,code:missing?'required':error.code,
      message:missing?'필수 항목입니다.':error.message};
  });
  return new InputValidationError(issues);
}
