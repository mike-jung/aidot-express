// Run from the repository root with the project's decorator loader.
// This exercises the router and service container without starting the admin console.
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = await mkdtemp(join(tmpdir(), 'aidot-low-stock-'))
const workspace = join(dir, 'workspace')
let server
try {
  await mkdir(join(workspace, 'sql'), { recursive: true })
  for (const part of ['service', 'controller']) {
    await cp(new URL('./' + part + '/', import.meta.url), join(workspace, part), { recursive: true })
  }
  const settings = join(dir, 'sample.env')
  await writeFile(settings, '')
  Object.assign(process.env, {
    NODE_ENV: 'development', APP_WORKSPACE: workspace, AIDOT_DATA_DIR: dir,
    AIDOT_ENV_FILE: settings, AIDOT_ENV_EXCLUSIVE: 'true',
    DB_TYPE: 'sqlite', DB_FILE: join(dir, 'demo.db'), LOG_DIR: join(dir, 'logs'),
    AUTH_ACCESS_SECRET: randomBytes(48).toString('base64url'),
    SECURE_ENABLED: 'false', HA_ENABLED: 'false', MCI_ENABLED: 'false', EAI_ENABLED: 'false'
  })
  const loader = await import('../../../src/core/controllerLoader.js')
  const { default: express } = await import('../../../src/core/httpApp.js')
  const app = express()
  app.use(loader.dynamicRouter)
  await loader.loadServicesFromDir(join(workspace, 'service'))
  await loader.loadControllersFromDir(app, join(workspace, 'controller'))
  assert.equal(loader.bootProblems.length, 0, 'Cannot load the sample controller or service')
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port + '/api/stock/low'
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.deepEqual(body.data.items, [{ sku: 'tea', stock: 2, min: 5 }])
  console.log('GET /api/stock/low -> HTTP ' + response.status)
  console.log(JSON.stringify(body.data))
} finally {
  if (server?.listening) {
    await new Promise(resolve => {
      server.close(resolve)
      server.closeAllConnections()
    })
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 3 })
}
