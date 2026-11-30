'use strict';
const https = require('node:https');
const http = require('node:http');
class KmsApiError extends Error {
  constructor(code, {status = 0, retryable = false} = {}) {
    super(code); this.name = 'KmsApiError'; this.status = status; this.code = code; this.retryable = retryable;
  }
}
const fail = (code, status = 0, retryable = false) => new KmsApiError(code, {status, retryable});
function bounded(value, fallback, max) {
  const n = value ?? fallback;
  if (!Number.isSafeInteger(n) || n < 1 || n > max) throw new TypeError('Invalid KMS transport limit');
  return n;
}
/** Node built-ins only; certificate chain and hostname validation stay enabled. */
class HttpClient {
  constructor(opts = {}) {
    const u = new URL(opts.baseUrl);
    if (u.username || u.password || u.search || u.hash) throw new Error('Invalid KMS baseUrl');
    const loopback = ['localhost','127.0.0.1','[::1]'].includes(u.hostname);
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && loopback && process.env.NODE_ENV !== 'production')) throw new Error('Use HTTPS for KMS');
    if (typeof opts.apiKey !== 'string' || !opts.apiKey || /[\r\n]/.test(opts.apiKey)) throw new Error('A valid API key is required');
    this.baseUrl = u.href.replace(/\/+$/, ''); this.apiKey = opts.apiKey;
    this.timeoutMs = bounded(opts.timeoutMs, 10000, 120000);
    this.maxResponseBytes = bounded(opts.maxResponseBytes, 1048576, 8388608);
    this.maxRequestBytes = bounded(opts.maxRequestBytes, 524288, 8388608);
    this.retries = opts.retries ?? 2;
    if (!Number.isSafeInteger(this.retries) || this.retries < 0 || this.retries > 4) throw new Error('Invalid retry count');
    this.retryDelayMs = bounded(opts.retryDelayMs, 300, 10000);
    this.fetch = opts.fetch || null;
    this.tls = {};
    for (const [k,v] of Object.entries(opts.tls || {})) {
      if (!['ca','cert','key','pfx','passphrase','minVersion'].includes(k)) throw new Error('Unsupported KMS TLS option');
      if (k === 'minVersion' && !['TLSv1.2','TLSv1.3'].includes(v)) throw new Error('TLS 1.2 or newer required');
      this.tls[k] = v;
    }
    if (!!this.tls.cert !== !!this.tls.key) throw new Error('Client cert and key must be configured together');
    if (this.fetch && Object.keys(this.tls).length) throw new Error('TLS credentials require node HTTPS transport');
  }
  async request(method, path, body) {
    if (typeof path !== 'string' || !/^\/[a-zA-Z0-9/_-]+$/.test(path)) throw new Error('Invalid KMS API path');
    const json = body === undefined ? undefined : JSON.stringify(body);
    if (json && Buffer.byteLength(json) > this.maxRequestBytes) throw fail('KMS_REQUEST_TOO_LARGE');
    const retries = method === 'GET' || /\/(decrypt|unwrap-data-key)$/.test(path) ? this.retries : 0;
    for (let attempt = 0; ; attempt++) {
      try { return await this._once(method, this.baseUrl + path, json); }
      catch (e) {
        if (!(e instanceof KmsApiError) || !e.retryable || attempt >= retries) throw e;
        await new Promise(resolve => setTimeout(resolve, this.retryDelayMs * 2 ** attempt));
      }
    }
  }
  _decode(status, text) {
    if (status >= 300 && status < 400) throw fail('KMS_REDIRECT_DENIED', status);
    if (status < 200 || status >= 300) throw fail('KMS_HTTP_ERROR', status, [502,503,504].includes(status));
    let value;
    try { value = JSON.parse(text); } catch { throw fail('KMS_INVALID_JSON', status); }
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw fail('KMS_INVALID_JSON', status);
    return value.data ?? value;
  }
  async _once(method, url, json) {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), this.timeoutMs);
    const headers = {'Content-Type':'application/json',Accept:'application/json','X-API-Key':this.apiKey};
    try {
      if (this.fetch) {
        const res = await this.fetch(url, {method,headers,body:json,signal:ctl.signal,redirect:'error'});
        if (Number(res.headers.get('content-length')) > this.maxResponseBytes) { await res.body?.cancel(); throw fail('KMS_RESPONSE_TOO_LARGE'); }
        const chunks = []; let bytes = 0;
        if (res.body) for await (const b of res.body) { bytes += b.length; if (bytes > this.maxResponseBytes) throw fail('KMS_RESPONSE_TOO_LARGE'); chunks.push(Buffer.from(b)); }
        return this._decode(res.status, Buffer.concat(chunks).toString('utf8'));
      }
      return await new Promise((resolve,reject) => {
        const u = new URL(url); const driver = u.protocol === 'https:' ? https : http;
        const req = driver.request(u, {...this.tls,minVersion:this.tls.minVersion || 'TLSv1.2',rejectUnauthorized:true,
          method,headers,signal:ctl.signal,agent:false}, res => {
          if (Number(res.headers['content-length']) > this.maxResponseBytes) { res.destroy(); reject(fail('KMS_RESPONSE_TOO_LARGE')); return; }
          const chunks = []; let bytes = 0;
          res.on('data', b => { bytes += b.length; if (bytes > this.maxResponseBytes) { res.destroy(); reject(fail('KMS_RESPONSE_TOO_LARGE')); } else chunks.push(b); });
          res.on('error',reject);
          res.on('end', () => { try { resolve(this._decode(res.statusCode,Buffer.concat(chunks).toString('utf8'))); } catch(e) { reject(e); } });
        });
        req.on('error',reject); if (json) req.write(json); req.end();
      });
    } catch(e) {
      if (e instanceof KmsApiError) throw e;
      if (ctl.signal.aborted) throw fail('KMS_TIMEOUT',0,true);
      throw fail('KMS_TRANSPORT_ERROR',0,['ECONNRESET','ECONNREFUSED','EPIPE','ETIMEDOUT'].includes(e.code));
    } finally { clearTimeout(timer); }
  }
  get(path) { return this.request('GET',path); }
  post(path,body) { return this.request('POST',path,body); }
  put(path,body) { return this.request('PUT',path,body); }
  del(path) { return this.request('DELETE',path); }
}
module.exports = {HttpClient,KmsApiError};
