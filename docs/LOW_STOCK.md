# Build a Spring-style REST API in Node.js with dependency injection

A shop reorders tea when fewer than five packs remain. Should coffee also appear on the list when exactly five packs remain? This example makes that boundary visible with a real HTTP request to an aidot-express controller.

## Run the example

Use a fresh [Public checkout](https://github.com/mike-jung/aidot-express) and Node.js 24.24.0. The following commands install the server dependencies and run a single test. They need no external database, desktop app, administrator account or AI model.

```sh
git clone https://github.com/mike-jung/aidot-express.git
cd aidot-express
npm ci --omit=dev --ignore-scripts
node --import ./src/loader/register.mjs scripts/examples/low-stock/run.mjs
```

The limited install above is for the example. Follow the [full setup instructions](../README.md#first-run-with-sqlite) before starting the application.

[The runner](../scripts/examples/low-stock/run.mjs) copies two modules into a temporary workspace. It loads the project router, binds a random loopback port, sends one GET request and checks the items inside the response's `data` field. It closes the listener and removes the temporary workspace. Expect these final two lines.

```text
GET /api/stock/low -> HTTP 200
{"items":[{"sku":"tea","stock":2,"min":5}]}
```

## Follow the request

The [controller](../scripts/examples/low-stock/controller/StockController.js) maps the URL to a method. If you use Spring, the class-level route and the injected service will look familiar. The loader translates the JavaScript decorators when the modules are loaded.

```js
import { Controller, GetMapping, Autowired } from '@aidot/core/decorators.js'

@Controller('/api/stock')
export default class StockController {
  @Autowired('StockService') stockService

  @GetMapping('/low')
  async low() {
    return { items: this.stockService.lowStock() }
  }
}
```

The [service](../scripts/examples/low-stock/service/StockService.js) owns the reorder rule. It returns only the products below their minimum quantity.

| SKU | On hand | Minimum | Included |
| --- | ---: | ---: | --- |
| tea | 2 | 5 | Yes |
| coffee | 5 | 5 | No |
| rice | 8 | 5 | No |

## Change one rule and see the test fail

In a disposable checkout, change `item.stock < item.min` to `item.stock <= item.min` in the service and rerun the command. The assertion should fail because the response now includes coffee. Decide which rule the business needs before changing the expected result. Restore the original comparison to pass the initial test.

To use these classes in a development workspace, put them in the matching `controller` and `service` directories. Use the console's load action for new modules. The runner isolates the router and service for learning. Review authentication and access controls before exposing a route.

## Ask a coding assistant

```text
Use Context7 library /mike-jung/aidot-express and docs/LOW_STOCK.md.
Explain why coffee is absent at the threshold. Show the smallest service change
to include it, and predict the new data.items array. Leave my files unchanged.
```

Next, [test an SQL change in memory](PRODUCT_ORDER.md) or [use AI Studio to build a product API](AI_QUICKSTART.md).
