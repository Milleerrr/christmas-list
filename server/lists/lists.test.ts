import { describe, expect, test } from 'vitest'
import { createLists, UnknownUserError } from './index'
import { useTestDatabase } from '../db/test-database'

const testDb = useTestDatabase()

describe('lists module', () => {
  test('knows a user by id and returns their display name', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const lists = createLists(testDb.db)

    await expect(lists.viewer('ann')).resolves.toEqual({ id: 'ann', displayName: 'Ann' })
  })

  test('refuses a user id it does not know', async () => {
    const lists = createLists(testDb.db)

    await expect(lists.viewer('nobody')).rejects.toBeInstanceOf(UnknownUserError)
  })
})
