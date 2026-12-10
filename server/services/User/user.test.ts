import { describe, expect, test } from 'vitest'
import createService from '../createService'
import { useTestDatabase } from '../../db/test-database'

const testDb = useTestDatabase()

describe('users', () => {
  test('knows a user by id and returns their display name', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { users } = createService({ db: testDb.db })

    await expect(users.viewer('ann')).resolves.toEqual({ id: 'ann', displayName: 'Ann' })
  })

  test('refuses a user id it does not know', async () => {
    const { users } = createService({ db: testDb.db })

    await expect(users.viewer('nobody')).rejects.toMatchObject({ statusCode: 404 })
  })
})
