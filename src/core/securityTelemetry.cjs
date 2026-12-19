'use strict';

// One process-local counter set. No request, path, account or event history
// is retained. The supervisor accepts only this closed list of integer fields.
const fields = ['authFailures', 'unauthorized', 'denied', 'rateLimited', 'oversized', 'serverErrors'];
const health = /^\/health(?:\/(?:live|ready))?\/?(?:\?|$)/i;
const login = /^\/api\/(?:(?:admin\/)?auth\/(?:login|continue)|admin\/auth\/login\/passkey\/verify)\/?(?:\?|$)/i;

function sanitize(source, previous) {
  const result = {};
  for (const key of fields) {
    const value = source && Object.hasOwn(source, key) ? source[key] : undefined;
    const last = previous?.[key] ?? 0;
    result[key] = Number.isSafeInteger(value) && value >= last ? value : last;
  }
  return result;
}

function counter(status, isLogin) {
  if (isLogin && (status === 401 || status === 423)) return 'authFailures';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'denied';
  if (status === 413) return 'oversized';
  if (status === 429) return 'rateLimited';
  if (status >= 500 && status < 600) return 'serverErrors';
  return null;
}

function createCollector(channel) {
  const counts = sanitize();
  let dirty = false;
  let sending = false;
  const timer = setInterval(() => {
    if (!dirty || sending || !channel.connected) return;
    // One snapshot in flight. Changes made during a send stay dirty.
    dirty = false;
    sending = true;
    const done = error => {
      sending = false;
      if (error) dirty = true;
    };
    try { channel.send({ type: 'aidot:security', counts: { ...counts } }, done); }
    catch (error) { done(error); }
  }, 5000);
  timer.unref();
  channel.once('disconnect', () => clearInterval(timer));

  function watchResponse(res, isLogin) {
    res.once('finish', () => {
      const key = counter(res.statusCode, isLogin);
      if (key && counts[key] < Number.MAX_SAFE_INTEGER) {
        counts[key]++;
        dirty = true;
      }
    });
  }
  return function securityTelemetry(req, res, next) {
    const url = req.originalUrl || req.url || '';
    // A standby node deliberately answers /health/ready with HTTP 503.
    if (!health.test(url)) watchResponse(res, req.method === 'POST' && login.test(url));
    next();
  };
}

let collector;
function install(app) {
  if (process.env.AIDOT_SUPERVISED !== '1' || !process.connected || !process.send) return;
  collector ??= createCollector(process);
  app.use(collector);
}

module.exports = { install, sanitize, createCollector };
