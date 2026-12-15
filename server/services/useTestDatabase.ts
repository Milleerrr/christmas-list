import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach } from 'vitest'
import type { UserSummary } from '#shared/types/user'
import { user } from '../../shared/db/schema'
import { migrateDatabase, openDatabase, type Db } from '../utils/db'
import createService from './createService'
import type Services from '.'

export const testUsers = {
  ann: { id: 'ann', name: 'Ann', image: 'https://images.example/ann.png' },
  bob: { id: 'bob', name: 'Bob', image: null },
  cat: { id: 'cat', name: 'Cat', image: null }
} satisfies Record<string, UserSummary>

/**
 * Gives each test a fresh, migrated SQLite file on disk with seeded test users.
 * Users are created by id; nothing signs in.
 */
export function useTestDatabase() {
  let dir: string | undefined
  let db: Db | undefined
  let services: Services | undefined

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'christmas-list-test-'))
    db = openDatabase(join(dir, 'test.sqlite'))
    migrateDatabase(db)
    services = createService({ db })

    db.insert(user)
      .values(
        Object.values(testUsers).map(testUser => ({
          ...testUser,
          email: `${testUser.id}@example.test`
        }))
      )
      .run()
  })

  afterEach(() => {
    db?.$client.close()
    db = undefined
    services = undefined

    if (dir) rmSync(dir, { recursive: true, force: true })

    dir = undefined
  })

  return {
    get services(): Services {
      if (!services)
        throw new Error('The test database is only available inside a test')
      return services
    }
  }
}
