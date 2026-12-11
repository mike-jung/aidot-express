'use strict';
const tls = require('node:tls');
const https = require('node:https');
const { isIP } = require('node:net');
const { Readable } = require('node:stream');
const { X509Certificate } = require('node:crypto');
const { assertSecureNode } = require('./nodeSecurity.cjs');
function pinValue(value) {
  const pin = String(value || '').trim();
  if (!/^(?:[0-9a-f]{64}|(?:[0-9a-f]{2}:){31}[0-9a-f]{2})$/i.test(pin))
    throw Error('Provide a SHA-256 certificate fingerprint');
  return pin.replaceAll(':', '').toLowerCase();
}
function ipTarget(input) {
  const u = new URL(input);
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (u.protocol !== 'https:' || !isIP(host) || u.username || u.password || u.hash)
    throw Error('Expected an HTTPS IP address without credentials');
  return { u, host, port: Number(u.port || 443) };
}
function verifyLeaf(raw, ip, pin, now = Date.now()) {
  const cert = new X509Certificate(raw);
  if (pinValue(cert.fingerprint256) !== pinValue(pin)) throw Error('Server certificate SHA-256 mismatch');
  if (cert.ca || !cert.checkIP(ip) || now < Date.parse(cert.validFrom) || now >= Date.parse(cert.validTo))
    throw Error('Server certificate IP or validity mismatch');
  return cert;
}
// TLS exceptions are local to a single handshake. Do not expose the socket to
// the HTTP client (including Authorization headers) until the leaf has passed.
function pinnedAgent(origin, fingerprint, signal) {
  const { host, port } = ipTarget(origin),
    pin = pinValue(fingerprint);
  const agent = new https.Agent({ keepAlive: false, maxCachedSessions: 0 });
  agent.createConnection = (options, callback) => {
    if (options.host?.replace(/^\[|\]$/g, '') !== host || Number(options.port || 443) !== port)
      return callback(Error('Pinned origin mismatch'));
    const socket = tls.connect({ host, port, minVersion: 'TLSv1.2', rejectUnauthorized: false, signal });
    let finished = false;
    const finish = (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      socket.removeListener('error', finish);
      if (err) socket.destroy();
      callback(err, err ? undefined : socket);
    };
    const timer = setTimeout(() => finish(Error('IP TLS handshake timed out')), 10000);
    socket.once('error', finish);
    socket.once('secureConnect', () => {
      try {
        verifyLeaf(socket.getPeerCertificate().raw, host, pin);
        socket.disableRenegotiation();
      } catch (e) {
        return finish(e);
      }
      finish(null);
    });
  };
  return agent;
}
async function pinnedFetch(input, init = {}, fingerprint) {
  assertSecureNode();
  const { u } = ipTarget(input);
  const headers = new Headers(init.headers);
  if (headers.has('host')) throw Error('A custom Host is not permitted');
  headers.set('accept-encoding', 'identity');
  const method = (init.method || 'GET').toUpperCase();
  return new Promise((resolve, reject) => {
    const req = https.request(
      u,
      {
        method,
        headers: Object.fromEntries(headers),
        signal: init.signal,
        agent: pinnedAgent(u, fingerprint, init.signal),
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400) {
          res.destroy();
          return reject(Error('IP TLS redirects are not permitted'));
        }
        const body =
          method === 'HEAD' || [204, 205, 304].includes(res.statusCode) ? null : Readable.toWeb(res);
        if (!body) res.resume();
        try {
          resolve(new Response(body, { status: res.statusCode, headers: res.headers }));
        } catch (e) {
          res.destroy();
          reject(e);
        }
      },
    );
    req.once('error', reject);
    req.end(init.body);
  });
}
function createIpClient(origin, { rejectUnauthorized = true, fingerprint256, ca } = {}) {
  assertSecureNode();
  const { u } = ipTarget(origin);
  if (typeof rejectUnauthorized !== 'boolean' || u.pathname !== '/' || u.search)
    throw Error('Invalid TLS client options');
  if (!rejectUnauthorized) pinValue(fingerprint256);
  if (rejectUnauthorized && fingerprint256) throw Error('Select the CA or fingerprint validation method');
  return {
    request(input, options = {}, onResponse) {
      const target = new URL(input, u);
      if (target.origin !== u.origin || target.username || target.password)
        throw Error('Unexpected target');
      const { method, headers, signal, timeout } = options;
      return https.request(
        target,
        {
          method,
          headers,
          signal,
          timeout,
          minVersion: 'TLSv1.2',
          ...(rejectUnauthorized
            ? { ca, rejectUnauthorized: true, agent: false }
            : { agent: pinnedAgent(u, fingerprint256, signal) }),
        },
        onResponse,
      );
    },
    fetch(input, init) {
      const target = new URL(input, u);
      if (target.origin !== u.origin || rejectUnauthorized)
        throw Error('Use this fetch adapter only with the configured pinned IP');
      return pinnedFetch(target, init, fingerprint256);
    },
  };
}
module.exports = { pinnedAgent, pinnedFetch, createIpClient, verifyLeaf, pinValue, ipTarget };
