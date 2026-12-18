// Server hints describe field names. Defaults and examples can contain user data.
export const canEditFields = widget => ['queryForm','form','formDialog'].includes(widget?.kind);
export function validName(name) {
  return typeof name === 'string' && /^[A-Za-z_$][\w$]{0,79}$/.test(name)
    && !['__proto__','constructor','prototype'].includes(name);
}
export function addSuggestedFields(existing, inputs, path='') {
  const fields = [...existing];
  const used = new Set(['requestCode', ...fields.map(f=>f.name)]);
  for (const m of path.matchAll(/(?:\/:|\{)([\w$]+)/g)) used.add(m[1]);
  for (const input of inputs) {
    const name = input?.name;
    if (!validName(name) || used.has(name) ||
        /password|secret|authorization|passwd|token|api_?key/i.test(name) ||
        (input.in && !['body','query'].includes(input.in))) continue;
    used.add(name);
    const type = ['integer','number'].includes(input.type) ? 'number' :
      input.type==='boolean' ? 'boolean' : 'string';
    fields.push({name, label:name, type, required:input.required===true, default:''});
  }
  return fields;
}

