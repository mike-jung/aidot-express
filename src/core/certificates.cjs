'use strict';
const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const { webcrypto, randomBytes, X509Certificate, createPrivateKey, createPublicKey } = require('node:crypto');
const { hostname, prepareTls, certificateInfo } = require('./transport.cjs');
const { protectPath } = require('./httpsConfig.cjs');

function normalizeHosts(input = 'localhost,127.0.0.1,::1') {
  const values = Array.isArray(input) ? input : String(input).split(/[\s,]+/);
  const hosts = [...new Set(values.filter(Boolean).map(hostname))];
  if (!hosts.length || hosts.length > 32) throw new Error('Provide between 1 and 32 certificate hostnames/IP addresses');
  if (hosts.some(host => host === '0.0.0.0' || host === '::')) throw new Error('Use the actual client-facing hostname/IP, not a wildcard bind address');
  return hosts;
}
let generating = false;
function ipHosts(value) {
  const ips = String(value || '').split(/[\s,]+/).filter(Boolean).map(part => {
    const raw = part.startsWith('[') && part.endsWith(']') ? part.slice(1, -1) : part;
    if (!net.isIP(raw) || raw.includes('%')) throw new Error('Provide an IPv4/IPv6 address without a port, scope or URL');
    return hostname(raw);
  });
  if (!ips.length) throw new Error('Provide the IP address used by clients');
  return normalizeHosts([...ips, 'localhost', '127.0.0.1', '::1']);
}
/** Sign independent server keys with a single ephemeral site CA. Only public CA bytes leave this function. */
async function issueCertificates(hostGroups, days, commonNames = [], replicationIpAliases = [], authority, purposes = []) {
  if (!Array.isArray(purposes) || purposes.some(p => !['server','client'].includes(p))) throw new Error('Unexpected certificate purpose');
  hostGroups = hostGroups.map(normalizeHosts);
  days = Number(days);
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('Certificate lifetime must be an integer between 1 and 365 days');
    require('reflect-metadata');
    const x509 = require('@peculiar/x509');
    const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', publicExponent: new Uint8Array([1, 0, 1]), modulusLength: 3072 };
    let caKeys, existing;
    if (authority && authority !== 'create') {
      existing = new X509Certificate(authority.ca);
      const key = createPrivateKey(authority.key);
      if (!existing.ca || !existing.checkPrivateKey(key) || Date.parse(existing.validTo) <= Date.now() + 86400_000)
        throw Error('The managed CA is unavailable or is near expiry. Restore or renew the site CA.');
      const der = key.export({ type:'pkcs8',format:'der' });
      try {
        caKeys = { privateKey: await webcrypto.subtle.importKey('pkcs8',der,algorithm,false,['sign']),
          publicKey: await webcrypto.subtle.importKey('spki',createPublicKey(key).export({type:'spki',format:'der'}),algorithm,true,['verify']) };
      } finally { der.fill(0); }
    } else caKeys = await webcrypto.subtle.generateKey(algorithm, authority === 'create', ['sign', 'verify']);
    const notBefore = new Date(Date.now() - 5 * 60_000);
    const notAfter = new Date(Math.min(Date.now() + days * 86400_000,existing ? Date.parse(existing.validTo) : Infinity));
    const serial = () => '01' + randomBytes(15).toString('hex');
    const ca = existing ? new x509.X509Certificate(authority.ca) : await x509.X509CertificateGenerator.createSelfSigned({
      serialNumber: serial(), name: `CN=aidot-express private CA ${randomBytes(5).toString('hex')}`,
      notBefore, notAfter: new Date(Date.now() + 5 * 365 * 86400_000), signingAlgorithm: algorithm, keys: caKeys,
      extensions: [new x509.BasicConstraintsExtension(true, 0, true),
        new x509.KeyUsagesExtension(x509.KeyUsageFlags.keyCertSign | x509.KeyUsageFlags.cRLSign, true),
        await x509.SubjectKeyIdentifierExtension.create(caKeys.publicKey, false, webcrypto)],
    }, webcrypto);
    const leaves = await Promise.all(hostGroups.map(async (hosts, index) => {
      const commonName = commonNames[index] ? hostname(commonNames[index]) : 'aidot-express server';
      const serverKeys = await webcrypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
      const names = hosts.map(value => ({ type: net.isIP(value) ? 'ip' : 'dns', value }));
      // Some MariaDB Windows replication clients compare a numeric master as dNSName.
      // Retain its standard iPAddress SAN and restrict the alias to the very same IPv4.
      const alias = replicationIpAliases[index];
      if (alias && net.isIPv4(alias) && hosts.includes(alias)) names.push({type:'dns',value:alias});
      const leaf = await x509.X509CertificateGenerator.create({
      serialNumber: serial(), subject: 'CN=' + commonName, issuer: ca.subject,
      publicKey: serverKeys.publicKey, signingKey: caKeys.privateKey, signingAlgorithm: algorithm, notBefore, notAfter,
      extensions: [new x509.BasicConstraintsExtension(false, undefined, true),
        new x509.KeyUsagesExtension(x509.KeyUsageFlags.digitalSignature | x509.KeyUsageFlags.keyEncipherment, true),
        new x509.ExtendedKeyUsageExtension([purposes[index] === 'client' ? '1.3.6.1.5.5.7.3.2' : '1.3.6.1.5.5.7.3.1']),
        new x509.SubjectAlternativeNameExtension(names),
        await x509.SubjectKeyIdentifierExtension.create(serverKeys.publicKey, false, webcrypto),
        await x509.AuthorityKeyIdentifierExtension.create(caKeys.publicKey, false, webcrypto)],
      }, webcrypto);
      const exported = Buffer.from(await webcrypto.subtle.exportKey('pkcs8', serverKeys.privateKey));
      try {
        const key = createPrivateKey({ key: exported, format: 'der', type: 'pkcs8' }).export({ type: 'pkcs8', format: 'pem' });
        return { key, cert: leaf.toString('pem') + '\n' };
      } finally { exported.fill(0); }
    }));
    const material = { ca: ca.toString('pem') + '\n', leaves };
    if (authority === 'create') {
      const der = Buffer.from(await webcrypto.subtle.exportKey('pkcs8',caKeys.privateKey));
      try {material.caKey = createPrivateKey({key:der,type:'pkcs8',format:'der'}).export({type:'pkcs8',format:'pem'});}
      finally {der.fill(0);}
    }
    return material;
}
async function generateCertificate({ hosts, days = 90, baseDir = process.cwd(), outputDir, serverName, managedCa } = {}) {
  if (generating) throw Object.assign(new Error('Certificate generation is already in progress'), { status: 409 });
  hosts = normalizeHosts(hosts);
  if (serverName && !hosts.includes(hostname(serverName))) throw new Error('Server name must be included in certificate SANs');
  generating = true;
  let directory;
  try {
    const { ca, caKey, leaves: [leaf] } = await issueCertificates([hosts], days, [], [], managedCa);
    const parent = path.resolve(baseDir, outputDir || 'certs');
    fs.mkdirSync(parent, { recursive: true, mode: 0o700 });
    directory = fs.mkdtempSync(path.join(parent, `https-${Date.now()}-`));
    protectPath(directory, true);
    const keyFile = path.join(directory, 'server.key');
    const certFile = path.join(directory, 'server.crt');
    const caFile = path.join(directory, 'ca.crt');
    fs.writeFileSync(keyFile, leaf.key, { flag: 'wx', mode: 0o600 });
    fs.writeFileSync(certFile, leaf.cert, { flag: 'wx', mode: 0o600 });
    fs.writeFileSync(caFile, ca, { flag: 'wx', mode: 0o600 });
    if (caKey) fs.writeFileSync(path.join(directory,'managed-ca.key'),caKey,{flag:'wx',mode:0o600});
    const settings = { enabled: true, keyFile, certFile, caFile, passphrase: '', serverName: serverName ? hostname(serverName) : hosts.includes('localhost') ? 'localhost' : hosts[0] };
    const prepared = prepareTls(settings, baseDir);
    return { settings, hosts, certificate: prepared.certificate, ca: certificateInfo(new X509Certificate(ca)) };
  } catch (error) {
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
    throw error;
  } finally { generating = false; }
}
module.exports = { normalizeHosts, ipHosts, issueCertificates, generateCertificate };
