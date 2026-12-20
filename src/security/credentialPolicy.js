// Checked only on credential creation and replacement, never on ordinary
// login. Comparisons are normalized, but the submitted secret is never changed.
// No identity registry lookups, personal identifiers or candidate values are
// logged, persisted or returned by this module.
const folded = text => text.normalize('NFKC').toLowerCase();
const compact = text => folded(text).replace(/[^\p{L}\p{N}]/gu, '');
const sequences = ['0123456789','qwertyuiop','asdfghjkl','zxcvbnm','abcdefghijklmnopqrstuvwxyz']
  .flatMap(row => [row,[...row].reverse().join('')]);
const runs = new Set(sequences.flatMap(row => Array.from({length:row.length-3},(_,n) => row.slice(n,n+4))));
const common = ['password','changeme','letmein','administrator','passw0rd','welcome','비밀번호','초기암호'];
function hasPersonalPattern(text) {
  // Screen common date, phone and personal-ID shapes without collecting the
  // employee's date of birth, phone number or national identifier.
  const digits = text.replace(/[\s./()-]/gu,'');
  return /[0-9]{9,}|(?:19|20)?\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12][0-9]|3[01])/.test(digits);
}
function hasAccountContext(text,account,blocked) {
  const words = [account?.username,account?.name,typeof account?.email==='string'?account.email.split('@')[0]:'',account?.department,...blocked];
  return words.some(word => {
    if (typeof word !== 'string') return false;
    const term = compact(word);
    return [...term].length >= 2 && text.includes(term);
  });
}
const badPolicy = () => { throw new Error('Invalid credential policy configuration'); };
const invalid = code => { throw Object.assign(new Error(code),{status:400,code}); };

// The optional blocked terms are organization words, never employee records.
// Use AUTH_CREDENTIAL_POLICY=strict and e.g. AUTH_CREDENTIAL_BLOCKED_TERMS=ExampleOrg,Finance.
export function compileCredentialPolicy(mode,minimum=()=>16,terms='') {
  if (!['strict','standard',undefined,''].includes(mode)) badPolicy();
  const strict = mode === 'strict';
  const blocked = [];
  if (strict && terms) {
    if (typeof terms !== 'string' || terms.length > 4096 || terms.split(',').length > 64) badPolicy();
    for (const term of terms.split(',')) {
      if ([...compact(term)].length < 2 || term.length > 100) badPolicy();
      blocked.push(term);
    }
  }
  function length() {
    if (!strict) return 0;
    const min = Number(minimum() ?? 16);
    if (!Number.isSafeInteger(min) || min < 1 || min > 128) badPolicy();
    return Math.max(min,16);
  }
  length();
  function problem(value,account={}) {
    if (!strict) return null;
    if (typeof value !== 'string' || value.length > 256 || [...value].length > 128 ||
        /[\p{Cc}\p{Cf}\p{Cs}]/u.test(value)) return 'PASSWORD_STRICT_FORMAT';
    if ([...value].length < length()) return 'PASSWORD_STRICT_MINIMUM_'+length();
    if (!/[a-z]/i.test(value) || !/[0-9]/.test(value)) return 'PASSWORD_STRICT_FORMAT';
    const text = compact(value);
    if (hasAccountContext(text,account,blocked) || hasPersonalPattern(folded(value))) return 'PASSWORD_STRICT_CONTEXT';
    if (common.some(word=>text.includes(word)) || /(.)\1{3}/u.test(folded(value)) ||
        /^(.{1,8})\1+$/u.test(folded(value))) return 'PASSWORD_STRICT_GUESSABLE';
    for (let i=0;i+4<=text.length;i++) if (runs.has(text.slice(i,i+4))) return 'PASSWORD_STRICT_GUESSABLE';
    return null;
  }
  function check(value,account) {
    const reason=problem(value,account);
    if (reason) invalid(reason);
  }
  async function checkDifferent(value,hash,verify) {
    if (!strict) return;
    if (!hash) throw Object.assign(new Error('Credential verification unavailable'),{status:503});
    let same;
    try { same=await verify(hash,value); }
    catch { throw Object.assign(new Error('Credential verification unavailable'),{status:503}); }
    if (same) invalid('PASSWORD_STRICT_REUSED');
  }
  function generate(create,account) {
    for (let i=0;i<32;i++) {
      const candidate=create();
      if (!problem(candidate,account)) return candidate;
    }
    throw new Error('Could not generate a compliant credential');
  }
  return Object.freeze({strict,length,problem,check,checkDifferent,generate});
}
