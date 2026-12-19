<div align="center">

# aidot-express

**Write a Spring Boot–style backend in JavaScript — and watch it appear while the server is still running.**

Annotations you already know (`@Controller`, `@Service`, `@Autowired`, `@Sql`),
a browser console that writes the boilerplate for you,
and hot-reload that means you almost never restart.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-24.24.0%20LTS-brightgreen)
![Version](https://img.shields.io/badge/version-1.51.3-orange)

</div>

---

## What's new in 1.51.1

The Public source archive now follows the server edition rules for TCP gateway, software L4 and monitoring modules. Public and Enterprise each have a separate training guide.

## What's new in 1.51.0

- On first launch, the database wizard offers to reuse an existing schema and reviews pending upgrades. When default ports are occupied, interactive setup can suggest free ports.
- The console now hides the backup shortcut when it cannot confirm Enterprise access. Generated Vue and React projects include localized file transfer instructions.
- Enterprise Full adds supervised TCP gateways (`aidot-gateway`), a shared software L4 service (`aidot-l4`) using either two Node.js workers or Linux HAProxy and a separate monitoring console (`aidot-monitor`). It compares service reports with client-side probes and identifies failing dependencies and security events.

## Features introduced in 1.50.0

[Public downloads for 1.50.0](https://github.com/mike-jung/aidot-express/releases/tag/v1.50.0) · [Quick start](#quick-start) · [AI Studio](#ai-studio) · [Enterprise HA](#enterprise-high-availability) · [Upgrade guide](docs/UPGRADE.md)

**Public includes AI Studio for general chat.** Point it at an Ollama instance with an installed model. Enterprise Full adds middleware (미들웨어) integration tools, application failover and database recovery options.

| Task | Public | Enterprise Full |
|---|---|---|
| Develop and test APIs | Controllers, services, named SQL, request tracing and reusable API collections | All Public capabilities |
| Generate a client | Vue 3 or React projects from screens and supported test scenarios | Also supports BXP transport for compatible clients |
| Ask AI for help | AI Studio with configurable Ollama server and model | Also includes guided middleware exercises and AI-assisted message design |
| Configure administrator access | Initial password rotation and optional passkeys with the required identity profile | Also plan a stable HTTPS origin across HA nodes |
| Keep serving during a node failure | Single-server deployment | Active/Standby or Active/Active applications, optional L4 and controlled database failback |

Use the release for your edition. Back up the database, active `.env`, `workspace/` and certificates before upgrading. Restore a compatible set together if you roll back.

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

With a registered `SnackService` exposing `listAll()`, this controller serves `GET /api/snack/`. The framework registers the route and injects the service.

---

## What you get

| | |
|---|---|
| **Spring-style annotations** | `@Controller` `@Service` `@Autowired` `@Sql` `@Log` `@Roles` `@Auth` — in plain `.js` or `.ts`, no build step required |
| **Named SQL** | Write SQL in `.sql` files with `:param` binding. Start locally with SQLite or configure the database adapter for your deployment. |
| **Hot reload that holds** | Save a controller and the route is live. Add a file by hand and the console offers to load it — no restart |
| **A console, not just a framework** | Create controllers, services and SQL from the browser. Test endpoints. Watch load, logs and per-request traces |
| **Screen designer** | Connect list, detail and form screens. Export a Vue 3 or React project with its own build instructions. |
| **Request tracing** | Follow one request from route to service to SQL, with timings — then find who made it |
| **Runs offline** | Offline server kits include a runtime and production packages. AI models and external services are provisioned separately. |

---

## Public features in 1.50.0

### API collections and scenario clients

Use **API Test** to keep related requests together. A collection saves the steps and checks you want to repeat. For example, when testing a catalog:

1. Save a create request, expect the status your endpoint returns and capture the new record ID from its response.
2. Use the captured ID in a detail request. Set a response check for the expected name or price.
3. Send an update for one field and read the record again. Verify that the other fields kept their values.
4. Open **Client code** on a supported scenario. Choose Vue 3 or React, review the preview and download the project ZIP. Supply the server address, inputs and credentials in your own environment. The download leaves out runtime values and credentials.

The request editor separates route parameters from other inputs. It reports missing required fields when the API exposes that information. Partial updates apply to supported generated CRUD statements. Omitted fields keep their values. A missing record key or an empty change set needs correction before the operation runs.

### Screen designer

Select **Resource screens** for a controller with a collection GET route. Choose a stable row identifier, then connect a list selection to its detail or edit screen. Use the form, theme and responsive layout controls to adjust what the user sees. Export the result as a Vue 3 or React project. The screen export creates a user interface. The scenario export above reproduces a sequence of API calls.

### AI Studio

AI Studio (**AI 작업실**) is available in **both editions**. The feature is enabled by default when `FEATURE_AI_ASSISTANT` is unset. A working chat also needs an Ollama server and a model installed on that server.

1. An administrator opens **Settings → Features → AI Studio** (설정 → 기능 관리 → AI 작업실).
2. Set the Ollama base URL and model. The defaults are `http://127.0.0.1:11434` and `gemma4:e2b`. The loopback address refers to the computer running Aidot Express. Select an installed model and use a trusted HTTPS endpoint for a remote service.
3. Check the connection, confirm model availability and save. Open **Channel → AI Studio** with an eligible console account. An ordinary API account cannot open the workspace. Operations-only accounts are restricted to security screens.
4. Try “Suggest an HTTP method and path for listing books.” A possible answer is `GET /books`. General chat returns text. It does not create a controller or change database records.

If the menu is missing, check your role and the feature switch. Set `FEATURE_AI_ASSISTANT=false` to disable the menu and chat API. If the menu opens but chat fails, check the server address, TLS trust and model availability. Prompts go to the configured model server. Use synthetic examples and keep credentials and patient data out of prompts.

**Enterprise Full · 미들웨어** — Use the simulator to practice exchanging messages with another system. The assistant can help you prepare message fields and examples. Access requires an Enterprise license, an authorized administrator and a development environment or approved sandbox. Enable the simulated middleware endpoint and test APIs separately.

### Database and administrator setup

On a new installation choose SQLite for a local exercise, an existing MariaDB server or the Docker workflow where supported. See [server installation](docs/SERVER_INSTALL.md) for the prerequisites. Keep existing database settings when upgrading.

For passkeys, first configure the mandatory identity profile, MFA enrollment and a trusted HTTPS origin. Register a passkey using a compatible device and test recovery before enforcing access for operators. A passkey is bound to the relying party. Changing the client-facing hostname during failover can prevent sign-in.

The license verifier supports ML-DSA-65 and policies for migrating existing Ed25519 licenses. Updating the program does not issue a new license, replace your trust keys or enroll an authenticator.

## Quick start

The source builds were checked with Node.js **24.24.0** and npm **11.21.3**. See `engines.node` in `package.json` for supported Node.js ranges. The first dependency installation requires network access.

For the public edition, clone the repository and enter its directory.

```bash
git clone https://github.com/mike-jung/aidot-express.git
cd aidot-express
```

For Full, open the root of your authorized Full checkout. The `aidotEdition` field in `package.json` identifies which edition you have.

### First run with SQLite

Run these commands in a new project directory without an existing `.env`.

```bash
npm ci
npm --prefix admin-client ci
npm start -- --database sqlite
```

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

Enterprise Full adds remote support, column encryption, application backup and restore, and high availability. Test database backups separately from exported application files.

### Middleware (미들웨어)

A middleware server connects the application to another business system. Define a request and response template, map the fields and test the exchange against the simulator. A connection pool lets the application reuse established connections. For example, a department lookup can send a department code and display the returned name. Validate the mapping with synthetic records before connecting to a live system.

### Enterprise high availability

The Full deployment kit includes **aidot-gateway**, a monitored TCP gateway for each application host. A separate software L4 can also serve a shared address using two workers or HAProxy. Clients should reconnect after a failure and check whether a write was committed before submitting it again. A single shared host still needs protection against host failure.

**Aidot Monitor** runs on an operator's PC. Its console and wallboard compare node reports with independent HTTPS checks from the client network. They show application and gateway health, database connectivity and replication status, middleware checks and security signals. Email and SMS delivery are opt-in.

A two-node site runs an application and a MariaDB instance on **each** computer. A witness coordinates automatic takeover and prevents conflicting ownership. Use a manual takeover procedure when there is no witness. Keep backups independent from both nodes.

| Application mode | Which application accepts new work? | Which database accepts writes? |
|---|---|---|
| `active-standby` (default) | One ready application. The second waits to take over. | One writer. The second database follows its changes. |
| `active-active` | Both ready applications can serve requests. One leader handles singleton work such as queue consumption. | Both applications use the same writer. Replication continues to the other database. |

**Choose a client connection path**

```mermaid
flowchart LR
    C[Client] -->|With L4| L[Shared service address]
    C -->|Without L4| F1[Front end on A]
    C -->|Without L4| F2[Front end on B]
    L --> A[App A]
    L --> B[App B]
    F1 --> A
    F1 --> B
    F2 --> A
    F2 --> B
    A --> W[(Current writer)]
    B --> W
    W -->|Replication| R[(Read-only replica)]
```

The arrows show possible paths. Readiness and the selected application mode determine which paths accept new connections.

- **With L4**, clients keep a single service address. Send new connections only to applications that return HTTP 200 from `GET /health/ready`. An open TCP port alone cannot confirm the active role.
- **Without L4**, run one front-end process per computer. Each front end checks both apps. Configure a failover-aware client with both front-end addresses and a shared TLS service name. Bound the connection attempts and the total wait. If the first entry point fails, open a new connection to the other. The Full workbook includes a Node.js client and a browser example with a local bridge.
- **During a switch**, existing TCP or WebSocket sessions must reconnect. If a write times out, look up its business identifier before retrying. Blindly repeating a POST can create duplicates.

**Example: A fails, B accepts changes, then A returns**

An application failure alone can leave the current database writer in place. If the writer also fails, confirm exclusive ownership before promoting B. Bring A's database back read-only. In a managed return mode, A follows B and replays the transactions it missed using MariaDB transaction IDs (GTIDs). An operator normally does not have to copy individual rows.

| `returnMode` | When does A resume the writer role? |
|---|---|
| `manual` (default) | An operator verifies replication, sets the direction and approves the planned switch. |
| `automatic` | After A is ready and caught up, B stops accepting writes. A applies the last transactions, becomes the writer and B follows A. |
| `on-stop` | B stays active while A catches up. Once readiness and replication are confirmed, gracefully stop the B application. Keep its database monitor running to coordinate the final handoff. |

If both nodes have independent writes, the last GTIDs conflict or a replication thread has stopped, pause and investigate. Do not force a writable role or discard one side's changes. Recovery depends on available replication logs and a consistent history. A successful health check alone cannot guarantee zero data loss.

The optional hybrid TLS link protects a separate replication transport. Verify its negotiated key exchange in each direction before relying on it. Ordinary database TLS and the web console's HTTPS settings do not establish that the replication link uses a hybrid group.

**Full documentation** · Open `docs/실습-2PC-20261218/README.md` for the two-node lab, `ha-return-guide.md` in the same directory for return checks, and `docs/ADMIN-PASSKEY-20261218.md` for MFA. The integrated Korean workbook covers first login on pages 41–42 and the two-PC lab on pages 439–452.

**Contact** · mike.jung.global@gmail.com

---

## License

See [LICENSE](LICENSE), [NOTICE](NOTICE) and the [licensing guide](docs/LICENSING.md) for the Apache 2.0 terms, notices and trademark information.

© 2026 Aidot Link Co., Ltd.

## HTTPS

Configure HTTPS from **Settings > HTTPS / Certificates** or generate a private certificate with `npm run https:cert -- --hosts localhost,127.0.0.1,::1 --apply`. Restart the complete app/service and trust the CA in browser clients. See [HTTPS setup and operations](docs/HTTPS.md).

## Independent server distribution

Build a standalone Node.js service with `npm run dist:server:win` or `npm run dist:server:linux`. See [server installation](docs/SERVER_INSTALL.md) for HTTPS, WinSW, standalone NSIS, systemd and upgrade procedures. Desktop commands remain available.

