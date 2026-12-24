# Build and test an Express API with aidot-express AI Studio

aidot-express is a lightweight Node.js web server with Spring-like modules. Its built-in AI Studio can create and test routes, edit screens and show a proposed SQL change. AI Studio supports a range of compatible Ollama models. If your PC or server has no GPU, Gemma 4 E2B is a lightweight option for CPU-only inference. This walkthrough uses it as an example.

Which product should appear first in the list? Insert a pen first and a more expensive bottle second. Sorting by newest ID and sorting by lowest price now give different answers.

## Choose how to start

To run a local server, [install aidot-express with npm](INSTALL_WITH_NPM.md). After the first sign-in, continue with [model setup](#run-the-model-locally-with-no-gpu). For the SQL preview alone, skip to [step 1](#1-preview-the-generated-sql).

For the [file transfer exercise](../README.md#test-file-access), use the [Public 1.57.11 server or source](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.11). The desktop instructions below use **[Aidot Express Public v1.57.2](https://github.com/mike-jung/aidot-express/releases/tag/v1.57.2)**. Check the [latest release](https://github.com/mike-jung/aidot-express/releases/latest) for newer builds.

- **Desktop app** — On Windows x64, install `Aidot.Express-Setup-1.57.2-x64.exe`. On Linux x64, open `Aidot.Express-1.57.2.AppImage`. Verify your file against `Aidot-Express-1.57.2-Public-SHA256SUMS.txt`. The Windows installer is unsigned. Sign in and go straight to [model setup](#run-the-model-locally-with-no-gpu).
- **Source checkout** — Start at step 1 to preview SQL and run the terminal commands. Check [package.json](../package.json) for the source version and supported Node.js releases.
- **Windows server ZIP** — This is a separate download. Follow the [server installation guide](SERVER_INSTALL.md).

Install Ollama and a compatible model separately for AI actions. The SQL preview works without either of them.

For help in a Context7-enabled editor, select [`/mike-jung/aidot-express`](https://context7.com/mike-jung/aidot-express) and try this prompt.

> Use the Public source of aidot-express. Show me how to preview the product findAll SQL without starting a server. Explain which row comes first. Do not change any files or run the query.

## 1. Preview the generated SQL

Use Node.js 24.24.0. If you already have a fresh checkout, run only the last command from its root. This calls the project's SQL generator without installing dependencies, starting a server or loading an AI model.

```sh
git clone https://github.com/mike-jung/aidot-express.git
cd aidot-express
node --input-type=module -e "import { generateSqlFromTable } from './lib/admin/service/codeGenerator.js'; console.log(generateSqlFromTable({fileName:'product',tableName:'product',columns:[{name:'id',pk:true},{name:'name'},{name:'price'},{name:'memo'}]}))"
```

Find the query named `findAll`. It should read `SELECT id, name, price, memo FROM product ORDER BY id DESC;` The command prints SQL without executing it. The table below shows what to expect once the live API has inserted both rows.

| SQL order | First row | Second row |
| --- | --- | --- |
| `ORDER BY id DESC` | Bottle · 7000 | Pen · 1500 |
| `ORDER BY price ASC` | Pen · 1500 | Bottle · 7000 |

The last step changes the sort order in a development workspace.

## 2. Start a disposable workspace

Use a fresh checkout without an existing `.env` or project data. The first install needs network access. From the repository root, run

```sh
npm ci
npm --prefix admin-client ci
npm start -- --database sqlite
```

Since 1.57.2, Public uses the bundled Windows x64 SQLite binary. See [Windows source installation](USAGE_FAQ.md#windows-source-installation) for older checkouts.

Follow [first sign-in](../README.md#first-sign-in) using the address printed at startup. Use the protocol and port shown in the terminal. The default application port is `7901`. Keep the generated credentials private and rotate the initial password. On later runs, use `npm start`.

### Run the model locally with no GPU

The server includes the AI workspace, planner and tool execution. Install and start [Ollama](https://ollama.com/) separately on the machine that will run the model. Select a compatible model that supports tool calling. This example uses [Gemma 4 E2B](https://ollama.com/library/gemma4:e2b) for a lightweight setup. In a second terminal, run the following commands.

```sh
ollama pull gemma4:e2b
ollama run gemma4:e2b "Reply with OK"
ollama ps
```

Check the PROCESSOR column while the model is loaded. `100% CPU` means the model is entirely in system memory. A GPU-equipped host may offload some or all of the model to a GPU automatically. These commands inspect placement without forcing CPU mode.

In the [project’s CPU-only trial](../README.md#run-gemma-4-without-a-dedicated-gpu), the model used about 6.8 GB with a 4,096-token context. The OS, server and database require additional RAM. Adjust the model and context to the machine. Expect response times to vary by hardware and workload.

In **Settings → Features → AI Studio**, check the Ollama endpoint and select `gemma4:e2b` for this example, test the connection and save. Open **Channel → AI Studio**. In **Available actions**, search for an example such as “Run a server health report”. The list depends on your permissions, edition and enabled features. Enable **Review before applying** before sending prompts. This setting is off by default. Check that the workspace is disposable and the table name `product` is unused. A confirmed change can write files and rows.

## 3. Create the API and edit a saved screen

Send these lines one at a time in the same AI Studio conversation. Review each action and apply only the intended changes. Use the console for these inputs. Repeating a POST will create another row.

```text
Create a product table with name, price and memo columns and a CRUD controller.
Show the product table schema.
POST /api/product {"name":"Pen","price":1500}
GET /api/product
Create a screen for this list.
Set the screen title "Products"
Show columns name, price on this screen
```

If you know Spring, start at `ProductController.js`. A request mapping selects the method and the injected `ProductService.js` handles the business logic. Follow the service to the named query in `product.sql`. A supported controller or service edit can be reloaded and tested in the running server. Keep authentication enabled. Expect HTTP 201 for the insert and HTTP 200 with Pen for the GET. Open **Preview**. The screen should show name and price. The memo field remains in the database. Vue 3 is the default. You can request a React screen instead.

## 4. Make the list update from a second window

Extend the generated controller before editing its source by hand. Use an authorized development administrator.

```text
Enable file transfer and SSE on the product controller.
Set the product controller SSE heartbeat to 15 seconds and notify on create and update only
Test the product SSE connection
Connect this screen to SSE at /api/product/events
```

Check the proposed controller and event path before applying. A successful connection checks the event stream. To check that the list reacts to an event, reopen the updated preview and leave it visible. In **API Test** in a second authorized window, send one `POST /api/product` with this body.

```json
{"name":"Bottle","price":7000}
```

Expect HTTP 201. In the preview, look for the change event, a new GET request and the Bottle row appearing without a manual reload. An open stream alone does not prove the list refreshed. If it fails, inspect the event subscription and GET response separately. In **API Test**, repeat the GET and trace the request to the named query `findAll`. The newer Bottle should come first.

## 5. Check an image round trip

This step stores an image on the practice server. Use a disposable PNG, JPEG or WebP file up to 5 MiB. Add the upload widget. Then attach one image to the second message.

```text
Add a file upload widget to this screen using /api/product/files
Upload the attached image to /api/product/files and verify the download
```

Check for `verified: true` in the result. That check compares the uploaded and downloaded bytes. If you want to undo a screen edit, use `Undo the last screen change` while the saved edit is available in the same session. A screen undo does not delete uploaded files or database records.

## 6. Review one SQL change

```text
Change the sort order in sql/product.sql to price ascending. Plan only.
```

Look for a change from `ORDER BY id DESC` to `ORDER BY price ASC` in the list query. At this point the list should still have its original order. Cancel to leave it unchanged. To try the change, review it and explicitly choose **Apply** in the practice workspace. Repeat the GET and refresh the preview. Pen should come first, and both original prices should match.

If the request fails, check the active workspace, model connection, account access and route registration. Include the Node version, project version and first failing step in an issue. Omit credentials, real data and private paths.

## Check a result without a model

Run the [SQLite ordering example](PRODUCT_ORDER.md) to check both sort orders against real rows in memory. Try the [low-stock API](LOW_STOCK.md) for a controller and service test that sends a real loopback request.

## Use a coding agent

Give your agent this task from the repository root.

```text
Read docs/AI_QUICKSTART.md. Inspect the Node.js preview command in step 1 and run it from this checkout.
Quote the generated findAll query and predict the order of the two example rows.
Explain how the order would change if the list were sorted by price ascending.
Do not start the server, install dependencies or change files.
Distinguish printed SQL from a database query or API call that actually ran.
```
