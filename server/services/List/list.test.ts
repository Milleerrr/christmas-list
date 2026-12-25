import { afterEach, describe, expect, test, vi } from 'vitest'
import { testUsers, useTestDatabase } from '../useTestDatabase'

const testDb = useTestDatabase()
const { ann, bob, cat } = testUsers

/** Pins the clock to `iso`, faking only `Date` so the database is unaffected. */
function setToday(iso: string) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(iso))
}

afterEach(() => {
  vi.useRealTimers()
})

describe('lists', () => {
  test('rejects a second list for the same user and year', async () => {
    const { lists } = testDb.services

    await lists.create({ ownerId: ann.id, year: 2026 })

    await expect(
      lists.create({ ownerId: ann.id, year: 2026 })
    ).rejects.toMatchObject({ statusCode: 409 })
  })

  test('offers every year with a list, plus this year and next, once each and in order', async () => {
    setToday('2026-12-10T12:00:00')
    const { lists } = testDb.services

    await lists.create({ ownerId: ann.id, year: 2030 })
    await lists.create({ ownerId: ann.id, year: 2025 })
    await lists.create({ ownerId: bob.id, year: 2025 })
    await lists.create({ ownerId: bob.id, year: 2026 })

    await expect(lists.getAvailableChristmasYears()).resolves.toEqual([
      2025, 2026, 2027, 2030
    ])
  })

  test('allows this year, next year and years with a list, and refuses any other', async () => {
    setToday('2026-12-10T12:00:00')
    const { lists } = testDb.services
    await lists.create({ ownerId: ann.id, year: 2025 })

    for (const year of [2025, 2026, 2027])
      await expect(lists.ensureYearIsAvailable(year)).resolves.toBeUndefined()
    for (const year of [2024, 2028])
      await expect(lists.ensureYearIsAvailable(year)).rejects.toMatchObject({
        statusCode: 400
      })
  })

  test('summarises everyone with a list that year, viewer first, with wish counts and pictures', async () => {
    const { lists, wishes } = testDb.services

    const catList = await lists.create({ ownerId: cat.id, year: 2026 })
    const annList = await lists.create({ ownerId: ann.id, year: 2026 })
    const bobList = await lists.create({ ownerId: bob.id, year: 2026 })
    const annNextYear = await lists.create({ ownerId: ann.id, year: 2027 })

    await wishes.add({
      userId: ann.id,
      listId: annList.id,
      fields: { item: 'Socks' }
    })
    await wishes.add({
      userId: ann.id,
      listId: annList.id,
      fields: { item: 'Scarf' }
    })
    await wishes.add({
      userId: ann.id,
      listId: annNextYear.id,
      fields: { item: 'Hat' }
    })
    await wishes.add({
      userId: bob.id,
      listId: bobList.id,
      fields: { item: 'Book' }
    })

    await expect(
      lists.getListSummariesForYear({ viewerId: bob.id, year: 2026 })
    ).resolves.toEqual([
      {
        id: bobList.id,
        ownerName: bob.name,
        ownerImage: bob.image,
        mine: true,
        wishCount: 1
      },
      {
        id: annList.id,
        ownerName: ann.name,
        ownerImage: ann.image,
        mine: false,
        wishCount: 2
      },
      {
        id: catList.id,
        ownerName: cat.name,
        ownerImage: cat.image,
        mine: false,
        wishCount: 0
      }
    ])
  })

  test('another user sees every wish field, claim, and status, while the owner sees wishes only', async () => {
    const { claims, lists, wishes } = testDb.services
    const list = await lists.create({ ownerId: ann.id, year: 2026 })
    const shoes = await wishes.add({
      userId: ann.id,
      listId: list.id,
      fields: {
        item: 'Running shoes',
        link: 'https://shop.example/shoes',
        costInMinorUnits: 8000,
        costCurrency: 'GBP',
        notes: 'The wide fit'
      }
    })
    const socks = await wishes.add({
      userId: ann.id,
      listId: list.id,
      fields: { item: 'Socks' }
    })
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: bob.id,
      role: 'buyer'
    })
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: cat.id,
      role: 'gifter'
    })
    await wishes.setStatus({
      actingUserId: bob.id,
      wishId: shoes.id,
      status: 'purchased'
    })

    await expect(
      lists.getListForViewer({ viewerId: cat.id, listId: list.id })
    ).resolves.toEqual({
      id: list.id,
      year: 2026,
      ownerName: ann.name,
      mine: false,
      wishes: [
        { ...shoes, status: 'purchased', buyer: [bob], gifter: [cat] },
        { ...socks, status: null, buyer: [], gifter: [] }
      ]
    })
    await expect(
      lists.getListForViewer({ viewerId: ann.id, listId: list.id })
    ).resolves.toEqual({
      id: list.id,
      year: 2026,
      ownerName: ann.name,
      mine: true,
      wishes: [shoes, socks]
    })
  })

  test('the people to pick claimers from are everyone except the list owner', async () => {
    const { lists } = testDb.services
    const list = await lists.create({ ownerId: ann.id, year: 2026 })

    await expect(lists.getEligibleClaimersForList(list.id)).resolves.toEqual([
      bob,
      cat
    ])
  })

  test('reading or listing people for a list that does not exist is a 404', async () => {
    const { lists } = testDb.services

    await expect(
      lists.getListForViewer({ viewerId: ann.id, listId: 'nope' })
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(
      lists.getEligibleClaimersForList('nope')
    ).rejects.toMatchObject({ statusCode: 404 })
  })
})
