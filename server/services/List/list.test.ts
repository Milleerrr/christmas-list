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

    await lists.create('ann', 2026)

    await expect(lists.create('ann', 2026)).rejects.toMatchObject({ statusCode: 409 })
  })

  test('lets two users each have a list for the same year', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })

    await expect(lists.create('ann', 2026)).resolves.toMatchObject({ year: 2026 })
    await expect(lists.create('bob', 2026)).resolves.toMatchObject({ year: 2026 })
  })

  test('lets one user have a list in each of two years', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists } = createService({ db: testDb.db })

    await expect(lists.create('ann', 2026)).resolves.toMatchObject({ year: 2026 })
    await expect(lists.create('ann', 2027)).resolves.toMatchObject({ year: 2027 })
  })

  test('offers this year and next when nobody has a list', async () => {
    setToday('2026-12-10T12:00:00')
    const { lists } = createService({ db: testDb.db })

    await expect(lists.years()).resolves.toEqual([2026, 2027])
  })

  test('moves on to the next pair of years at New Year', async () => {
    setToday('2027-01-01T12:00:00')
    const { lists } = createService({ db: testDb.db })

    await expect(lists.years()).resolves.toEqual([2027, 2028])
  })

  test('offers every year with a list, plus this year and next, once each and in order', async () => {
    setToday('2026-12-10T12:00:00')
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })

    await lists.create('ann', 2030)
    await lists.create('ann', 2025)
    await lists.create('bob', 2025)
    await lists.create('bob', 2026)

    await expect(lists.years()).resolves.toEqual([2025, 2026, 2027, 2030])
  })

  test('shows everyone with a list that year, the viewer first, by display name only', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    testDb.createUser({ id: 'cat', name: 'Cat' })
    testDb.createUser({ id: 'dan', name: 'Dan' })
    const { lists } = createService({ db: testDb.db })

    const cat = await lists.create('cat', 2026)
    const ann = await lists.create('ann', 2026)
    const bob = await lists.create('bob', 2026)
    await lists.create('dan', 2027)

    await expect(lists.people('bob', 2026)).resolves.toEqual([
      { id: bob.id, ownerName: 'Bob', mine: true, wishCount: 0, ownerImage: null },
      { id: ann.id, ownerName: 'Ann', mine: false, wishCount: 0, ownerImage: null },
      { id: cat.id, ownerName: 'Cat', mine: false, wishCount: 0, ownerImage: null }
    ])
  })

  test('leaves out the viewer when they have no list that year', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })

    const ann = await lists.create('ann', 2026)
    await lists.create('bob', 2027)

    await expect(lists.people('bob', 2026)).resolves.toEqual([
      { id: ann.id, ownerName: 'Ann', mine: false, wishCount: 0, ownerImage: null }
    ])
  })

  test('another user opens a list and sees its owner and every wish field', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const shoes = await wishes.add('ann', list.id, {
      title: 'Running shoes',
      link: 'https://shop.example/shoes',
      size: 'UK 7',
      colour: 'Navy',
      quantity: '1 pair',
      notes: 'The wide fit'
    })
    const socks = await wishes.add('ann', list.id, { title: 'Socks' })

    await expect(lists.read('bob', list.id)).resolves.toEqual({
      id: list.id,
      year: 2026,
      ownerName: 'Ann',
      mine: false,
      wishes: [shoes, socks]
    })
    await expect(lists.read('ann', list.id)).resolves.toMatchObject({ mine: true, wishes: [shoes, socks] })
  })

  test('opening a list that does not exist is a 404', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists } = createService({ db: testDb.db })

    await expect(lists.read('ann', 'nope')).rejects.toMatchObject({ statusCode: 404 })
  })

  test('every home summary counts the wishes on that list for that year', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const ann = await lists.create('ann', 2026)
    const bob = await lists.create('bob', 2026)
    const annNextYear = await lists.create('ann', 2027)
    await wishes.add('ann', ann.id, { title: 'Socks' })
    await wishes.add('ann', ann.id, { title: 'Scarf' })
    await wishes.add('ann', annNextYear.id, { title: 'Hat' })
    await wishes.add('bob', bob.id, { title: 'Book' })

    await expect(lists.people('ann', 2026)).resolves.toEqual([
      { id: ann.id, ownerName: 'Ann', mine: true, wishCount: 2, ownerImage: null },
      { id: bob.id, ownerName: 'Bob', mine: false, wishCount: 1, ownerImage: null }
    ])
  })

  test('a home summary carries the owner\'s picture when they have one', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann', image: 'https://images.example/ann.png' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists } = createService({ db: testDb.db })
    const ann = await lists.create('ann', 2026)
    const bob = await lists.create('bob', 2026)

    await expect(lists.people('bob', 2026)).resolves.toEqual([
      { id: bob.id, ownerName: 'Bob', ownerImage: null, mine: true, wishCount: 0 },
      { id: ann.id, ownerName: 'Ann', ownerImage: 'https://images.example/ann.png', mine: false, wishCount: 0 }
    ])
  })
})
