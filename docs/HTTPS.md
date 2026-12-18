# HTTPS and certificates

HTTPS is available in both Public and Full editions, including Electron installations.
The main application and Control server use the same TLS settings on their configured ports.
TLS 1.2 is the minimum. Authentication cookies are automatically marked Secure when direct HTTPS is enabled.

## Key exchange and migration

Set `HTTPS_KEY_EXCHANGE=auto` (default) to use the groups offered by the TLS library.
TLS 1.2 requires ECDHE with AES-GCM or ChaCha20-Poly1305. TLS 1.3 peers can
negotiate the [X25519MLKEM768 hybrid group](https://datatracker.ietf.org/doc/html/rfc10024).
The actual group depends on both endpoints. The server handshake timeout is 10 seconds.

For a controlled deployment, test `HTTPS_KEY_EXCHANGE=hybrid-required` with
`HTTPS_ENABLED=true` in the active service configuration. Restart the whole
service. The main and Control listeners will accept only TLS 1.3 with that group.
Unsupported providers fail during configuration. Non-loopback witnesses require
HTTPS and read their own key exchange setting. Validate the browser, Node clients,
health checks, peer controls and each TLS terminator before rolling this out.
Keep management access available. To restore compatibility set the mode to
`auto` and restart with HTTPS still enabled. Never turn off CA or hostname checks.

This changes key agreement only. Certificates and release signatures have their
own migration lifecycle. Database sessions, replication, KMS and connections
terminated by a proxy must be tested separately. See
[OpenSSL group configuration](https://docs.openssl.org/3.5/man3/SSL_CTX_set1_curves/).

## Quick start

### 서버에서 접속 주소와 인증서 자동 설정

Ubuntu 서버 설치본은 `bash start.sh --data-dir /srv/aidot --bind 0.0.0.0`, Windows 설치본은 `start.cmd --data-dir D:\AidotData --bind 0.0.0.0`로 시작한다. 현장 IP를 따로 입력할 필요가 없다. 일반 서버는 실제 네트워크 인터페이스와 컴퓨터 이름에서 SAN을 정하고, 추가로 localhost·127.0.0.1·::1을 포함한다. `--bind`를 생략하면 로컬 접속용 주소를 유지한다. IPv6 수신이 필요한 서버는 운영 정책에 따라 `--bind ::`로 설정한다.

콘솔이나 클라이언트가 있는 PC로 **데이터 폴더의 `client` 폴더만** 전달한다. `client.env`에는 접속 URL과 `ca.crt` 상대 경로가 들어 있다. 두 파일을 같은 폴더에 두고 클라이언트가 해당 환경 파일을 사용하도록 설정한다. 브라우저는 조직의 인증서 배포 절차에 따라 공개 CA를 신뢰한다. 공유할 파일에 `.env`, `*.key`, 서버 데이터 폴더 전체를 포함하지 않는다.

자동 설치한 일반 서버는 재시작 시 같은 인증서를 재사용한다. 서버의 주소가 바뀌거나 서버 인증서 만료가 14일 이내이면 새 서버 인증서를 발급한다. 이때 기존 사이트 CA와 개인 키는 보호된 서버 폴더에 유지되어 클라이언트의 CA 신뢰가 지속된다. 대표 접속 IP가 변경되면 갱신된 `client.env`를 클라이언트에 반영한다. 관리자가 지정한 인증서와 자동관리 기록이 없는 기존 설치의 인증서는 자동 교체 대상에서 제외된다.

특정 주소가 필요한 경우 신규 설치 명령에 `--ip 192.168.10.20,2001:db8::20`을 추가할 수 있다. 기존 설정에서 주소를 명시하여 교체하려면 프로젝트 또는 설치본의 앱 폴더에서 아래 명령을 사용한다. 첫 명령은 해당 SAN이 이미 있으면 재사용한다. 직접 교체가 필요한 경우에만 `--renew`를 추가한다. 수동 재발급은 새 CA를 생성하므로 새 `ca.crt`를 클라이언트에 전달한다. 완료 후 서버를 재시작한다.

```sh
node scripts/https-cert.mjs --env /srv/aidot/.env --ip 192.168.10.20 --apply
node scripts/https-cert.mjs --env /srv/aidot/.env --ip 192.168.10.20 --check
```

명령 결과의 `fingerprint256`는 서버 인증서, `caFingerprint256`는 CA의 SHA-256 지문이다. IP 주소가 SAN의 iPAddress와 일치해야 도메인 없이 일반 TLS 검증이 성공한다. [RFC 9525](https://www.rfc-editor.org/rfc/rfc9525.html)

After installing the release dependencies with `npm ci`, run this from the project directory:

```powershell
npm run https:cert -- --hosts localhost,127.0.0.1,::1 --apply
npm run https:check
```

For other computers to connect, include the real DNS name and/or LAN IP in `--hosts`, for example:

```powershell
npm run https:cert -- --hosts localhost,127.0.0.1,::1,app.example.com,192.168.10.20 --days 90 --apply
```

Use the actual deployment names, not the example addresses above. A bind address such as `0.0.0.0` is not a client address and is rejected.
Restart the **complete application/service**, then open `https://localhost:7901` (or your configured port and hostname).
The Dashboard worker restart does not apply TLS configuration changes.

`--apply` validates and updates only HTTPS keys in the selected `.env`; it preserves other settings and creates a protected backup.
Without `--apply`, the command generates certificates and prints their paths for review.
`--env <file>` selects another configuration file. `--output <directory>` selects a certificate parent directory; each generation still creates a unique child directory.
`https:check` validates configuration, PEM files, key matching, certificate validity and SAN identity; it does not prove that a remote service is reachable.

No OpenSSL installation is required. Node WebCrypto and `@peculiar/x509` generate a 3072-bit RSA private CA and a separate serverAuth certificate with DNS/IP SANs.
Standalone certificate commands create a one-use CA without saving its signing key. The managed service installer keeps its private CA signing key in its protected server data directory so it can renew IP certificates with the same CA.
The default leaf lifetime is 90 days (allowed range: 1–365 days). Set a renewal reminder before expiry.

## Settings screen

Sign in as a console administrator, open **Settings > HTTPS / Certificates**, and:

1. Expand **Generate a private certificate**, enter the connection names/IPs and generate.
2. Review the generated key/certificate/CA paths; select **Validate and save**.
3. Download the CA certificate for browser clients and register trust as described below.
4. Restart the entire app or service. Electron provides **Restart application** for its embedded server.
5. Open the HTTPS address. API test and scenario requests follow the console origin; the Dashboard uses the configured Control port and protocol.

To use an existing certificate, enter the PEM private key, leaf/full-chain file and optional CA file directly.
A key passphrase is optional and is never returned by the settings API. Select its replacement checkbox to change it; an empty replacement clears it.
Settings are admin-only. Certificate generation does not overwrite active certificate files or automatically change the running listener.

## Environment settings

| Variable | Meaning |
| --- | --- |
| `HTTPS_ENABLED` | `true` enables direct HTTPS on both listeners; `false` keeps local development/setup HTTP. |
| `HTTPS_KEY_FILE` | PEM private key file. Required when enabled. |
| `HTTPS_CERT_FILE` | PEM server certificate, followed by intermediate certificates when applicable. Required when enabled. |
| `HTTPS_CA_FILE` | Optional PEM CA bundle trusted by internal health checks. Set this for a private CA. |
| `HTTPS_KEY_PASSPHRASE` | Optional passphrase for an encrypted PEM key. |
| `HTTPS_SERVER_NAME` | SAN hostname/IP used for verified internal loopback checks. Automatically selected when empty. |

Relative paths resolve from the directory containing the active `.env`. Quote Windows paths with single quotes, or use forward slashes:

```dotenv
HTTPS_ENABLED=true
HTTPS_KEY_FILE='certs/https-.../server.key'
HTTPS_CERT_FILE='certs/https-.../server.crt'
HTTPS_CA_FILE='certs/https-.../ca.crt'
HTTPS_KEY_PASSPHRASE=
HTTPS_SERVER_NAME=localhost
```

The settings screen shows the active `.env` path. Electron normally uses `%APPDATA%\Aidot Express\.env`; the screen also works in packaged installations without a separate Node/OpenSSL installation.
For an embedded Electron server, include `localhost` or `127.0.0.1` in the certificate SAN. An external service attachment can use `AIDOT_SERVER_URL` and `AIDOT_SERVER_CA_FILE`, with no server private key. The legacy local `AIDOT_SERVER_PORT` path remains available.

## Trust a private CA

Encryption and browser trust are separate. Browsers need to trust the issuing CA and the URL hostname must appear in the certificate SAN.
Distribute **only `ca.crt`**, after checking that it came from the intended administrator. Never distribute `server.key` or commit certificate directories.
Do not disable certificate verification to make tests pass.

On Windows, a user can import the CA into their own trusted root store:

```powershell
certutil -user -addstore Root "C:\path\to\ca.crt"
```

This explicitly trusts that CA for the Windows user. Review the issuer/fingerprint first; restart the browser afterwards.
Other client operating systems/browsers have their own certificate import procedures. For clients that maintain an independent certificate store, import the same CA there.
For command-line checks, trust the specific CA per request:

```powershell
curl.exe --cacert "C:\path\to\ca.crt" https://localhost:7901/health/live
```

Electron grants a private-certificate exception only when the leaf fingerprint, expected hostname and validity period match the configured certificate.
Other certificates use Chromium's normal verification. This exception does not install a global root or change external browsers.

## Production, services and renewal

Remote requests in `NODE_ENV=production` require HTTPS. Local loopback setup remains available.
An explicitly trusted TLS-terminating reverse proxy can provide HTTPS instead; configure exact `TRUST_PROXY` sources and `AUTH_COOKIE_SECURE=true` for that arrangement.
Avoid a broad trust-proxy setting that lets arbitrary clients claim an HTTPS connection.

For public Internet deployment, obtain a publicly trusted certificate (for example through your existing ACME certificate manager) and supply its full chain and key.
The built-in generator does not obtain or renew public certificates. Replace certificates using new file paths and restart the complete app/service.
A worker restart retains the supervisor's original TLS configuration; changing active certificate bytes in place is rejected until the whole supervisor restarts.

For the supplied Windows service, an administrator can apply saved changes with:

```powershell
Restart-Service aidot-express
```

Generate certificates under the account that runs the server, or deliberately grant that service account read access.
Generated directories are owner-only on POSIX and grant access only to the current account and LocalSystem on Windows before key bytes are written.
Keep CA/key files outside shared upload or web-served directories. Certificate paths and private files are excluded from Public exports and Electron build inputs.

Control access also depends on `CONTROL_HOST`, firewall rules and routing. Remote consoles need a reachable, secured Control endpoint; enabling TLS alone does not configure firewall rules.

## Upgrades and missing certificate files

The Full ZIP contains application files. Your `.env`, database, private keys and generated `certs/` directory are installation data and must be retained separately. Copying only `.env` into a fresh release directory does not copy the certificates it references. The Patch ZIP preserves existing certificates; it cannot recover files that are already missing.

When `HTTPS_ENABLED=true`, `npm start` now checks the same configuration as the supervisor **before** the console build. A missing file lists its environment variable and absolute path. `HTTPS_KEY_FILE`, `HTTPS_CERT_FILE` and `HTTPS_CA_FILE` are checked together. The server keeps HTTPS enabled and exits with code 1 until the configuration is repaired.

1. Restore the original `certs` directory from your installation/backup, or correct the three file paths in the active `.env`.
2. Run `npm run https:check` (add `-- --env "path/to/.env"` for another configuration).
3. Run `npm start` again.

If the original certificates cannot be recovered and this is a local development installation, explicitly generate replacements:

```powershell
npm run https:cert -- --hosts localhost,127.0.0.1,::1 --apply
npm run https:check
npm start
```

This creates new files and backs up `.env` while preserving DB/auth settings. It also creates a **new CA**, so clients must trust the new CA. Include any additional real connection names in `--hosts`; use your existing certificate management process for production.

For a movable installation, use paths relative to the directory containing the active `.env` and move `.env` and `certs` together. An absolute path continues to reference its original directory after a move. The server does not guess another certificate location or generate replacement keys automatically.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Browser reports an unknown issuer | Import the intended CA on that client, or configure a publicly trusted full chain. |
| Hostname mismatch | Add the exact connection hostname/IP when generating, or use a matching URL. |
| Server refuses to start | Run `npm run https:check`; check paths, passphrase, expiry and matching key/certificate. No HTTP fallback is used. |
| Dashboard cannot reach Control | Confirm its HTTPS URL, configured Control port, bind address and firewall. An old same-host HTTP override follows a confirmed HTTPS listener; other mixed-content overrides are rejected. |
| API test attempts an old HTTP URL | Use a relative `/api/...` path. The test console intentionally rejects downgrade and cross-origin credential forwarding. |
| Saved HTTPS settings appear pending | Restart the whole app/service, not only the worker. |
| Vite login fails with Secure cookies | Start Vite with the same active `.env`. It serves HTTPS and verifies the backend through the configured CA. |
| Certificate regenerated | Trust the newly generated CA and restart the complete service. Existing files are preserved for rollback. |

## Implementation references

- [Node HTTPS API](https://nodejs.org/api/https.html): HTTPS servers and client request options.
- [Node TLS API](https://nodejs.org/api/tls.html): CA trust and hostname verification.
- [Node 22 X509Certificate API](https://nodejs.org/docs/latest-v22.x/api/crypto.html#class-x509certificate): SAN, private-key matching, fingerprints and validity.
- [Electron certificate verification API](https://www.electronjs.org/docs/latest/api/session#sessetcertificateverifyprocproc): scoped certificate verification with normal Chromium handling for other certificates.
- [Peculiar X509 library](https://github.com/PeculiarVentures/x509): certificate generation with WebCrypto; version 2.1.0 is pinned in this release.

## 기존 CORS 설정으로 시작이 중단될 때

1.44.0에서 `CORS_ORIGIN requires exact origins`가 표시되면 `.env`를 `CORS_ORIGIN=`으로 변경하거나 1.44.1로 업데이트하세요.
빈 값은 같은 HTTPS 주소에서 사용하는 콘솔과 API test를 허용합니다. 별도 프런트엔드는 정확한 HTTP(S) origin을 명시해야 합니다.
1.44.1은 기존 `*`를 경고와 함께 무시하며 임의 사이트에 대한 허용으로 해석하지 않습니다. 인증서 검사가 성공했다면 인증서를 다시 생성할 필요가 없습니다.

## Optional Electron client for an independent service

The server can run entirely without Electron; its HTTPS web console works in a browser. If you retain an Electron management client, version 1.44.1 separates client trust from server key material:

```powershell
$env:AIDOT_SERVER_URL = 'https://localhost:7901'
$env:AIDOT_SERVER_CA_FILE = 'C:/AidotClient/ca.crt'
& 'C:/path/Aidot Express.exe'
```

Copy only the public `ca.crt` into the client's readable directory after verifying its issuer/fingerprint. Do not grant the client access to the service's private certificate directory, `server.key`, database password or authentication secret. Use an absolute CA path for shell variables.

Alternatively, create a client-only dotenv file containing `AIDOT_SERVER_URL` and `AIDOT_SERVER_CA_FILE`, and launch with `AIDOT_CLIENT_ENV_FILE` pointing to it. CA paths in this file are relative to the file's directory. A specified but missing or invalid client configuration fails instead of starting a local server. Direct URL configuration does not read the server/profile dotenv file. Client mode skips server data migration, initial DB setup and server secret generation.

The URL must be an exact HTTPS origin without credentials or a path. The client verifies the CA chain, validity and hostname before opening the console. Only the leaf certificate obtained from that verified connection can receive the existing hostname-scoped Chromium trust exception. Other certificates retain normal browser verification; failures do not downgrade to HTTP or trust a certificate obtained from an unverified connection. Redirecting health endpoints are rejected.

For a publicly trusted certificate, omit the custom CA file and use the client's normal Node trust store. A private CA must be supplied explicitly or already available to that trust configuration. Reopen the client after a service certificate renewal to revalidate its certificate; a changed private CA requires distributing the new public CA. Electron does not stop or restart an externally owned service.

Legacy `AIDOT_SERVER_PORT` remains a local service connection. With `HTTPS_ENABLED=true`, it uses only `HTTPS_SERVER_NAME` and `HTTPS_CA_FILE` (or `AIDOT_SERVER_CA_FILE`) for verification; `HTTPS_KEY_FILE` and `HTTPS_CERT_FILE` are not opened. Without HTTPS enabled, the legacy port-only mode remains local HTTP for compatibility. Prefer the explicit HTTPS URL for service deployment.

A remote URL also requires the configured DNS/IP SAN, network access, authentication and an appropriate Control API routing policy. Changing the client URL does not expose the service's loopback Control listener automatically.
