# Install aidot-express with npm and start a local SQLite server

## How do I create and run a new aidot-express Public project with npm?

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

## What does create-aidot-express install?

The initializer uses Git to clone the current Public `main` branch and checks the edition. Its version is independent of the server version in `package.json`. The two `npm ci` commands install the server and admin console dependencies. The last command prepares a fresh SQLite database and starts the server. You can inspect the checkout before installing dependencies. No global package installation is required.

The server includes AI Studio. You can run the server without a model or a GPU. To generate code with AI Studio, [install Ollama and choose a compatible model](AI_QUICKSTART.md#run-the-model-locally-with-no-gpu). Gemma 4 E2B is one lightweight option for CPU-only PCs and servers.

## How can I check the installation?

From the project root, run `node scripts/examples/product-order.mjs` to try the [in-memory SQLite example](PRODUCT_ORDER.md). It works without the server running. To verify the web server itself, open the [login page](http://127.0.0.1:7901/login) after startup and follow [first sign-in](../README.md#first-sign-in).

## Troubleshooting

- **Git or Node.js is missing.** Check `git --version`, `node --version` and `npm --version` in the same terminal. See `engines.node` in [package.json](../package.json) for supported releases. The first installation needs network access to npm and GitHub.
- **Destination exists.** Choose a new name such as `my-api` and use the same name in the `cd` step. For an existing checkout, [start from the repository root](../README.md#first-run-with-sqlite). Keep any existing `.env` and database settings.
- **Windows dependency error.** Check the [Windows installation notes](USAGE_FAQ.md#windows-source-installation) for your source version.
- **Another database.** For an existing MariaDB or MySQL server, read the [server installation guide](SERVER_INSTALL.md) before starting the application.
