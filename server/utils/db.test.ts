import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { parseCost } from '../../shared/utils/cost'
import { migrateDatabase, openDatabase } from './db'

const migrationsFolder = fileURLToPath(
  new URL('../../shared/db/migrations', import.meta.url)
)

let dir: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'christmas-list-migration-'))
})

afterEach(() => {
  rmSync(dir, { recursive: true, force: true })
})

/** A database as it was before Costs were stored as amounts. */
function databaseWithTypedCosts(costs: string[], notes: string | null) {
  const before = join(dir, 'migrations')
  for (const name of readdirSync(migrationsFolder).sort()) {
    if (name.endsWith('_add_cost_minor')) break
    cpSync(join(migrationsFolder, name), join(before, name), {
      recursive: true
    })
  }

  const db = openDatabase(join(dir, 'test.sqlite'))
  migrateDatabase(db, before)

  db.$client.exec(`
    insert into user (id, name, email) values ('ann', 'Ann', 'ann@example.test');
    insert into list (id, owner_id, year) values ('list', 'ann', 2026);
  `)
  const insert = db.$client.prepare(
    "insert into wish (id, list_id, position, item, cost, notes) values (?, 'list', ?, 'Shoes', ?, ?)"
  )
  costs.forEach((cost, index) => insert.run(String(index), index, cost, notes))

  return db
}

function migratedWishes(costs: string[], notes: string | null = null) {
  const db = databaseWithTypedCosts(costs, notes)
  migrateDatabase(db)
  const wishes = db.$client
    .prepare(
      'select cost_minor as costMinor, cost_currency as costCurrency, notes from wish order by position'
    )
    .all()
  db.$client.close()
  return wishes
}

test('the migration converts exactly the Costs that could be typed as amounts', () => {
  const amounts = [
    '45',
    '£45',
    '$45.99',
    '€ 45.5',
    '£1,200.00',
    '12,345',
    '1,234,567.89',
    '9999999.99',
    '0'
  ]

  expect(migratedWishes(amounts)).toEqual(
    amounts.map(cost => ({ ...parseCost(cost), notes: null }))
  )
})

test('the migration moves any other Cost into Notes', () => {
  const others = ['about £30', '-5', '45.999', '1,20', '45£', '£', '10000000']

  expect(migratedWishes(others)).toEqual(
    others.map(cost => ({
      costMinor: null,
      costCurrency: 'GBP',
      notes: `Cost: ${cost}`
    }))
  )
})

test('the migration adds to existing Notes without replacing them', () => {
  expect(migratedWishes(['£30-40'], 'Size 9')).toEqual([
    { costMinor: null, costCurrency: 'GBP', notes: 'Size 9; Cost: £30-40' }
  ])
})
