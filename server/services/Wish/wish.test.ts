import { describe, expect, test } from 'vitest'
import createService from '../createService'
import { useTestDatabase } from '../../db/test-database'

const testDb = useTestDatabase()

const noDetails = { link: null, size: null, colour: null, quantity: null, notes: null }

describe('wishes', () => {
  test('the owner adds a wish with only a title', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)

    const added = await wishes.add('ann', list.id, { title: 'Wool socks' })

    expect(added).toEqual({ id: added.id, title: 'Wool socks', ...noDetails })
    await expect(lists.read('ann', list.id)).resolves.toMatchObject({ wishes: [added] })
  })

  test('the owner adds a wish with every optional field', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const fields = {
      title: 'Running shoes',
      link: 'https://shop.example/shoes',
      size: 'UK 7',
      colour: 'Navy',
      quantity: '1 pair',
      notes: 'The wide fit'
    }

    const added = await wishes.add('ann', list.id, fields)

    expect(added).toEqual({ id: added.id, ...fields })
    await expect(lists.read('ann', list.id)).resolves.toMatchObject({ wishes: [added] })
  })

  test('stores quantity exactly as entered, never as a number', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)

    await wishes.add('ann', list.id, { title: 'Socks', quantity: '2 pairs' })
    await wishes.add('ann', list.id, { title: 'Pens', quantity: '03' })
    await wishes.add('ann', list.id, { title: 'Mugs', quantity: 'a few' })

    const { wishes: read } = await lists.read('ann', list.id)
    expect(read.map(w => w.quantity)).toEqual(['2 pairs', '03', 'a few'])
  })

  test('the owner edits every field of a wish', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const { id } = await wishes.add('ann', list.id, { title: 'Shoes', link: 'https://old.example', size: 'UK 6' })
    const fields = {
      title: 'Running shoes',
      link: 'https://new.example/shoes',
      size: 'UK 7',
      colour: 'Navy',
      quantity: '1 pair',
      notes: 'The wide fit'
    }

    await expect(wishes.edit('ann', id, fields)).resolves.toEqual({ id, ...fields })
    await expect(lists.read('ann', list.id)).resolves.toMatchObject({ wishes: [{ id, ...fields }] })
  })

  test('an edit changes only the fields it names, and can clear one', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const { id } = await wishes.add('ann', list.id, { title: 'Shoes', size: 'UK 6', colour: 'Red' })

    await wishes.edit('ann', id, { size: 'UK 7', colour: null })

    await expect(lists.read('ann', list.id)).resolves.toMatchObject({
      wishes: [{ id, title: 'Shoes', ...noDetails, size: 'UK 7' }]
    })
  })

  test('wishes come back in the order they were added, including after edits', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const first = await wishes.add('ann', list.id, { title: 'First' })
    await wishes.add('ann', list.id, { title: 'Second' })
    await wishes.add('ann', list.id, { title: 'Third' })

    await wishes.edit('ann', first.id, { title: 'First, edited' })

    const { wishes: read } = await lists.read('ann', list.id)
    expect(read.map(w => w.title)).toEqual(['First, edited', 'Second', 'Third'])
  })

  test('a non-owner cannot edit a wish', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)
    const { id } = await wishes.add('ann', list.id, { title: 'Socks' })

    await expect(wishes.edit('bob', id, { title: 'Bob was here' })).rejects.toMatchObject({ statusCode: 403 })
    await expect(lists.read('bob', list.id)).resolves.toMatchObject({ wishes: [{ id, title: 'Socks' }] })
  })

  test('a non-owner cannot add a wish to someone else\'s list', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    testDb.createUser({ id: 'bob', name: 'Bob' })
    const { lists, wishes } = createService({ db: testDb.db })
    const list = await lists.create('ann', 2026)

    await expect(wishes.add('bob', list.id, { title: 'Socks' })).rejects.toMatchObject({ statusCode: 403 })
    await expect(lists.read('ann', list.id)).resolves.toMatchObject({ wishes: [] })
  })

  test('editing a wish that does not exist is a 404', async () => {
    testDb.createUser({ id: 'ann', name: 'Ann' })
    const { wishes } = createService({ db: testDb.db })

    await expect(wishes.edit('ann', 'nope', { title: 'Socks' })).rejects.toMatchObject({ statusCode: 404 })
  })
})
