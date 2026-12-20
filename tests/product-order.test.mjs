// Run from the public aidot-express checkout with Node.js 24.24.0.
// This exercises the SQL generator and SQLite only. No server, model or network.
import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { generateSqlFromTable, extractQueriesWithParams } from '../lib/admin/service/codeGenerator.js'

test('product list orders the same rows by ID or price', () => {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec('CREATE TABLE product (id INTEGER PRIMARY KEY AUTOINCREMENT, name VARCHAR(100) NOT NULL, price INT NOT NULL, memo VARCHAR(255) NULL)')
    const source = generateSqlFromTable({
      fileName: 'product',
      tableName: 'product',
      columns: [{ name: 'id', pk: true }, { name: 'name' }, { name: 'price' }, { name: 'memo' }]
    })
    const queries = new Map(extractQueriesWithParams(source).map(q => [q.name, q.body]))
    const insert = db.prepare(queries.get('insert'))
    insert.run({ name: 'Pen', price: 1500, memo: null })
    insert.run({ name: 'Bottle', price: 7000, memo: null })

    const byId = queries.get('findAll')
    assert.match(byId, /ORDER BY id DESC;?$/i)
    // Reproduce the reviewed edit explicitly. No AI model is invoked here.
    const byPrice = byId.replace(/ORDER BY id DESC/i, 'ORDER BY price ASC')
    const rows = sql => db.prepare(sql).all().map(row => [row.name, row.price])
    const before = rows(byId)
    const after = rows(byPrice)
    console.log(byId, before)
    console.log(byPrice, after)
    assert.deepEqual(before, [['Bottle', 7000], ['Pen', 1500]])
    assert.deepEqual(after, [['Pen', 1500], ['Bottle', 7000]])
  } finally {
    db.close()
  }
})
