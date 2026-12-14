import { afterEach, describe, expect, test, vi } from 'vitest'
import createService from '../createService'
import { useTestDatabase } from '../../db/test-database'

const testDb = useTestDatabase()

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
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists } = createService({ db: testDb.db })

    await lists.create({ ownerId: 'ann', year: 2026 })

    await expect(
      lists.create({ ownerId: 'ann', year: 2026 })
    ).rejects.toMatchObject({ statusCode: 409 })
  })

  test('offers this year and next when nobody has a list', async () => {
    setToday('2026-12-10T12:00:00')
    const { lists } = createService({ db: testDb.db })

    await expect(lists.getAvailableChristmasYears()).resolves.toEqual([
      2026, 2027
    ])
  })

  test('moves on to the next pair of years at New Year', async () => {
    setToday('2027-01-01T12:00:00')
    const { lists } = createService({ db: testDb.db })

    await expect(lists.getAvailableChristmasYears()).resolves.toEqual([
      2027, 2028
    ])
  })

  test('offers every year with a list, plus this year and next, once each and in order', async () => {
    setToday('2026-12-10T12:00:00')
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })

    await lists.create({ ownerId: 'ann', year: 2030 })
    await lists.create({ ownerId: 'ann', year: 2025 })
    await lists.create({ ownerId: 'bob', year: 2025 })
    await lists.create({ ownerId: 'bob', year: 2026 })

    await expect(lists.getAvailableChristmasYears()).resolves.toEqual([
      2025, 2026, 2027, 2030
    ])
  })

  test('shows everyone with a list that year, the viewer first, by display name only', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    testDb.createUser({ id: 'cat', name: 'Cat' })
    testDb.createUser({ id: 'dan', name: 'Dan' })
    const { lists } = createService({ db: testDb.db })

    const cat = await lists.create({ ownerId: 'cat', year: 2026 })
    const ann = await lists.create({ ownerId: 'ann', year: 2026 })
    const bob = await lists.create({ ownerId: 'bob', year: 2026 })
    await lists.create({ ownerId: 'dan', year: 2027 })

    await expect(
      lists.getListSummariesForYear({ viewerId: 'bob', year: 2026 })
    ).resolves.toEqual([
      {
        id: bob.id,
        ownerName: 'Bob',
        mine: true,
        wishCount: 0,
        ownerImage: null
      },
      {
        id: ann.id,
        ownerName: 'Ann',
        mine: false,
        wishCount: 0,
        ownerImage: null
      },
      {
        id: cat.id,
        ownerName: 'Cat',
        mine: false,
        wishCount: 0,
        ownerImage: null
      }
    ])
  })

  test('leaves out the viewer when they have no list that year', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })

    const ann = await lists.create({ ownerId: 'ann', year: 2026 })
    await lists.create({ ownerId: 'bob', year: 2027 })

    await expect(
      lists.getListSummariesForYear({ viewerId: 'bob', year: 2026 })
    ).resolves.toEqual([
      {
        id: ann.id,
        ownerName: 'Ann',
        mine: false,
        wishCount: 0,
        ownerImage: null
      }
    ])
  })

  test('another user opens a list and sees its owner and every wish field', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create({ ownerId: 'ann', year: 2026 })
    const shoes = await wishes.add({
      userId: 'ann',
      listId: list.id,
      fields: {
        item: 'Running shoes',
        link: 'https://shop.example/shoes',
        cost: '£80',
        notes: 'The wide fit'
      }
    })
    const socks = await wishes.add({
      userId: 'ann',
      listId: list.id,
      fields: { item: 'Socks' }
    })

    await expect(
      lists.getListForViewer({ viewerId: 'bob', listId: list.id })
    ).resolves.toEqual({
      id: list.id,
      year: 2026,
      ownerName: 'Ann',
      mine: false,
      wishes: [
        { ...shoes, status: null, buyer: [], gifter: [] },
        { ...socks, status: null, buyer: [], gifter: [] }
      ]
    })
    await expect(
      lists.getListForViewer({ viewerId: 'ann', listId: list.id })
    ).resolves.toMatchObject({ mine: true, wishes: [shoes, socks] })
  })

  test('another user sees every claim and status, while the owner sees none of them', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    testDb.createUser({ id: 'cat', name: 'Cat' })
    const { claims, lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create({ ownerId: 'ann', year: 2026 })
    const shoes = await wishes.add({
      userId: 'ann',
      listId: list.id,
      fields: { item: 'Shoes' }
    })
    const socks = await wishes.add({
      userId: 'ann',
      listId: list.id,
      fields: { item: 'Socks' }
    })
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'buyer'
    })
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'gifter'
    })
    await wishes.setStatus({
      actingUserId: 'bob',
      wishId: shoes.id,
      status: 'purchased'
    })

    await expect(
      lists.getListForViewer({ viewerId: 'cat', listId: list.id })
    ).resolves.toMatchObject({
      mine: false,
      wishes: [
        {
          ...shoes,
          status: 'purchased',
          buyer: [{ id: 'bob', name: 'Bob', image: null }],
          gifter: [{ id: 'cat', name: 'Cat', image: null }]
        },
        { ...socks, status: null, buyer: [], gifter: [] }
      ]
    })
    await expect(
      lists.getListForViewer({ viewerId: 'ann', listId: list.id })
    ).resolves.toEqual({
      id: list.id,
      year: 2026,
      ownerName: 'Ann',
      mine: true,
      wishes: [shoes, socks]
    })
  })

  test('the people to pick claimers from are everyone except the list owner', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'cat', name: 'Cat' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })
    const list = await lists.create({ ownerId: 'ann', year: 2026 })

    await expect(lists.getEligibleClaimersForList(list.id)).resolves.toEqual([
      { id: 'bob', name: 'Bob', image: null },
      { id: 'cat', name: 'Cat', image: null }
    ])
  })

  test('the people of a list that does not exist is a 404', async () => {
    const { lists } = createService({ db: testDb.db })

    await expect(
      lists.getEligibleClaimersForList('nope')
    ).rejects.toMatchObject({ statusCode: 404 })
  })

  test('opening a list that does not exist is a 404', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists } = createService({ db: testDb.db })

    await expect(
      lists.getListForViewer({ viewerId: 'ann', listId: 'nope' })
    ).rejects.toMatchObject({ statusCode: 404 })
  })

  test('every home summary counts the wishes on that list for that year', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const ann = await lists.create({ ownerId: 'ann', year: 2026 })
    const bob = await lists.create({ ownerId: 'bob', year: 2026 })
    const annNextYear = await lists.create({ ownerId: 'ann', year: 2027 })
    await wishes.add({
      userId: 'ann',
      listId: ann.id,
      fields: { item: 'Socks' }
    })
    await wishes.add({
      userId: 'ann',
      listId: ann.id,
      fields: { item: 'Scarf' }
    })
    await wishes.add({
      userId: 'ann',
      listId: annNextYear.id,
      fields: { item: 'Hat' }
    })
    await wishes.add({
      userId: 'bob',
      listId: bob.id,
      fields: { item: 'Book' }
    })

    await expect(
      lists.getListSummariesForYear({ viewerId: 'ann', year: 2026 })
    ).resolves.toEqual([
      {
        id: ann.id,
        ownerName: 'Ann',
        mine: true,
        wishCount: 2,
        ownerImage: null
      },
      {
        id: bob.id,
        ownerName: 'Bob',
        mine: false,
        wishCount: 1,
        ownerImage: null
      }
    ])
  })

  test("a home summary carries the owner's picture when they have one", async () => {
    testDb.createUser({
      id: 'ann',
      name: 'Ann',
      image: 'https://images.example/ann.png'
    })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })
    const ann = await lists.create({ ownerId: 'ann', year: 2026 })
    const bob = await lists.create({ ownerId: 'bob', year: 2026 })

    await expect(
      lists.getListSummariesForYear({ viewerId: 'bob', year: 2026 })
    ).resolves.toEqual([
      {
        id: bob.id,
        ownerName: 'Bob',
        ownerImage: null,
        mine: true,
        wishCount: 0
      },
      {
        id: ann.id,
        ownerName: 'Ann',
        ownerImage: 'https://images.example/ann.png',
        mine: false,
        wishCount: 0
      }
    ])
  })
})
