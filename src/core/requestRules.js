// Shared by the HTTP runtime, MCI adapter and the browser. No dependencies,
// input mutation, data lookups or evaluation of user-supplied expressions.
export const inputName = key => typeof key === 'string' && /^[A-Za-z_]\w{0,127}$/.test(key)
  && !['__proto__','constructor','prototype'].includes(key);

const own = (obj, key) => obj != null && Object.hasOwn(obj, key);
export function isInputRequired(rule, params) {
  const cond = rule.requiredIf;
  if (rule.required === true) return true;
  if (!cond || !own(params, cond.field)) return false;
  const other = params[cond.field];
  return other === cond.equals || (typeof other === 'string' && ['number','boolean'].includes(typeof cond.equals)
    && other === String(cond.equals));
}

const numeric = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const email = /^(?!\.)(?!.*\.\.)[a-z0-9_'+.\-]*[a-z0-9_+\-]@(?:[a-z0-9][a-z0-9\-]*\.)+[a-z]{2,}$/i;
function valueForCheck(h, raw) {
  if (h.trim && typeof raw === 'string') raw=raw.trim();
  if (typeof raw !== 'string' || !h.coerce) return raw;
  if (h.type === 'boolean' && (raw === 'true' || raw === 'false')) return raw === 'true';
  if (['integer','number'].includes(h.type) && numeric.test(raw)) return Number(raw);
  return raw;
}
function correctType(type, v) {
  if (type === 'integer') return Number.isSafeInteger(v);
  if (type === 'number') return Number.isFinite(v);
  if (type === 'array') return Array.isArray(v);
  if (type === 'object') return !!v && typeof v === 'object' && !Array.isArray(v);
  return !type || typeof v === type;
}

// One actionable problem per field. SQL type guesses are advisory. Do not
// coerce the actual value passed to a handler or include it in an error.
export function validateInputs(hints, params) {
  const errors = [];
  for (const h of hints) {
    const field = h.name;
    if (!inputName(field)) continue;
    const required = isInputRequired(h,params);
    const value = own(params,field) ? valueForCheck(h,params[field]) : undefined;
    const fail = (code,message) => errors.push({field,code,message});
    if (value === undefined) {
      if (required) fail('required','필수 항목입니다.');
      continue;
    }
    if (value === null) {
      if (h.nullable !== true && (required || h.nullable === false || h.typed === true))
        fail('nullValue','null을 사용할 수 없습니다.');
      continue;
    }
    if (required && typeof value === 'string' && !value.trim() && !h.allowBlank) {
      fail('blank','공백이 아닌 값을 입력하세요.');
      continue;
    }
    if (h.typed === true && !correctType(h.type,value)) {
      fail('type','값의 자료형을 확인하세요.');
      continue;
    }
    if (Array.isArray(h.enum) && !h.enum.includes(value)) {
      fail('enum','허용된 값 중 하나를 선택하세요.');
      continue;
    }
    if (Array.isArray(value)) {
      if (value.length < h.minItems) fail('minItems',h.minItems+'개 이상 입력하세요.');
      else if (value.length > h.maxItems) fail('maxItems',h.maxItems+'개 이하로 입력하세요.');
      else if (h.itemRules?.length) {
        for (const [i,entry] of value.entries()) {
          if (!correctType('object',entry)) {
            errors.push({field,code:'items',row:i+1,message:(i+1)+'행에 객체를 입력하세요.'});
            break;
          }
          const [problem] = validateInputs(h.itemRules,entry);
          if (problem) {
            errors.push({field,code:'items',row:i+1,itemField:problem.field,itemCode:problem.code,
              message:(i+1)+'행 '+problem.field+' · '+problem.message});
            break;
          }
        }
      }
    } else if (typeof value === 'string') {
      const len = h.lengthUnit==='utf16' ? value.length :
        (h.minLength != null || h.maxLength != null ? Array.from(value).length : 0);
      if (len < h.minLength) fail('minLength',h.minLength+'자 이상 입력하세요.');
      else if (len > h.maxLength) fail('maxLength',h.maxLength+'자 이내로 입력하세요.');
      else if (h.format==='email' && !email.test(value)) fail('email','이메일 주소를 확인하세요.');
    } else if (typeof value === 'number') {
      if (value < h.minimum) fail('minimum',h.minimum+' 이상의 값을 입력하세요.');
      else if (value > h.maximum) fail('maximum',h.maximum+' 이하의 값을 입력하세요.');
      else if (value <= h.exclusiveMinimum) fail('minimum',h.exclusiveMinimum+'보다 큰 값을 입력하세요.');
      else if (value >= h.exclusiveMaximum) fail('maximum',h.exclusiveMaximum+'보다 작은 값을 입력하세요.');
    }
  }
  return errors;
}

export class InputValidationError extends Error {
  constructor(issues) {
    const fields = [...new Set(issues.map(e=>e.field).filter(Boolean))];
    const missing = issues.every(i=>['required','blank','nullValue'].includes(i.code));
    super((missing ? '필수 요청 항목을 입력해 주세요.' : '요청 항목을 확인해 주세요.') +
      (fields.length ? ' ('+fields.join(', ')+')' : ''));
    this.status=400;
    this.fields=fields;
    this.issues=issues;
  }
}
