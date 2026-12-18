/** Receiving deadlines do not impose a time limit on long-lived SSE responses. */
export function configureHttpServer(server, config) {
  server.headersTimeout = config.headersTimeoutMs;
  server.requestTimeout = config.requestTimeoutMs;
  server.keepAliveTimeout = config.keepAliveTimeoutMs;
  server.maxRequestsPerSocket = config.maxRequestsPerSocket;
  return server;
}

export function validateServerLimits(config) {
  const units = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };
  const match = /^(\d+(?:\.\d+)?)\s*(b|kb|mb|gb)?$/i.exec(String(config.bodyLimit).trim());
  const bytes = match ? Number(match[1]) * (units[(match[2] || 'b').toLowerCase()]) : NaN;
  if (!Number.isFinite(bytes) || bytes < 1 || bytes > 1024 ** 3) throw new Error('BODY_LIMIT must be between 1 byte and 1gb');
  for (const name of ['headersTimeoutMs', 'requestTimeoutMs', 'keepAliveTimeoutMs', 'maxRequestsPerSocket']) {
    if (!Number.isSafeInteger(config[name]) || config[name] <= 0) throw new Error(`Invalid server limit: ${name}`);
  }
  if (config.headersTimeoutMs > config.requestTimeoutMs) throw new Error('HTTP_HEADERS_TIMEOUT_MS must not exceed HTTP_REQUEST_TIMEOUT_MS');
}

// Larger setInterval delays overflow the timer supported by the memory store.
const MAX_WINDOW_MS = 2_147_483_647;
function positive(value, name, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < 1 || value > max)
    throw new Error(`${name} must be a positive integer no greater than ${max}`);
  return value;
}

export function rateLimitOverrides(env) {
  function read(name, scale = 1) {
    if (env[name] === undefined) return undefined;
    const value = String(env[name]).trim();
    if (!/^\d+$/.test(value)) throw new Error(name + ' must be a positive integer');
    return positive(Number(value), name, scale === 1 ? Number.MAX_SAFE_INTEGER : Math.floor(MAX_WINDOW_MS / scale)) * scale;
  }
  let enabled;
  if (env.RATE_LIMIT_ENABLED !== undefined) {
    const flag = String(env.RATE_LIMIT_ENABLED).trim().toLowerCase();
    if (!['true', 'false', '1', '0'].includes(flag))
      throw new Error('RATE_LIMIT_ENABLED must be true, false, 1 or 0');
    enabled = flag === 'true' || flag === '1';
  }
  return {
    rateLimit: { enabled, windowMs: read('RATE_LIMIT_WINDOW_MIN', 60000), max: read('RATE_LIMIT_MAX') },
    authRateLimit: { windowMs: read('AUTH_RATE_LIMIT_WINDOW_MIN', 60000), max: read('AUTH_RATE_LIMIT_MAX') },
  };
}

export function validateRateLimits(security) {
  if (typeof security?.rateLimit?.enabled !== 'boolean') throw new Error('Invalid RATE_LIMIT_ENABLED');
  for (const [settings, prefix] of [[security.rateLimit, ''], [security.authRateLimit, 'AUTH_']]) {
    positive(settings?.max, prefix + 'RATE_LIMIT_MAX');
    positive(settings?.windowMs, prefix + 'RATE_LIMIT_WINDOW_MIN (converted to milliseconds)', MAX_WINDOW_MS);
  }
}

// Register before any request body parser. Both limiters use Express's trusted
// req.ip and the same proxy policy as the rest of the app.
export function installRateLimits(app, security, rateLimit) {
  const headers = { standardHeaders: 'draft-8', legacyHeaders: false };
  if (security.rateLimit.enabled) {
    app.use(rateLimit({
      ...headers, windowMs: security.rateLimit.windowMs, limit: security.rateLimit.max,
      message: { ok: false, message: 'Too Many Requests' },
      skip: req => /^\/health(?:\/|$)/.test(req.path),
    }));
  }
  // One authentication budget remains active even when the general limit is off.
  const authLimiter = rateLimit({
    ...headers, windowMs: security.authRateLimit.windowMs, limit: security.authRateLimit.max,
    skipSuccessfulRequests: true,
    message: { ok: false, message: 'Too many authentication attempts' },
  });
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/signup', authLimiter);
  app.use('/api/auth/refresh', authLimiter);
  app.use('/api/admin/auth/login', authLimiter);
  app.use('/api/admin/auth/signup', authLimiter);
  app.use('/api/admin/auth/refresh', authLimiter);
}
