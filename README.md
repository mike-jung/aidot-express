<div align="center">

# aidot-express

**A lightweight Node.js web server with built-in AI.**

Build Spring-like modules, reload a controller and test the live API without restarting the server.

AI Studio supports a range of compatible Ollama models. If your PC or server has no GPU, Gemma 4 E2B is a lightweight option for CPU-only inference.

Ask AI Studio to build a product API. Inspect the generated service and SQL, send a live request and preview the result in Vue 3 or React. Keep editing the same files in your own editor. Open [Available actions](#find-an-action-and-check-the-result) to explore diagnostics and API test scenarios for your current permissions.

[Try AI Studio](#ai-studio) · [Run on CPU](#run-gemma-4-without-a-dedicated-gpu) · [Compare with Spring Boot](#a-familiar-starting-point-for-spring-developers) · [Run the demo](docs/AI_QUICKSTART.md) · [Coding agent guide](docs/AI_QUICKSTART.md#use-a-coding-agent)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-24.24.0%20LTS-brightgreen)
[![Version](https://img.shields.io/badge/version-1.57.11-orange)](https://github.com/mike-jung/aidot-express/releases/latest)

</div>

[Install with npm](#quick-start) · [AI Studio](#ai-studio) · [Build a snack catalog](#build-a-snack-catalog) · [Compare editions](#public-and-enterprise) · [Enterprise HA](#enterprise-high-availability) · [Desktop releases](https://github.com/mike-jung/aidot-express/releases) · [Context7](https://context7.com/mike-jung/aidot-express)

**Trying AI Studio?** Choose a [Public desktop app](https://github.com/mike-jung/aidot-express/releases/latest) or use the [npm quick start](#quick-start) for the [product API demo](docs/AI_QUICKSTART.md). The SQL preview command runs from the source directory.

[Installation and feature questions](docs/USAGE_FAQ.md) · [AI Studio walkthrough](docs/AI_QUICKSTART.md)

## Quick start

### Install aidot-express with npm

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

The initializer uses Git to clone the current Public `main` branch and checks the edition. Its version is independent of the server version in `package.json`. The two `npm ci` commands install the server and admin console dependencies. The last command prepares a fresh SQLite database and starts the server. See the [npm installation guide](docs/INSTALL_WITH_NPM.md) for prerequisites and troubleshooting.

### Try a small example

| What do you want to test? | Where to start |
| --- | --- |
| Will the cheapest product appear first? | [Run two queries in memory](docs/PRODUCT_ORDER.md) with Node.js and no dependency install. |
| How do I inject a service into an Express route? | [Run a Spring-style stock API](docs/LOW_STOCK.md) and check the HTTP response at a reorder threshold. |
| Can I build and test a REST API with a local model? | [Set up AI Studio and Ollama](docs/AI_QUICKSTART.md#run-the-model-locally-with-no-gpu) and review a proposed SQL change. |

For coding assistants, use the [documentation index](llms.txt) or select `/mike-jung/aidot-express` in [Context7](https://context7.com/mike-jung/aidot-express). For a new Public checkout, see the [project creation CLI](scripts/create-aidot-express/README.md).

![AI Studio generates a product API. Both inserts return 201. The list shows Bottle before Pen.](docs/ai-studio-product.svg)

## Why aidot-express?

A device log viewer, a hospital supply tracker and a nurse call dashboard look quite different. Yet each team starts by deciding where SQL belongs, how to connect a route to a service and how to test the result. That repeated work in hospital software led to aidot-express.

If you have moved from Spring Boot to Node.js, you may have asked **“Where is my `@Service`?”** Here it lives in `workspace/service/`. Express handles HTTP, decorators connect your classes, and named queries stay in `.sql` files. You can work in your editor or generate the files in the browser console. Both use the same workspace.

### A familiar starting point for Spring developers

If you have built a Spring Boot application, you already know where to start. Put the HTTP mapping in a controller, the business rules in an injected service and the database query in a named SQL file. That familiar division of work makes it easier to write your first module in JavaScript or TypeScript.

| Development task | Spring Boot | aidot-express |
|---|---|---|
| Run a web module | A JVM application or a native executable | A lightweight Node.js and Express server with asynchronous network and database I/O |
| Organize an endpoint | Annotated controller, injected service and a repository or other data access layer | Spring-like decorators, injected services and named SQL queries in separate files |
| Try a change | DevTools can restart the application when compiled classes change | Reload a supported controller or service in the running process and test the route immediately in the console |
| Work with a local model | Spring AI offers model integrations for applications | The server includes AI Studio for creating, testing and tracing APIs. Ollama runs the model separately. |

**A fast edit–test cycle.** Change a product query, repeat the request and follow its trace to the exact SQL statement. Supported edits keep the server running. The trace shows where the time went so you can evaluate performance on your own workload.

**See the SQL first.** [Preview a generated query](docs/AI_QUICKSTART.md#1-preview-the-generated-sql) with Node.js before installing dependencies, starting the server or loading a model.

| Familiar Spring concept | In aidot-express | Where to look |
|---|---|---|
| Request mapping | `@Controller` and `@GetMapping` connect a URL to a method | `workspace/controller/` |
| Service layer | `@Service` names the class that implements business rules | `workspace/service/` |
| Dependency injection | `@Autowired('SnackService')` supplies the registered service | The controller's class fields |
| Data access | `@Sql('snack')` gives the service access to named queries | `workspace/sql/snack.sql` |

The decorators run in Node.js on top of Express. The shared concepts make the code easy to navigate across teams, even when one application runs on the JVM and another runs on Node.js.

### What a controller looks like

Consider a snack catalog. A user opens the list, the browser asks for `GET /api/snack`, and the page displays the prices stored in MariaDB. Here is the controller, with logging omitted for clarity.

```js
import { Controller, GetMapping, Autowired } from '@aidot/core/decorators.js'

@Controller('/api/snack')
export default class SnackController {
  @Autowired('SnackService') snackService

  @GetMapping('/')
  async list() {
    return this.snackService.list()
  }
}
```

The framework registers the route and injects `SnackService`. Change the query order, save it and send the request again while the server keeps running. Open the request trace to see which service and SQL statement ran and where the time went.

## From a database table to a working screen

| What you want to do | How aidot-express helps |
|---|---|
| Build the backend | Generate SQL, service methods and controller routes from a table. Edit the resulting JavaScript or TypeScript in the console or your own editor. |
| Review the SQL | Name a query with `-- @name: findById` and bind values such as `:id`. Keep business logic in services and SQL in files your database team can review. |
| Change a running API | Reload controllers and services individually. If a controller reload fails, the previous router keeps serving requests. [Loading behavior and limits](docs/CODE_LOADING.md) |
| Reproduce a bug | Save a sequence of API calls, carry values between requests, check the responses and inspect the trace for the failing step. |
| Share a file | Generate upload and download routes, compare the downloaded file with its original in API Test, and [revoke a public link](#test-file-access) without deleting the file. |
| Build the client | Connect list, detail and edit screens in the screen designer. Export a Vue 3 or React project with source code and build instructions. |
| Run on a restricted network | Install a server kit with the runtime and production dependencies included. Provision external services, AI models and frontend build dependencies separately. |

## Public and Enterprise

**Public** includes the application framework, console, API tester, request tracing, screen designer, Vue and React export, and [AI Studio](#ai-studio) for conversation and supervised development with an Ollama model. You can build the catalog below with Public.

**Enterprise Full** adds security review, business download approvals, external middleware integration, AI-assisted message design, BXP transport, attended remote support, column encryption, application backup and restore, and [two-node operation](#enterprise-high-availability). Applications can run in Active/Standby or Active/Active mode with a single MariaDB writer. Operators can compare what the servers report with what clients can actually reach.

## Run from an existing checkout or Git

If you followed the [npm quick start](#quick-start), skip to [first sign-in](#first-sign-in). To download Public directly with Git instead, use the following commands.

```sh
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

On Windows x64, if `npm ci` fails while `node-gyp` extracts SQLite build dependencies, see [Windows installation help](docs/USAGE_FAQ.md#windows-source-installation) for the tested fallback.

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

## Build a snack catalog

Use a dedicated practice database. This example assumes MariaDB and a connection with access to the `aidot-app` business schema. For a new installation, the startup wizard can connect to an existing MariaDB server and review pending schema changes. See [server installation](docs/SERVER_INSTALL.md) for database options. Keep the host and port printed at startup.

### 1. Create the table and API

Run this in the practice schema if the table does not already exist.

```sql
CREATE TABLE `aidot-app`.snack (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  price INT NOT NULL,
  memo VARCHAR(128)
);
```

1. In **SQL**, select the `snack` table in `aidot-app` and generate `snack.sql`. Look for the named queries `findAll` and `findById`.
2. In **Service**, name the service `SnackService`, choose `snack` as the SQL file and generate the five methods. The list method calls `this.snackSql.get('findAll')` and returns the rows.
3. In **Controller**, connect `SnackService` to `SnackController` with the base path `/api/snack`. Save it and open **API Test**.

### 2. Create an item and read it back

Select `POST /api/snack`. Add the suggested body fields and enter `Milk` for `name`, the number `1200` for `price` and `Morning` for `memo`. Set the optional `requestCode` to `1001`. The generated create handler returns it in `header.requestCode` so you can match the response to this request.

Send the request and check for **201 Created**. Copy `data.insertId` into the `id` field of `GET /api/snack/:id`. The response should contain `Milk` and `1200`. The database assigns the row ID. The request code is a separate value and does not prevent duplicate submissions.

To repeat the test with a fresh ID each time, save both requests in your own collection with the create request first.

1. Open the POST request's **Validation** tab and select the example for extracting a new ID. Set the expected status to `201`, the extraction path to `data.insertId` and the variable name to `snackId`. Enter the name without braces.
2. Send the POST once. Check **Variables** for `snackId` and compare it with the new `insertId` in the response.
3. Open the GET request. In **Path parameters**, clear the number in `id` and type `{{snackId}}`, including both pairs of braces. Send it and compare `data.id` with the saved variable.
4. Save each edited request back to the collection, then run the collection in order. Each run creates a row, so use a test database.

**Client code** can export supported scenarios as a runnable client without embedding your credentials.

### 3. Display the same data in a browser

In **Screen designer**, create a Vue 3 project using HTTP(S). Add a list screen at `/snack-list`, set the data source to the `list` route of `SnackController` and export the project. Follow the exported README to configure the API address and start Vite.

| Open this file or folder | What to look for |
|---|---|
| `src/views/` | Opening the list calls `snackStore.fetchList()` from `onMounted`. |
| `src/stores/snackStore.js` | The store requests the list and updates `rows`. |
| `src/api/` | The HTTP client sends the request and handles the response. |
| `src/components/widgets/ListWidget.vue` | The widget renders the rows in a table. |

Open the browser's **Network** tab and reload the list. Find the `GET` request for `/api/snack` and compare the name and price in the **200** response with the row on screen. If the request fails, check the [proxy and CORS settings](#cors-for-vue-and-other-browser-clients).

## AI Studio

AI Studio is available in **both editions**. The feature is enabled by default when `FEATURE_AI_ASSISTANT` is unset. A working chat also needs an Ollama server and a model installed on that server.

1. An administrator opens **Settings → Features → AI Studio**.
2. Set the Ollama base URL and model. The defaults are `http://127.0.0.1:11434` and `gemma4:e2b`. The loopback address refers to the computer running Aidot Express. Select an installed model and use a trusted HTTPS endpoint for a remote service.
3. Check the connection, confirm model availability and save. Open **Channel → AI Studio** with an eligible console account. An ordinary API account cannot open the workspace. Operations-only accounts are restricted to security screens.
4. Choose **Review before applying** if you want to inspect each change first. It is off by default. A direct instruction can create a table, write a file or send a real API request. Add `plan only` to review an individual change. In review mode, use **Apply** or **Cancel**.

### Try it with a product catalog

Use a development database. The earlier snack tutorial can stay in place. Start with an unused table name and enter one request at a time.

| What you type | What to look for |
|---|---|
| Create a product table with name, price and memo columns and a CRUD controller. | A table and the SQL, service and controller files in your workspace |
| Show the product table schema. | The columns and row count |
| POST /api/product {"name":"Bottle","price":7000} | HTTP 201 with the new ID |
| GET /api/product | HTTP 200 with the saved product |
| Create a screen for this list. | A Vue 3 project. Open **Preview** to check the result. You can request React instead. |
| Enable file transfer and SSE on the product controller. | Authenticated image upload and download, and a change stream |
| Change the sort order in sql/product.sql to price ascending. Plan only. | A before-and-after diff that you can review or cancel |

Expand **Steps** to see what ran. You can change a saved layout, bind widgets to registered endpoints, select visible columns and configure live updates. The image test sends one PNG, JPEG or WebP up to 5 MiB and downloads it for byte comparison. Edits to supported workspace source files are checked before reloading. The generator protects hand-edited files from being overwritten.

### Test file access

Use the [1.57.11 server or source](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.11) for this exercise. In the [Public labs](https://github.com/mike-jung/aidot-express/releases/download/v1.57.11/Aidot-Express-1.57.11-Public-Labs.zip), chapter 03 creates a business controller, 06 tests file transfer, 07 connects a screen and 08 repeats the task in AI Studio.

1. On a business controller such as `/api/photos`, enable **File transfer**. Choose **Each user sees their own files**. Leave public links set to **Nobody** and save.
2. In **API Test → File transfer**, select the controller, sign in and upload a sample image. List the files and download the image to compare it with the original. Another user should have a separate list.
3. To share one harmless image, set **Who can create public links?** to **Admins and uploaders**. Upload a new image with **Create a public link when uploading this file** selected. Open the returned link in a private browser window.
4. Select **Revoke link** and request the same URL again. The link stops working. The signed-in owner can still download the original.
5. In **Screen Designer**, bind the file transfer widget to the same controller. In **AI Studio**, try “List uploaded files on the photos controller.”

Sending `visibility=public` requests a link for that upload. The server checks the controller policy and the uploader’s permissions. Leaving it out keeps the file private to the configured audience. A link grants access to one file. It never exposes the file list. Revoking it cannot erase copies already downloaded.

### Find an action and check the result

Open **Available actions** in AI Studio. The searchable list reflects your current permissions, edition and enabled features. Selecting an example fills the message box. You can edit it before sending it.

| Try this | What happens |
|---|---|
| What version and edition is this server running? | See the running build and the active edition. |
| How much memory is the server using right now? | Compare host memory with the server process's resident memory and JavaScript heap. |
| How many controllers are enabled? | Compare enabled, blocked and registered counts for the whole list and your workspace. |
| How many HTTP requests were made in the last 5 minutes? | Check the time window and see whether the server started during that interval. |
| What evidence is required for security review M1.1.6? | Enterprise shows the checklist requirement and the current account lockout policy. |
| Does the product controller accept the memo field? | See which registered routes accept that input and how they connect to services and SQL. |
| Does the product table have a memo column? | Check the business database schema independently of the API. |
| List my saved API test collections | Inspect this account's collections in the current browser. Request bodies and variable values stay local. |
| Does screen project 1 display the memo column? | Check the saved design, then ask which request runs when the screen opens. |
| Run a server health report | Inspect connectivity, load, alerts, slow routes, background work and permitted log summaries. |
| Show feature settings | Compare saved settings with the running server. |
| Create a scenario for GET /api/product | Save a test for a registered route, then ask to see the steps. |
| Open API tester | Open the existing tool. Sensitive settings and authentication stay in their own screens. |
| Check HA status | With Enterprise operations enabled, inspect the application role, database writer and replica health. |

For account changes and HTTPS setup, describe the task first. Fill in protected fields in the form that appears. Never paste a password, key or verification code into chat. The normal admin checks still apply. The operations console handles supported identity requests locally.

**Public** handles the shared development, troubleshooting, authentication and HTTPS questions. It identifies Enterprise-only requests before inspecting their targets or calling a model. **Enterprise** labels its additional actions in the catalog. An administrator must also enable the corresponding tools. Select English in the console for English questions and answers. User-authored values retain their original spelling.

In Enterprise, open **Security review** to check a draft. Preview the proposed links to current observations and approve the ones you want to add. The assistant leaves manual entries and review decisions intact. Check for missing answers and missing evidence separately. Preview a review file before merging answers and redacted JPEGs into pending items. Choose a purpose before downloading the draft or submission ZIP. The server records the purpose first and stops the download if the record cannot be saved. A MariaDB administrator can also collect aggregate observations. The downloadable comparison lists affected item IDs and issue counts. It does not contain the original answers or attachments.

On an HTTPS console with Enterprise operations enabled, ask **Show security review actions**. For example, **Set the failed login limit to 4 for security review M1.1.6** prepares a change if the current limit is higher. Check the scope and approve within two minutes. AI Studio checks both the saved and live values on that server. A setting change still needs a separate review of its effect and supporting evidence. Ask **Show last month access logs for security review** to compare denials, server errors and review downloads with a recorded purpose. The summary covers the previous full UTC month and only the records still available.

Enterprise adds interface field mapping checks, replication diagnostics and reviewed recovery. A workspace ZIP contains project files. A separate table backup can recover missing rows in supported standalone MariaDB tables. Keep an independent database backup for disaster recovery.

The server validates proposed parameters, checks permissions again when applying a reviewed plan and refuses stale changes. Local model routing is restricted to read-only inspections. A planned application handoff needs explicit approval, even when general review is off. During standby only HA status, preflight and simulation are available through the chat endpoint. Real database failover is managed by the HA service.

### Run Gemma 4 without a dedicated GPU

**Choose a model for your hardware.** The workspace, task planner and tools are built into aidot-express. Install [Ollama](https://ollama.com/) separately and select a compatible local model in AI Studio. For tasks that use tools, choose a model that supports tool calling.

If your PC or server has no GPU, [Gemma 4 E2B](https://ollama.com/library/gemma4:e2b) is a lightweight option. With enough system memory, it can run entirely on the CPU. The steps below use it as an example.

For example, ask AI Studio to create a product table and an Express API, insert a record, read it back and preview the list. You can inspect the generated controller, service and SQL at each step.

Run these commands on the machine hosting Ollama.

```sh
ollama pull gemma4:e2b
ollama run gemma4:e2b "Reply with OK"
ollama ps
```

Select `gemma4:e2b` in AI Studio. Check the [PROCESSOR column](https://docs.ollama.com/faq) while the model is loaded. `100% CPU` means the model is entirely in system memory.

**One CPU-only run.** With GPU access disabled on a Ryzen AI 9 HX 370, the project recorded zero GPU memory use and about 6.8 GB of model memory at a 4,096-token context. The run created the table and API, returned HTTP 201 on insert and HTTP 200 on read, and opened the screen preview.

Allow additional RAM for the OS, web server, database and other applications. Model response time depends on the CPU, context and workload. In that run, the four model calls took 9.93, 2.53, 2.26 and 2.35 seconds. The HTTP server and model have separate performance characteristics.

### Enterprise operations

**Enterprise** adds middleware interface generation and testing, HA checks, local PC tasks, paired server management and deployment of eligible workspace APIs. Use a simulator for middleware tests. Enable each advanced tool separately under **Settings → Features → AI Studio**. Pairing and deployment require authorization on both servers. The model cannot choose an arbitrary network destination or run shell text.

The supervisor checks the current account, enabled tools and target state. Session plans stay on one server process for up to 15 minutes. Individual approvals can expire sooner. Approve an application handoff within 60 seconds and a supervised login-limit change within two minutes of review. Keep a conversation on the same node. Use a development console for code generation and retain your production access controls.

## Database and administrator setup

On a new installation choose SQLite for a local exercise, an existing MariaDB server or the Docker workflow where supported. See [server installation](docs/SERVER_INSTALL.md) for the prerequisites. Keep existing database settings when upgrading.

### Public security options for credentials, account IP ranges, change history and log retention

Try one setting at a time in the test server’s `.env` file. Restart the server and verify the result. Keep a recovery account available. The IP example is commented out because it limits administrator ID 7701 to IPv4 loopback. Replace the ID and address with your own before enabling it.

```dotenv
AUTH_CREDENTIAL_POLICY=strict
AUTH_ACCESS_HISTORY_ENABLED=true
ACCESS_MIN_RETENTION_DAYS=90
# AUTH_ACCOUNT_IP_RANGES="admin:7701=127.0.0.1"
```

This example applies stricter password checks, records supported account changes and retains access logs for at least 90 days. Choose a retention period that fits your organization. See [operator settings](docs/SERVER_INSTALL.md#optional-public-security-settings).

### Passkeys and licenses

For passkeys, first configure the mandatory identity profile, MFA enrollment and a trusted HTTPS origin. Register a passkey using a compatible device and test recovery before enforcing access for operators. A passkey is bound to the relying party. Changing the client-facing hostname during failover can prevent sign-in.

The license verifier supports ML-DSA-65 and policies for migrating existing Ed25519 licenses. Updating the program does not issue a new license, replace your trust keys or enroll an authenticator.

## Enterprise edition

Enterprise Full adds remote support, column encryption, application backup and restore, and high availability. Test database backups separately from exported application files.

### Business downloads and security review

For example, a team can let staff export an order list under the API’s existing access rules and require one-time approval for a more sensitive report. Declare authenticated routes in `AIDOT_DISCLOSURE_ROUTES`. List the permitted fields for row exports. For file downloads, the handler supplies the file. Purpose and audit checks still apply.

| Business download policy | Who can download? |
|---|---|
| Default (`all`) | Anyone who already has access to that API can download without an extra approval. |
| Role restriction (`allowed`) | The caller must also have an allowed role. |
| One-time approval (`approval`) | Another administrator approves the request. The caller repeats the same request within 10 minutes of approval. |

Approval covers one matching request. The report is generated when the caller downloads it. To check coverage in AI Studio, ask **Show protected business APIs for security review** with Enterprise operations enabled. The security review ZIP has its own purpose and audit checks.

For an existing column, schedule encryption offline on a standalone server. Verify a backup and run the preflight check before applying the change. Verify the result afterward.

### Middleware

A middleware server connects the application to another business system. Define a request and response template, map the fields and test the exchange against the simulator. A connection pool lets the application reuse established connections. For example, a department lookup can send a department code and display the returned name. Validate the mapping with synthetic records before connecting to a live system.

### Enterprise high availability

The Full deployment kit includes **aidot-gateway**, a monitored TCP gateway for each application host. The **aidot-l4** software load balancer can serve a shared address using two Node.js workers or HAProxy on Linux. Clients should reconnect after a failure and check whether a write was committed before submitting it again. A single shared host still needs protection against host failure.

**Aidot Monitor** (`aidot-monitor`) runs on an operator's PC. Its console and wallboard compare node reports with independent HTTPS checks from the client network. They show application and gateway health, database connectivity and replication status, middleware checks and security signals. Email and SMS delivery are opt-in.

A two-node site runs an application and a MariaDB instance on **each** computer. Active/Standby and Active/Active both use a single MariaDB writer. Independent deployments require authenticated arbitration. The default uses a separate HTTPS witness. Enterprise also offers a two-host option with one arbiter on each server. Both must agree to grant a normal lease. If communication fails, new writes stop until agreement returns or the surviving host verifies independent proof of isolation and the final committed MariaDB position. The return policy controls when to switch back after recovery. Keep backups independent from both nodes.

| Application mode | Which application accepts new work? | Which database accepts writes? |
|---|---|---|
| `active-standby` (default) | One ready application. The second waits to take over. | One writer. The second database follows its changes. |
| `active-active` | Both ready applications can serve requests. One leader handles singleton work such as queue consumption. | Both applications use the same writer. Replication continues to the other database. |

**Choose a client connection path**

```mermaid
flowchart LR
    C[Client] -->|With L4| L[Shared service address]
    C -->|Without L4| F1[TCP gateway on A]
    C -->|Without L4| F2[TCP gateway on B]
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
- **Without L4**, run one `aidot-gateway` process per computer. Each TCP gateway checks both apps. Configure a failover-aware client with both gateway addresses and a shared TLS service name. Bound the connection attempts and the total wait. If the first entry point fails, open a new connection to the other. The Full workbook includes a Node.js client and a browser example with a local bridge.
- **During a switch**, existing TCP or WebSocket sessions must reconnect. If a write times out, look up its business identifier before retrying. Blindly repeating a POST can create duplicates.

**How A catches up after B takes over**

An application failure alone can leave the current database writer in place. If the writer also fails, confirm exclusive ownership before promoting B. Bring A's database back read-only. In a managed return mode, A follows B and replays the transactions it missed using MariaDB transaction IDs (GTIDs). An operator normally does not have to copy individual rows.

| `returnMode` | When does A resume the writer role? |
|---|---|
| `manual` (default) | An operator verifies replication, sets the direction and approves the planned switch. |
| `automatic` | After A is ready and caught up, B stops accepting writes. A applies the last transactions, becomes the writer and B follows A. |
| `on-stop` | B stays active while A catches up. Once readiness and replication are confirmed, gracefully stop the B application. Keep its database monitor running to coordinate the final handoff. |

If both nodes have independent writes, the last GTIDs conflict or a replication thread has stopped, pause and investigate. Do not force a writable role or discard one side's changes. Recovery depends on available replication logs and a consistent history. A successful health check alone cannot guarantee zero data loss.

The optional hybrid TLS link protects a separate replication transport. Verify its negotiated key exchange in each direction before relying on it. Ordinary database TLS and the web console's HTTPS settings do not establish that the replication link uses a hybrid group.

**Full documentation** · In the Enterprise Full edition, look for the folder ending in `-2PC-20261218` under `docs/`. It contains `README.md` for the two-node lab and `ha-return-guide.md` for return checks. For MFA, see `docs/ADMIN-PASSKEY-20261218.md`. The integrated Korean workbook also includes the first sign-in, client examples and two-PC exercises.

**Contact** · mike.jung.global@gmail.com

---

## CORS for Vue and other browser clients

<details>
<summary>Configure trusted origins, Vite proxy behavior and preflight checks</summary>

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
server address or a path such as `/api/snack` in this setting. `localhost` and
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

**Check which configuration is active, then restart.** A `.env` file is not
required if `CORS_ORIGIN` is supplied through the process environment. However,
this project's `.env` loader overrides an existing environment variable when
the same key appears in a loaded file. Check the startup log's
`[config] .env loaded` paths; an explicit `AIDOT_ENV_FILE` or Electron user-data
file can take precedence over the project-root `.env`.
Restart the complete server, supervisor, Electron app or service after changing
the setting. Controller/service hot reload does not reload the CORS allowlist.

**Vue / Vite proxy behavior.** To use a Vite `/api` proxy, call relative URLs
such as `axios.get('/api/snack')`. A call to
`http://localhost:7901/api/snack` goes directly to the backend and bypasses that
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
curl -i "http://localhost:7901/api/snack" -H "Origin: http://localhost:5173"
curl -i -X OPTIONS "http://localhost:7901/api/snack" -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" -H "Access-Control-Request-Headers: content-type,authorization"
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

</details>

## Controller and service loading failures

Failed controller/service loads leave unrelated APIs running. A failed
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

The source includes a sample workspace. Keep your existing `workspace/` and active `.env` when upgrading. Review the sample data separately before applying changes. Back up the database, active configuration, workspace and certificates together. See the [upgrade guide](docs/UPGRADE.md).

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

## HTTPS

Configure HTTPS from **Settings > HTTPS / Certificates** or generate a private certificate with `npm run https:cert -- --hosts localhost,127.0.0.1,::1 --apply`. Restart the complete app/service and trust the CA in browser clients. See [HTTPS setup and operations](docs/HTTPS.md).

## Independent server distribution

Build a standalone Node.js service with `npm run dist:server:win` or `npm run dist:server:linux`. See [server installation](docs/SERVER_INSTALL.md) for HTTPS, WinSW, standalone NSIS, systemd and upgrade procedures. Desktop commands remain available.

## License

The Public edition is available under [Apache 2.0](LICENSE), including for commercial use. Enterprise Full is distributed separately. See the [licensing guide](docs/LICENSING.md) for redistribution, third-party components and use of the project name. See [NOTICE](NOTICE) for attribution.

© 2026 Aidot Link Co., Ltd.
