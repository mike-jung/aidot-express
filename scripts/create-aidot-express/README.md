# create-aidot-express

Create a new source checkout of [aidot-express Public](https://github.com/mike-jung/aidot-express), a Node.js web server with Spring-like controllers, injected services and built-in AI Studio.

Use Git and a supported Node.js release such as 24.24.0. From an existing source checkout, run the following command in a terminal at the repository root.

```sh
node scripts/create-aidot-express/cli.mjs my-api
```

With the packaged CLI installed, the equivalent command is `create-aidot-express my-api`. Use a new directory name, without path separators. The CLI clones the current public main branch, checks the edition and stops. It never installs dependencies, starts a service or overwrites an existing directory. If Git fails, inspect the new directory before retrying. The CLI version does not pin the server version.

Review the downloaded files before installing. For a new development project with SQLite, run these commands.

```sh
cd my-api
npm ci
npm --prefix admin-client ci
npm start -- --database sqlite
```

For a smaller test, follow the [stock API walkthrough](https://github.com/mike-jung/aidot-express/blob/main/docs/LOW_STOCK.md). No model is needed for that example. [AI Studio](https://github.com/mike-jung/aidot-express/blob/main/docs/AI_QUICKSTART.md) uses a separately installed Ollama runtime. Choose a compatible model. On a CPU-only PC or server, Gemma 4 E2B is a lightweight option.
