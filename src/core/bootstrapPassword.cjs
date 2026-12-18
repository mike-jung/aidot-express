'use strict';
const { randomInt } = require('node:crypto');

const DEFAULT_ADMIN_PASSWORD = 'test12345678!@';
const LOCAL_BOOTSTRAP_CONTEXT = Buffer.from('aidot-local-bootstrap-v1');
function isLocalBootstrapHash(hash) {
  const parameters = String(hash || '').split('$')[3]?.split(',') || [];
  return parameters.includes('data=' + LOCAL_BOOTSTRAP_CONTEXT.toString('base64').replace(/=+$/, ''));
}

function randomPassword(length = 20, username = '') {
  length = Math.max(20, Math.ceil(Number(length) || 20));
  if (length > 200) throw new Error('Password length must not exceed 200 characters');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';
  for (let attempt = 0; attempt < 100; attempt++) {
    const password = Array.from({ length }, () => alphabet[randomInt(alphabet.length)]).join('');
    if (/[A-Z]/.test(password) && /[a-z]/.test(password) && /[2-9]/.test(password)
        && (!username || !password.toLowerCase().includes(username.toLowerCase()))) return password;
  }
  throw new Error('Could not generate a password matching the account policy');
}

function initialPassword({ env = process.env, production = false, secured = false, minLength = 20 } = {}) {
  const desktop = env.IS_ELECTRON === '1' && !!env.ELECTRON_USER_DATA;
  const lab = env.AIDOT_MCI_LAB_ENABLED === 'true' || (env.AIDOT_ENV_EXCLUSIVE === 'true' && !!env.AIDOT_MCI_LAB_DIR);
  if (env.ADMIN_INITIAL_PASSWORD) return { password: env.ADMIN_INITIAL_PASSWORD, source: 'ADMIN_INITIAL_PASSWORD', disclose: desktop || lab, generated: false };
  // Old service configurations wrote "false" even when an operator made no choice.
  // Never reuse a shared password on a fresh production server database.
  const server = production && !lab && (!desktop || env.AIDOT_SERVICE_MODE === '1');
  if (server || secured || env.ADMIN_GENERATE_INITIAL_PASSWORD === 'true') return { password: randomPassword(minLength, env.ADMIN_INITIAL_USERNAME || 'admin'), source: 'one-time random', disclose: true, generated: true };
  return { password: DEFAULT_ADMIN_PASSWORD, source: '로컬 초기 비밀번호', disclose: desktop || production || lab, generated: false };
}

module.exports = { DEFAULT_ADMIN_PASSWORD, LOCAL_BOOTSTRAP_CONTEXT, isLocalBootstrapHash, randomPassword, initialPassword };
