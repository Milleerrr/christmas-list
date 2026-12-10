import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach } from 'vitest'
import { migrateDatabase, openDatabase, type Db } from './client'
import { user } from './schema'

/**
 * Gives each test a fresh, migrated SQLite file on disk.
 * Users are created by id; nothing signs in.
 */
export function useTestDatabase() {
  let dir: string
  let db: Db | undefined

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'christmas-list-test-'))
    db = openDatabase(join(dir, 'test.sqlite'))
    migrateDatabase(db)
  })

  afterEach(() => {
    db?.$client.close()
    db = undefined
    rmSync(dir, { recursive: true, force: true })
  })

  return {
    get db(): Db {
      if (!db) throw new Error('The test database is only available inside a test')
      return db
    },
    createUser({ id, name }: { id: string, name: string }) {
      this.db.insert(user).values({ id, name, email: `${id}@example.test` }).run()
    }
  }
}
