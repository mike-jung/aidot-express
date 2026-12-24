// Use only an in-memory SQLite database and the fixed demo schema below.
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { generateSqlFromTable } from '../../lib/admin/service/codeGenerator.js'

const generated = generateSqlFromTable({
  fileName: 'product',
  tableName: 'product',
  columns: [{ name: 'id', pk: true }, { name: 'name' }, { name: 'price' }, { name: 'memo' }]
})
const sql = generated.match(/^-- @name: findAll\r?\n([^;]+;)/m)?.[1]
assert.equal(sql, 'SELECT id, name, price, memo FROM product ORDER BY id DESC;')
const db = new DatabaseSync(':memory:')
try {
  db.exec('CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT, price INTEGER, memo TEXT)')
  const add = db.prepare('INSERT INTO product (name, price) VALUES (?, ?)')
  add.run('Pen', 1500)
  add.run('Bottle', 7000)
  const before = db.prepare(sql).all()
  const candidate = sql.replace('ORDER BY id DESC', 'ORDER BY price ASC, id ASC')
  const after = db.prepare(candidate).all()
  assert.deepEqual(before.map(row => row.name), ['Bottle', 'Pen'])
  assert.deepEqual(after.map(row => row.name), ['Pen', 'Bottle'])
  assert.deepEqual(after, [...before].reverse())
  console.log('Newest first:', before.map(row => row.name).join(' -> '))
  console.log('Lowest price first:', after.map(row => row.name).join(' -> '))
} finally {
  db.close()
}
