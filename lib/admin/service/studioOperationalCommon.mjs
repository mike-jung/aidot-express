import {assertAdminOperation} from '../../../src/security/operations.js';
import {guard} from './studioObserveShared.mjs';
import {fail} from './studioCrudSchema.mjs';

// The console and AI actions share role checks. A named route is never a
// user-supplied controller, URL, database table or method.
export function check(ctx, target, topic) {
  guard(ctx,topic);
  assertAdminOperation(...target);
}

export const parseText = raw => typeof raw === 'string' && raw.length <= 240 &&
  !/[\r\n]|하지\s*마|지\s*말|하지\s*않|\b(?:never|do not|don.t)\b/i.test(raw)
  ? raw.trim().replace(/[.!?。？]+$/,'').replace(/(?:[.,]\s*|\s+)(?:계획만(?:\s*보여\s*줘)?|미리\s*보기|plan only|preview)$/i,'').trim()
  : '';

export function timestamp(value) {
  if (typeof value !== 'string' && !(value instanceof Date) && typeof value !== 'number') return '—';
  const t = new Date(value);
  return Number.isFinite(t.getTime()) ? t.toISOString() : '—';
}

export function read(id, label, example, exampleEn, pattern, target, handler, extra={}) {
  return Object.freeze({
    id:'operational.'+id,label,example,exampleEn,
    available:extra.available, match:text=>pattern.test(parseText(text)),
    async run(ctx) {
      check(ctx,target,extra.topic);
      const match=pattern.exec(parseText(ctx.text));
      if(!match) fail('조회 대상과 요청을 확인합니다.');
      let result;
      try {
        result=await handler(ctx,match);
      } catch(error) {
        ctx.signal?.throwIfAborted();
        if(error.studio)throw error;
        fail('이 항목을 조회할 수 없습니다. 수집 상태와 권한을 확인합니다.',503);
      }
      check(ctx,target,extra.topic);
      return result;
    }
  });
}
