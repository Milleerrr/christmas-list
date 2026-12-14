import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach } from 'vitest'
import { user } from '../../shared/db/schema'
import { migrateDatabase, openDatabase, type Db } from '../utils/db'

/**
 * Gives each test a fresh, migrated SQLite file on disk.
 * Users are created by id; nothing signs in.
 */
export function useTestDatabase() {
  let dir: string | undefined
  let db: Db | undefined

  function current(): Db {
    if (!db)
      throw new Error('The test database is only available inside a test')
    return db
  }

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'christmas-list-test-'))
    db = openDatabase(join(dir, 'test.sqlite'))
    migrateDatabase(db)
  })

  afterEach(() => {
    db?.$client.close()
    db = undefined

    if (dir) rmSync(dir, { recursive: true, force: true })

    dir = undefined
  })

  return {
    get db(): Db {
      return current()
    },
    createUser({
      id,
      name,
      image
    }: {
      id: string
      name: string
      image?: string
    }) {
      current()
        .insert(user)
        .values({ id, name, image, email: `${id}@example.test` })
        .run()
    }
  }
}
