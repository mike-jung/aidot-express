# create-aidot-express

Create a new source checkout of [aidot-express Public](https://github.com/mike-jung/aidot-express), a Node.js web server with Spring-like controllers, injected services and built-in AI Studio.

## Install aidot-express with npm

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

The initializer uses Git to clone the current Public `main` branch and checks the edition. Its version is independent of the server version in `package.json`. The two `npm ci` commands install the server and admin console dependencies. The last command prepares a fresh SQLite database and starts the server.

For details, see the [npm installation guide](https://github.com/mike-jung/aidot-express/blob/main/docs/INSTALL_WITH_NPM.md).

## Run the initializer from a source checkout

From the root of a Public checkout, you can also run `node scripts/create-aidot-express/cli.mjs my-project` instead of the first command. Continue with `cd my-project` and the remaining commands above. The initializer leaves existing directories untouched. If Git fails, inspect the new directory before retrying.

For a smaller test, follow the [stock API walkthrough](https://github.com/mike-jung/aidot-express/blob/main/docs/LOW_STOCK.md). No model is needed for that example. [AI Studio](https://github.com/mike-jung/aidot-express/blob/main/docs/AI_QUICKSTART.md) uses a separately installed Ollama runtime. Choose a compatible model. On a CPU-only PC or server, Gemma 4 E2B is a lightweight option.
