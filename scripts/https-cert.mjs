#!/usr/bin/env node
import path from 'node:path';
import fs from 'node:fs';
import { isIP } from 'node:net';
import { X509Certificate } from 'node:crypto';
import { parseArgs } from 'node:util';
import certificates from '../src/core/certificates.cjs';
import settingsFile from '../src/core/httpsConfig.cjs';
import transport from '../src/core/transport.cjs';

function fingerprints(prepared) {
  const caFile = prepared.enabled && prepared.settings?.caFile;
  return { fingerprint256: prepared.certificate?.fingerprint256 || null,
    caFingerprint256: caFile ? new X509Certificate(fs.readFileSync(caFile)).fingerprint256 : null };
}

try {
  const { values } = parseArgs({ options: {
    hosts: { type: 'string' }, days: { type: 'string' }, env: { type: 'string' }, output: { type: 'string' },
    apply: { type: 'boolean' }, check: { type: 'boolean' }, help: { type: 'boolean' },
    ip: { type: 'string' }, renew: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('IP-only setup: --ip 192.168.10.20,2001:db8::20 --apply. To replace a current certificate use --renew --apply. Localhost SANs are included.');
    console.log('Usage: npm run https:cert -- [--hosts localhost,127.0.0.1,::1,app.example.com] [--days 90] [--env .env] [--output certs] [--apply]\n       npm run https:check -- [--env .env]\nCreates a new private CA and server certificate. Existing certificates are preserved.\n--apply updates only HTTPS settings in .env and keeps a protected backup. Restart the complete app/service.\nTrust only the generated ca.crt on clients. Never distribute server.key. See docs/HTTPS.md.');
  } else {
    const file = values.env ? path.resolve(values.env) : settingsFile.envPath();
    if (values.ip && values.hosts) throw Error('Choose either --ip or --hosts.');
    if (values.renew && (!values.ip || !values.apply || values.check)) throw Error('--renew requires --ip and --apply.');
    if (values.check) {
      const prepared = transport.prepareTls(settingsFile.readTlsSettings(file, transport.tlsFromEnv(process.env)), path.dirname(file));
      const ips = values.ip ? certificates.ipHosts(values.ip) : [];
      if (ips.length && (!prepared.enabled || !ips.every(h=>transport.certificateMatches(new X509Certificate(prepared.options.cert),h)))) throw Error('The configured certificate does not cover the requested IP and localhost SANs.');
      console.log(JSON.stringify({ enabled: prepared.enabled, protocol: prepared.protocol, serverName: prepared.hostname, certificate: prepared.certificate, ...fingerprints(prepared) }, null, 2));
    } else if (values.ip) {
      const hosts = certificates.ipHosts(values.ip), base = path.dirname(file);
      const before = fs.existsSync(file) ? fs.readFileSync(file) : null;
      const saved = settingsFile.readTlsSettings(file, transport.tlsFromEnv(process.env));
      let settings, reused = false;
      if (values.apply && !values.renew && (saved.enabled || saved.certFile || saved.keyFile)) {
        const tls = transport.prepareTls({ ...saved, enabled: true }, base);
        const leaf = new X509Certificate(tls.options.cert);
        if (!hosts.every(h=>transport.certificateMatches(leaf,h)))
          throw Error('The current certificate lacks one or more requested SANs. Use --renew --apply to issue a new certificate and retain the old files.');
        settings = { ...saved, enabled: true, serverName: hosts[0] };
        reused = true;
      } else {
        settings = (await certificates.generateCertificate({ hosts, serverName: hosts[0], days: values.days, baseDir: base, outputDir: values.output })).settings;
      }
      const tls = transport.prepareTls(settings, base);
      const update = values.apply ? settingsFile.saveTlsSettings(file, settings, {
        expectedPrevious: before, allowHosts: hosts.map(h=>isIP(h)===6?'['+h+']':h)
      }) : null;
      console.log(JSON.stringify({ reused, hosts, serverName: tls.hostname, caFile: tls.settings.caFile, certificate: tls.certificate, ...fingerprints(tls), update }, null, 2));
    } else {
      const result = await certificates.generateCertificate({ hosts: values.hosts, days: values.days, baseDir: path.dirname(file), outputDir: values.output });
      const update = values.apply ? settingsFile.saveTlsSettings(file, result.settings) : null;
      console.log(JSON.stringify({ ...result, update, next: 'Trust ca.crt on client devices. Restart the complete app/service after applying these settings. Never share server.key.' }, null, 2));
    }
  }
} catch (error) {
  console.error(`HTTPS: ${error.message}`);
  process.exitCode = 1;
}
