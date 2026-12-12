import { describe, expect, test } from 'vitest'
import createService from '../createService'
import { useTestDatabase } from '../../db/test-database'

const testDb = useTestDatabase()

const bob = { id: 'bob', name: 'Bob', image: null }
const cat = { id: 'cat', name: 'Cat', image: null }

async function annWithAWish() {
  testDb.createUser({ id: 'ann', name: 'Ann' })
  testDb.createUser({ id: 'bob', name: 'Bob' })
  testDb.createUser({ id: 'cat', name: 'Cat' })
  const services = createService({ db: testDb.db })
  const list = await services.lists.create({ ownerId: 'ann', year: 2026 })
  const shoes = await services.wishes.add({ userId: 'ann', listId: list.id, fields: { item: 'Shoes' } })
  return { ...services, list, shoes }
}

describe('claimers', () => {
  test('deleting a user removes their claims', async () => {
    const { wishes, lists, list, shoes } = await annWithAWish()
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['cat'] })
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'gifter', userIds: ['bob'] })

    testDb.db.$client.prepare('delete from user where id = ?').run('cat')

    await expect(lists.read({ viewerId: 'bob', listId: list.id })).resolves.toMatchObject({
      wishes: [{ id: shoes.id, buyer: [], gifter: [bob] }]
    })
  })

  test('a user claims for themselves and someone else, in either role, kept in the order added', async () => {
    const { wishes, shoes } = await annWithAWish()

    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['cat'] })
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob', 'cat'] })
    const claimers = await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'gifter', userIds: ['bob'] })

    expect(claimers).toEqual({ status: null, buyer: [cat, bob], gifter: [bob] })
  })

  test('setting the same claimers again does nothing', async () => {
    const { wishes, shoes } = await annWithAWish()

    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['cat'] })
    const claimers = await wishes.setClaimers({ actorId: 'cat', wishId: shoes.id, role: 'buyer', userIds: ['cat', 'cat'] })

    expect(claimers).toEqual({ status: null, buyer: [cat], gifter: [] })
  })

  test('leaving someone out removes only them, and only from that role', async () => {
    const { wishes, shoes } = await annWithAWish()
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob', 'cat'] })
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'gifter', userIds: ['bob'] })

    const claimers = await wishes.setClaimers({ actorId: 'cat', wishId: shoes.id, role: 'buyer', userIds: ['cat'] })

    expect(claimers).toEqual({ status: null, buyer: [cat], gifter: [bob] })
  })

  test('setting no claimers leaves the wish unclaimed in that role', async () => {
    const { wishes, shoes } = await annWithAWish()
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob'] })

    const claimers = await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: [] })

    expect(claimers).toEqual({ status: null, buyer: [], gifter: [] })
  })

  test('the list owner can\'t be added as a claimer', async () => {
    const { wishes, shoes } = await annWithAWish()

    await expect(wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob', 'ann'] })).rejects.toMatchObject({ statusCode: 403 })
  })

  test('the list owner can\'t change claimers', async () => {
    const { wishes, shoes } = await annWithAWish()
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob'] })

    await expect(wishes.setClaimers({ actorId: 'ann', wishId: shoes.id, role: 'buyer', userIds: ['bob', 'cat'] })).rejects.toMatchObject({ statusCode: 403 })
    await expect(wishes.setClaimers({ actorId: 'ann', wishId: shoes.id, role: 'buyer', userIds: [] })).rejects.toMatchObject({ statusCode: 403 })
    await expect(wishes.claimForMe({ userId: 'ann', wishIds: [shoes.id], role: 'buyer' })).rejects.toMatchObject({ statusCode: 403 })
  })

  test('claiming for an unknown user or wish is a 404', async () => {
    const { wishes, shoes } = await annWithAWish()

    await expect(wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob', 'nobody'] })).rejects.toMatchObject({ statusCode: 404 })
    await expect(wishes.setClaimers({ actorId: 'bob', wishId: crypto.randomUUID(), role: 'buyer', userIds: ['bob'] })).rejects.toMatchObject({ statusCode: 404 })
  })

  test('claim for me adds the caller to every wish and leaves other claimers in place', async () => {
    const { wishes, lists, list, shoes } = await annWithAWish()
    const scarf = await wishes.add({ userId: 'ann', listId: list.id, fields: { item: 'Scarf' } })
    await wishes.setClaimers({ actorId: 'cat', wishId: shoes.id, role: 'buyer', userIds: ['cat', 'bob'] })

    await wishes.claimForMe({ userId: 'bob', wishIds: [shoes.id, scarf.id], role: 'buyer' })

    await expect(lists.read({ viewerId: 'cat', listId: list.id })).resolves.toMatchObject({
      wishes: [
        { id: shoes.id, status: null, buyer: [cat, bob], gifter: [] },
        { id: scarf.id, status: null, buyer: [bob], gifter: [] }
      ]
    })
  })

  test('the owner\'s reads never carry claimers', async () => {
    const { wishes, lists, list, shoes } = await annWithAWish()
    await wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['bob'] })

    const [read] = await wishes.forList(list.id)
    expect(read).toEqual(shoes)
    expect(read).not.toHaveProperty('buyerIds')
    expect(read).not.toHaveProperty('status')
    await expect(lists.read({ viewerId: 'ann', listId: list.id })).resolves.toMatchObject({ wishes: [shoes] })
  })

  test('a claimer sets and clears the status, and changing claimers keeps it', async () => {
    const { wishes, shoes } = await annWithAWish()

    await expect(wishes.setStatus({ actorId: 'bob', wishId: shoes.id, status: 'purchased' })).resolves.toEqual({ status: 'purchased', buyer: [], gifter: [] })
    await expect(wishes.setClaimers({ actorId: 'bob', wishId: shoes.id, role: 'buyer', userIds: ['cat'] })).resolves.toEqual({ status: 'purchased', buyer: [cat], gifter: [] })
    await expect(wishes.setStatus({ actorId: 'cat', wishId: shoes.id, status: null })).resolves.toEqual({ status: null, buyer: [cat], gifter: [] })
  })

  test('the list owner can\'t set the status', async () => {
    const { wishes, shoes } = await annWithAWish()

    await expect(wishes.setStatus({ actorId: 'ann', wishId: shoes.id, status: 'delivered' })).rejects.toMatchObject({ statusCode: 403 })
  })
})
