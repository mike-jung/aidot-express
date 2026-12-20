// Trusted data sources only. No prompt or model parameter selects a service, query or column.
import container from '../../../src/core/container.js';
import config from '../../../src/config/index.js';
import { aiAssistantEnabled } from '../../../src/core/featureSwitches.mjs';
import { granting } from './studioAccess.mjs';
import { assertAdminOperation } from '../../../src/security/operations.js';

export function unavailable() {
  throw Object.assign(new Error('해당 통계를 읽지 못했습니다. 콘솔에서 연결과 수집 상태를 확인합니다.'), {status:503, studio:true});
}

export function guard({req, signal}, id) {
  signal?.throwIfAborted();
  const user = req?.user;
  if (!aiAssistantEnabled() || !granting(req)) {
    throw Object.assign(new Error('관리자 로그인과 AI 작업실 사용 설정을 확인합니다.'), {status:403, studio:true});
  }
  assertAdminOperation('AiStudioController', 'stream');
  const roles = config.logView?.roles;
  if (id === 'logs' && Array.isArray(roles) && roles.length && !roles.includes(user.role)) {
    throw Object.assign(new Error('이 계정은 서버 로그를 조회할 수 없습니다.'), {status:403, studio:true});
  }
}

export function service({services}, name) {
  const key = name[0].toLowerCase() + name.slice(1);
  return services?.[key] ?? container.resolve(name);
}

// Explicitly project numbers, enums and validated static code identifiers. Never expose
// hostnames, query strings, paths from real requests, user names or exception messages.
export function numeric(value) {
  if (typeof value !== 'number' && typeof value !== 'bigint' &&
      !(typeof value === 'string' && /^-?\d+(?:\.\d+)?$/.test(value))) return null;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? Math.round(n * 100) / 100 : null;
}
export const choice = (value, allowed) => allowed.includes(value) ? value : '—';
export const codeName = value => typeof value === 'string' && /^[a-zA-Z_][a-zA-Z0-9_.-]{0,79}$/.test(value) &&
  !/(?:password|passwd|secret|token|credential|authorization|private.?key|api.?key|[0-9]{6}|[a-f0-9]{22})/i.test(value) ? value : '—';
export function period(text, fallback, maximum) {
  const normalized = text.replace(/\b(?:last|past|previous)\s+(?=(?:minute|hour|day)\b)/i, '1 ')
    .replace(/\b(?:one|a|an)\s+(?=(?:minute|hour|day)\b)/i, '1 ')
    .replace(/한\s*시간/, '1시간');
  const duration = /(\d{1,9})\s*(초|분|시간|일|seconds?\b|secs?\b|minutes?\b|mins?\b|hours?\b|hrs?\b|days?\b)/i.exec(normalized);
  if (!duration) return fallback;
  const unit = duration[2].toLowerCase();
  const factor = /^(일|d)/.test(unit) ? 86400 : /^(시간|h)/.test(unit) ? 3600 : /^(분|m)/.test(unit) ? 60 : 1;
  return Math.max(1, Math.min(maximum, Number(duration[1]) * factor));
}
export const duration = seconds => seconds % 86400 === 0 ? seconds / 86400 + '일' :
  seconds % 3600 === 0 ? seconds / 3600 + '시간' : seconds % 60 === 0 ? seconds / 60 + '분' : seconds + '초';

export function summary(message, rows) {
  const note = rows.length > 40 ? ` 전체 ${rows.length}건 중 40건까지 표시합니다.` : '';
  return {message: message + note, rows: rows.slice(0, 40)};
}
