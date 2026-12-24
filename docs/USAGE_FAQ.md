# Aidot Express setup and feature questions

## How do I install aidot-express with npm?

Install Git and a supported Node.js release with npm. We tested Node.js 24.24.0 with npm 11.21.3. Check `engines.node` in [package.json](https://github.com/mike-jung/aidot-express/blob/main/package.json) for supported releases (`^22.24.0 || ^24.24.0 || ^26.15.1`).

Start in the parent directory and choose a folder name that does not exist yet. If npm asks to install [`create-aidot-express`](https://www.npmjs.com/package/create-aidot-express), review the package name and confirm to continue.

```sh
npm create aidot-express@latest my-project
cd my-project
npm ci
npm --prefix admin-client ci
npm start -- --database sqlite
```

Open [the local console](http://127.0.0.1:7901/login) when the server is ready. On later starts, run `npm start` from `my-project` to reuse the existing configuration.

Read the [npm installation guide](INSTALL_WITH_NPM.md) to check the result or troubleshoot an existing directory. The desktop app and Windows server ZIP are separate downloads.

## Which download includes AI Studio?

The [Public 1.57.11 source and Windows server](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.11) include AI Studio and [file access controls](../README.md#test-file-access).

[Aidot Express Public v1.57.2](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.2) includes AI Studio in the Windows x64 installer and the Linux x64 AppImage. See [AI Studio setup](AI_QUICKSTART.md#choose-how-to-start) for filenames and checksums. Install Ollama and a compatible model separately.

For the SQL preview, clone the [Public source](../README.md#quick-start) and run the command from the repository root. A Windows server ZIP starts with `start.cmd` and is distributed separately from the desktop downloads.

## What can I do with Public and Enterprise?

| Task | Public | Enterprise Full |
|---|---|---|
| Use AI Studio to inspect API parameters, build a product API and test it | Yes | Yes |
| Generate file APIs, test multipart uploads and revoke individual links | Yes | Yes |
| Design a screen and export Vue 3 or React | Yes | Yes |
| Configure account policies and minimum access log retention | Yes | Yes |
| Integrate external middleware or export a BXP client with the licensed SDK | No | Yes |
| Use high availability, business download approvals or the security review workflow | No | Yes |

Open **Available actions** in AI Studio to see what your edition and current account can do.

## How do I connect to existing MariaDB on Windows and keep the schemas?

In an extracted Windows server package, run `.\start.cmd` in PowerShell. On a fresh interactive setup without a preset database, **choose 2** for an existing MariaDB or MySQL server. The usual local address is `127.0.0.1` and the database port is `3306`. The application normally uses `7901` and the control service uses `7902`.

- **1** creates a new Docker MariaDB instance. Its default host port is `13306`.
- **2** connects to your database. Enter the database name and credentials at the prompts. If your database uses a private CA, provide its certificate path.
- **3** runs a local SQLite test without a database port.

Confirm reuse of the existing schemas when prompted. The launcher compares the system schema with the bundled migrations. If everything matches, continue with the existing schema. If changes are listed, review them and back up the database before approving an upgrade. Check the proposed creation of any missing schema. Use your existing console account to sign in. Later starts reuse the saved configuration. The desktop app uses a setup window. See [server installation](SERVER_INSTALL.md#connect-to-an-existing-mariadb-or-mysql-server).

## How do I build a product API and a live screen on a CPU-only computer?

1. Install Ollama and run `ollama pull gemma4:e2b`. Select the installed model in AI Studio and check tool availability.
2. In a fresh development workspace, ask **Create a product table with name, price and memo columns and a CRUD controller.**
3. Send `POST /api/product` for Pen at 1500 and Bottle at 7000. Each successful create returns 201. Send `GET /api/product`. With the default newest-first query, Bottle comes first.
4. [Create a product screen](AI_QUICKSTART.md#3-create-the-api-and-edit-a-saved-screen) and enable server-sent events. Create a record in a second window and check that the list refreshes.

The [full demo](AI_QUICKSTART.md) also shows how to preview SQL without a model. Keep credentials out of prompts.

## Windows source installation

Run `npm ci` and `npm --prefix admin-client ci` in a fresh checkout. Starting with 1.57.2 the Windows x64 installation uses the bundled SQLite binary. If you are building 1.57.1 with Node.js 24.24.0 and a SQLite rebuild fails during header extraction, use this fallback in the clean checkout.

```powershell
npm ci --ignore-scripts
npm --prefix admin-client ci
npm start -- --database sqlite
```

The launcher validates the native modules. Stop if validation fails. Keep the existing database settings when upgrading.

## Which Public security options can I configure?

Try one setting at a time on a test server. Keep a working recovery account and check the effect after restarting.

| Setting | What to check |
|---|---|
| `AUTH_CREDENTIAL_POLICY=strict` | Check the stricter rules when setting a new password. |
| `AUTH_ACCOUNT_IP_RANGES` | Limit an account to a source address or network. For example, `admin:7701=127.0.0.1` restricts administrator ID 7701 to IPv4 loopback. Use your own account ID and trusted address. |
| `AUTH_ACCESS_HISTORY_ENABLED=true` | Verify that supported administrator and vendor account changes are recorded. |
| `ACCESS_MIN_RETENTION_DAYS=90` | Retain access log records for at least 90 days even if the cleanup target is shorter. Choose a period that fits your organization. |

## How do business downloads and the review ZIP differ?

Enterprise operators configure `AIDOT_DISCLOSURE_ROUTES` for specific authenticated handlers. Specify allowed fields for a row export. A file handler supplies its own file. Purpose and audit checks still apply.

- `all` is the default when no roles are set. Anyone who already has access to the API can download without extra approval.
- `allowed` also requires an approved role.
- `approval` requires a different administrator to approve. Repeat the same request from the same session within 10 minutes after approval. Each grant covers one matching request. The report is generated at download time.

The security review ZIP has a separate purpose check. If the server cannot record the purpose, it stops the download. With Enterprise operations enabled, use this prompt in AI Studio.

```text
Show protected business APIs for security review
```

Check which controller and handler each rule covers. A rule for one route does not automatically protect other downloads.

## Does Active/Active require a witness? How many MariaDB writers are there?

Both Enterprise modes use **one writable MariaDB server**. The second database follows the writer. Active/Standby has one ready application. Active/Active has two. Independent deployments require authenticated arbitration. The default uses a separate HTTPS witness. Enterprise also offers a two-host option with one arbiter on each server. Both must agree to grant a normal lease. If communication fails, new writes stop until agreement returns or the surviving host verifies independent proof of isolation and the final committed MariaDB position. The return policy controls when to switch back after recovery. See [high availability and recovery](../README.md#enterprise-high-availability).

## How long do AI Studio approvals last?

Session plans stay on one server process for up to 15 minutes. An action can have a shorter deadline. In Enterprise, approve an application handoff within 60 seconds of review and a supervised failed-login limit change within two minutes. If a review expires, request a fresh check. The HA service handles database failover.
