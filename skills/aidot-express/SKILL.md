---
name: aidot-express
description: Use when working in an aidot-express checkout to trace an Express route through its service and named SQL, verify a list query in SQLite, or test a live Vue list, server-sent events and image transfers with Ollama and AI Studio.
---

# Work with aidot-express

1. Check the repository root. Read the local package.json for the edition, version and supported Node.js ranges. Check the local README and docs/AI_QUICKSTART.md. If this is a different project or the example is missing, say so before suggesting commands. Do not assume an npm package is installed.
2. For a first check in a trusted checkout, run `node --test tests/product-order.test.mjs` using Node.js 24.24.0. It exercises the real SQL generator in memory. Expect Bottle then Pen under descending IDs and Pen then Bottle under ascending prices. Report the actual result, including failures. This test cannot establish HTTP status, model quality or UI behavior.
3. For an existing route, use the configured workspace. Map its controller method to the injected service, SQL file and named query. Default paths are workspace/controller, workspace/service and workspace/sql. Check bound parameters and access controls. Keep edits limited to the requested behavior and preserve user changes.
4. To try AI Studio, follow the quick start in a fresh development checkout. Keep credentials and data local. Ask the developer to complete sign-in privately. AI Studio is built into the web server. Ollama runs the selected model separately. Choose from compatible installed models with tool calling support for this exercise. For a PC or server without a GPU, one lightweight option is Gemma 4 E2B (`gemma4:e2b`) with enough available system RAM. Verify placement with `ollama ps` while the model is loaded. Do not infer CPU-only use from the model name. If a model is already configured, respect that choice. Enable Review before applying. Only apply changes and POST requests authorized for the exercise. Inspect a proposed diff before applying it.
5. In a live exercise, verify the POST response, read the saved data and compare the trace, named query and screen. Distinguish the planned SQL edit from an applied edit. If the console or model is unavailable, describe what remains unverified. Never fabricate responses.
6. For the live list exercise, finish the generated controller extensions before editing the SQL. Check the SSE subscription, a second-window POST, the following GET and the displayed row separately. For authorized image testing, use a disposable image and look for the byte comparison result. Report connection, refresh and verification separately.

For a report, include the source version, files examined, commands actually run, observed row order and any remaining checks. Omit credentials and private data.
