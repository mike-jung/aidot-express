import { enterpriseTransport } from './enterpriseTransport.js';

export const canExportBxp = Boolean(enterpriseTransport);
export const needsBxpSdk = project => project?.config?.apiTransport === 'bxp';
export const isSdkPath = path => enterpriseTransport?.isSdkPath(path) ?? false;

// The installed module determines availability even if a saved project
// provides an SDK or the server advertises an Enterprise license.
function requireTransport() {
  if (!enterpriseTransport) throw new Error('BXP SDK export requires Enterprise');
  return enterpriseTransport;
}
export const requestBxpSdk = (http, signal) => requireTransport().fetchSdk(http, signal);

export function genTransportFiles(project) {
  return needsBxpSdk(project) ? requireTransport().genTransportFiles(project) : [];
}

export function transportEnv(project) {
  return needsBxpSdk(project) ? requireTransport().transportEnv(project) : '';
}

export function transportProxy(project) {
  return needsBxpSdk(project) ? requireTransport().transportProxy() : '';
}

export function transportClient(project) {
  return needsBxpSdk(project)
    ? requireTransport().transportClient()
    : { imports: '', setup: '', preventReplay: '' };
}

export function transportReadme(project, lang) {
  return needsBxpSdk(project) ? requireTransport().transportReadme(project, lang) : '';
}

// A local HTTPS console is also the API server. Carry its origin into the
// downloaded project without copying credentials, paths or remote hosts.
export function defaultProxyTarget(project) {
  if (needsBxpSdk(project)) return requireTransport().defaultTarget;
  const origin = globalThis.location?.origin;
  if (typeof origin === 'string' && /^https:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(origin)) {
    try { return new URL(origin).origin; } catch { /* use the standalone default */ }
  }
  return 'http://localhost:7901';
}
