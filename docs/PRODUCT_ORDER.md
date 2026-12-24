# Test generated SQL in Node.js with in-memory SQLite

You asked an AI assistant for the cheapest product. It gave you the newest one. Both queries can return HTTP 200, so a status check alone will miss the bug. Choose two products whose insertion order and price order give different answers.

## Run without installing dependencies

Use Git and Node.js 24.24.0. The script uses the built-in `node:sqlite` module. No external database, AI model, npm install or running server is required.

```sh
git clone https://github.com/mike-jung/aidot-express.git
cd aidot-express
node scripts/examples/product-order.mjs
```

Expected output

```text
Newest first: Bottle -> Pen
Lowest price first: Pen -> Bottle
```

The [runnable example](../scripts/examples/product-order.mjs) calls [the server's SQL generator](../lib/admin/service/codeGenerator.js) with a fixed product schema. It extracts the named `findAll` statement, checks the exact SQL, inserts Pen at 1500 and Bottle at 7000 into a temporary in-memory database, and executes both queries. It verifies the rows are unchanged apart from their order.

## Inspect the change

The generator orders by descending primary key. In this fixture the last inserted product has the highest ID.

```sql
SELECT id, name, price, memo FROM product ORDER BY id DESC;
```

The example tries this alternative locally. The secondary key makes the order predictable if two prices match.

```sql
SELECT id, name, price, memo FROM product ORDER BY price ASC, id ASC;
```

## Repeat the check with built-in AI Studio

The script runs deterministic SQL locally. To try the AI workflow, open the [product API walkthrough](AI_QUICKSTART.md) in a fresh development workspace. AI Studio works with compatible Ollama models. For a GPU-free PC or server with enough RAM, Gemma 4 E2B is a lightweight CPU option. Install the runtime and model separately. Select a model that supports tool calls.

After inserting the two products, try this request in AI Studio.

```text
Show the current findAll query for product. Propose ordering by price ascending
and then id ascending. Keep all four columns. Do not apply the change.
Explain which product I should see first and how to check for lost rows.
```

Review the proposed SQL before applying it to practice data. Check that the first row changes from Bottle to Pen and that both prices remain unchanged. See the [stock API example](LOW_STOCK.md) for a separate HTTP test.
