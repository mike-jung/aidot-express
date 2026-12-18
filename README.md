<div align="center">

# aidot-express

**Write a Spring Boot–style backend in JavaScript — and watch it appear while the server is still running.**

Annotations you already know (`@Controller`, `@Service`, `@Autowired`, `@Sql`),
a browser console that writes the boilerplate for you,
and hot-reload that means you almost never restart.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-24.24.0%20LTS-brightgreen)
![Version](https://img.shields.io/badge/version-1.50.0-orange)

</div>

---

## Release 1.50.0

[Public downloads and release notes](https://github.com/mike-jung/aidot-express/releases/tag/v1.50.0) · [Public upgrade guide](docs/UPGRADE.md) · [Server installation](docs/SERVER_INSTALL.md)

| Change | What to check |
|---|---|
| First sign-in | New source installations generate a local administrator password. Follow the [login steps](#first-sign-in) below. |
| Administrator security | Passkey support requires a fixed, trusted HTTPS origin and a compatible administrator profile. Enroll and test a recovery method before enforcing MFA. |
| Licenses | The verifier supports ML-DSA-65 and migration policies for existing Ed25519 licenses. Existing trust anchors and licenses remain in place during upgrade. |
| Enterprise Full | Active/Standby remains the default. Optional Active/Active can route requests to both applications while the database keeps a single writer. |

Use the **Releases** page in your own repository for the matching edition. Full operators should review the bundled HA and database guides before changing replication. The optional hybrid TLS link requires separate configuration and failover testing.

Before upgrading, back up the database, active `.env`, `workspace/` and certificates. Restore a compatible set together if you roll back.

## Why another Node framework?

Most Node backends start the same way: pick a router, pick a DB client, wire them
together, then re-invent the same folder layout every project. Teams coming from
Java ask the same question every time — *"where is my `@Service`?"*

**aidot-express** is that missing layer. It keeps Express underneath, adds the
Spring-style structure on top, and puts a console in front of it so you can create
an endpoint without opening an editor.

```js
@Controller('/api/snack')
export default class SnackController {
  @Autowired('SnackService') snackService;
  @Log log;

  @GetMapping('/')
  async list() { return { data: await this.snackService.listAll() }; }
}
```

That is a working REST endpoint. No route table, no manual DI container, no restart.

---

## What you get

| | |
|---|---|
| **Spring-style annotations** | `@Controller` `@Service` `@Autowired` `@Sql` `@Log` `@Roles` `@Auth` — in plain `.js` or `.ts`, no build step required |
| **SQL in SQL files** | Named queries in `.sql` files with `:param` binding. MariaDB / MySQL / Oracle native binding, not string concatenation |
| **Hot reload that holds** | Save a controller and the route is live. Add a file by hand and the console offers to load it — no restart |
| **A console, not just a framework** | Create controllers, services and SQL from the browser. Test endpoints. Watch load, logs and per-request traces |
| **Screen designer** | Compose CRUD screens visually and export a complete Vue 3 project you can build and run |
| **Request tracing** | Follow one request from route to service to SQL, with timings — then find who made it |
| **Runs offline** | Hospital networks, air-gapped sites. Vendored assets, no CDN at runtime |

---

## Quick start

The source builds were checked with Node.js **24.24.0** and npm **11.21.3**. See `engines.node` in `package.json` for supported Node.js ranges. The first dependency installation requires network access.

For the public edition, clone the repository and enter its directory.

~~~bash
git clone https://github.com/mike-jung/aidot-express.git
cd aidot-express
~~~

For Full, open the root of your authorized Full checkout. The `aidotEdition` field in `package.json` identifies which edition you have.

### First run with SQLite

Run these commands in a new project directory without an existing `.env`.

~~~bash
npm ci
npm --prefix admin-client ci
npm start -- --database sqlite
~~~

SQLite runs locally. Startup prepares a development `.env` and authentication secret, builds the console if needed and applies pending migrations. For later starts or an existing installation, run `npm start` without the database option. To use MariaDB, follow the [database setup instructions](docs/SERVER_INSTALL.md) before connecting your application to an existing database.

### First sign-in

| How you started the app | Where to connect | Default data location |
|---|---|---|
| Public source, local development | `http://127.0.0.1:7901/login` | `data/` in the checkout |
| Full source, new installation | `https://localhost:7901/login` | `data/` in the checkout |
| Windows server ZIP, manual start | Local HTTPS address shown at startup | `AidotExpress/data/` |
| Desktop app | Built-in sign-in window | Current user’s desktop profile |

Use the address and data directory printed at startup if you changed the defaults. When HTTPS is enabled, verify the CA certificate and follow the [HTTPS guide](docs/HTTPS.md) before signing in. Keep local HTTP examples on loopback.

1. On the server PC, open `initial-admin-credentials.json` in the active data directory. A configured `--data-dir` or `AIDOT_DATA_DIR` takes precedence. In HA, check the node that first created the account.
2. Use the `username` and `password` fields. If you supplied `ADMIN_INITIAL_PASSWORD` before first startup, consult the active `.env` or your secret manager. The `.env.example` file is a template.
3. Use a direct local connection for initial password rotation. Bypass reverse proxies and load balancers. Change the password immediately and use the new password next time. The initial file may disappear after rotation.
4. Existing accounts retain their passwords. If an enrollment ticket is requested, use the short-lived `enrollmentTicket` from the provisioning step. Keep the file, ticket and recovery codes private.

For a standalone server distribution, use `start.cmd` on Windows or `bash ./start.sh` on Linux. Offline packages include their runtime and installed dependencies. See [server installation](docs/SERVER_INSTALL.md) for persistent paths, database selection and service registration.

### Your first endpoint, in about a minute

1. Console → **SQL** → *New SQL file* → name it `snack`, table `snack`
   Five queries are generated for you.
2. Console → **Service** → *New service* → pick `snack.sql`
   The methods are wired to the queries.
3. Console → **Controller** → *New controller* → base path `/api/snack`
   Routes appear immediately — no restart.
4. Console → **API Test** → call `GET /api/snack/` and see the rows.

Prefer your own editor? Drop the files into `workspace/controller`,
`workspace/service` and `workspace/sql`. The console lists them with a
**Not loaded** badge and a one-click button to load each one.

---

## CORS for Vue and other browser clients

The examples below use local HTTP development addresses. For HTTPS, use your configured scheme, host and port in both the browser and the server configuration.

A Vue development page at `http://localhost:5173` and an API at
`http://localhost:7901` have different origins because their ports differ.
Both Public and Enterprise Full include CORS middleware, but a separate browser
frontend must be explicitly allowed. With the shipped defaults, an unlisted
`Origin` receives `403 Origin not allowed` before the controller runs, without
an `Access-Control-Allow-Origin` header. The browser reports this as a CORS error.

**Configure the backend.** Add or update this entry in the **aidot-express
server's active `.env`**, rather than the Vue project's `.env`:

```dotenv
CORS_ORIGIN=http://localhost:5173
```

For both local development addresses, use a comma-separated list. Keep any
other frontend origins that your deployment still needs:

```dotenv
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

Use the **frontend origin**: scheme, hostname and port. Do not put the API
server address or a path such as `/api/game` in this setting. `localhost` and
`127.0.0.1` are distinct origins, as are HTTP and HTTPS. For production, list
the exact trusted frontend origins, for example `https://app.example.com`.

With the shipped defaults, a request whose Origin is `http://localhost:5173`
has the following result:

| Backend `CORS_ORIGIN` | Origin policy result |
| --- | --- |
| Missing or empty | Rejected; same-origin browser use remains allowed |
| `*` | Rejected; the legacy wildcard is ignored with a startup warning |
| `http://localhost:7901` | Rejected; this lists the API origin |
| `http://127.0.0.1:5173` only | Rejected; this does not match `localhost` |
| `http://localhost:5173` | Allowed; normal routing and authentication still apply |

Exact-origin checks were introduced in 1.43.0. Since 1.44.1, legacy `*`
settings let the server start but do not grant access to arbitrary origins.

**Check which configuration is active, then restart.** A `.env` file is not
required if `CORS_ORIGIN` is supplied through the process environment. However,
this project's `.env` loader overrides an existing environment variable when
the same key appears in a loaded file. Check the startup log's
`[config] .env loaded` paths; an explicit `AIDOT_ENV_FILE` or Electron user-data
file can take precedence over the project-root `.env`.
Restart the complete server, supervisor, Electron app or service after changing
the setting. Controller/service hot reload does not reload the CORS allowlist.

**Vue / Vite proxy behavior.** To use a Vite `/api` proxy, call relative URLs
such as `axios.get('/api/game')`. A call to
`http://localhost:7901/api/game` goes directly to the backend and bypasses that
proxy. Also, `changeOrigin: true` changes the upstream Host header; it does not
by itself rewrite the HTTP Origin header. The supplied sample/generated proxy
configuration can therefore pass a GET without Origin while a POST carrying
`Origin: http://localhost:5173` is rejected by the backend. Register the actual
frontend origin as above even when using that proxy. In this case the frontend
receives a same-origin HTTP 403, rather than a browser CORS block.
Vite's development proxy is not part of the built frontend; production needs
its own reverse proxy or an explicitly allowed frontend origin.

**Verify the response headers.** Send an Origin-bearing request and a preflight
request (on Windows PowerShell, use `curl.exe` instead of `curl`):

```bash
curl -i "http://localhost:7901/api/game" -H "Origin: http://localhost:5173"
curl -i -X OPTIONS "http://localhost:7901/api/game" -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type,authorization"
```

An allowed preflight normally returns `204` with these headers:

```http
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Credentials: true
```

A successful preflight confirms the origin policy; the actual request still
needs an existing route and any required credentials. Requests made by
Postman/curl without Origin do not verify browser CORS behavior. For
cookie-based cross-origin authentication, also enable `withCredentials: true`
in Axios or `credentials: 'include'` in fetch and configure the cookie settings
for the deployment. See [Security operations](docs/SECURITY_OPERATIONS.md).

---

## Controller and service loading failures

From 1.45.11, failed controller/service loads leave unrelated APIs running. A failed
controller reload keeps its previous router; failed service imports discard staged
DI registrations. Replacements of already-used services validate their constructors
before switching. Console edits also restore the previous source and metadata when
loading fails. New services remain lazy: a constructor failure on first use becomes
an error for that request.

Loading errors, including non-Error throws and rejected Promises started during
loading, are logged with `[CodeLoad]` and the source file. Development readiness
responses include them in `details.skippedFiles`. No new `.env` setting is required.
Optional `CODE_LOAD_TIMEOUT_MS` sets the async load limit per file (default: 30000ms).

This is an in-process error boundary. It cannot stop synchronous infinite loops,
`process.exit()`, native crashes or uncaught timer callbacks, and it cannot undo
database/network side effects. Await initialization and handle background errors.
See the [detailed analysis and limits](docs/CODE_LOADING.md) (Korean).

```bash
npm run test:loading
```

## How it is laid out

```
workspace/            ← your application code and SQL
  controller/         @Controller classes
  service/            @Service classes
  sql/                named queries
src/                  the framework
admin-client/         the console (Vue 3)
docs/                 operation, upgrade and licensing guides
```

The source includes a sample workspace. Keep your existing `workspace/` and active `.env` when upgrading. Review the sample data separately before applying changes.

---

## Building desktop apps

```bash
npm run dist:win      # Windows installer (NSIS, x64)
npm run dist:linux    # Linux AppImage (x64)
npm run dist:all      # both
```

Desktop sign-in uses the local application profile. If the setup screen offers **Generate random password**, save the result in a password manager before closing the window. Existing profiles retain their own credentials.

The Windows desktop package uses Electron and NSIS. Building an AppImage requires a Linux build environment. Check the build output for the actual file type and architecture before distributing it. Review the [Windows operations guide](docs/WINDOWS_OPERATIONS.md) for service and desktop configurations.

---

## Security and operation

Read [Security operations](docs/SECURITY_OPERATIONS.md) for trusted origins, proxy
settings, initial passwords, session revocation, HTTP limits and operational boundaries.
Read [Architecture](docs/ARCHITECTURE.md) for the runtime and edition model.

## Verification

Run these checks before a release:

```bash
npm test          # unit and regression tests
npm run check     # syntax, unresolved references, SQL name collisions
npm run check:security # security boundary and concurrency regressions
npm run check:sfc # compile Vue components
```

Use a separate test server for manual browser checks. A successful syntax check
does not replace browser, database or installer testing. See
[Build and run](docs/BUILD_AND_RELEASE.md) for edition-specific commands.

---

## Enterprise edition

| Capability | Deployment notes |
|---|---|
| Middleware | Persistent connections, pools, telegram templates and per-channel abbreviations. |
| High availability | A witness arbitrates automatic failover. Without one, use manual takeover. Keep one database writer in either application mode. |
| Client routing | Use one virtual address with an external load balancer, or configure both front-end addresses in a failover-aware client. Protect non-idempotent requests against duplicate processing. |
| Database protection | Verify the actual key exchange on the replication channel. The additional hybrid TLS layer does not change database-at-rest encryption. |
| Backup and recovery | Test application exports separately from database backups. Verify restoration before changing roles. |

Full administrators can find the first-login, MFA, licensing and replication procedures in `docs/FIRST-LOGIN-KO.md`, `docs/ADMIN-PASSKEY-20261218.md`, `docs/LICENSE-MLDSA-20261218.md` and `docs/MARIADB-PQC-20261218.md`. The integrated Korean workbook covers initial sign-in on pages 41–42 and two-PC exercises on pages 439–452.

**Contact** · mike.jung.global@gmail.com

---

## License

See [LICENSE](LICENSE), [NOTICE](NOTICE) and the [licensing guide](docs/LICENSING.md) for the Apache 2.0 terms, notices and trademark information.

© 2026 Aidot Link Co., Ltd.

## HTTPS

Configure HTTPS from **Settings > HTTPS / Certificates** or generate a private certificate with `npm run https:cert -- --hosts localhost,127.0.0.1,::1 --apply`. Restart the complete app/service and trust the CA in browser clients. See [HTTPS setup and operations](docs/HTTPS.md).

## Independent server distribution

Build a standalone Node.js service with `npm run dist:server:win` or `npm run dist:server:linux`. See [server installation](docs/SERVER_INSTALL.md) for HTTPS, WinSW, standalone NSIS, systemd and upgrade procedures. Desktop commands remain available.

