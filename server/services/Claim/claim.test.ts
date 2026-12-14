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
  const shoes = await services.wishes.add({
    userId: 'ann',
    listId: list.id,
    fields: { item: 'Shoes' }
  })
  const claimsOn = async (wishId: string) => {
    const read = await services.lists.getListForViewer({
      viewerId: 'bob',
      listId: list.id
    })
    const { status, buyer, gifter } = read.mine
      ? { status: null, buyer: [], gifter: [] }
      : read.wishes.find(found => found.id === wishId)!
    return { status, buyer, gifter }
  }
  return { ...services, list, shoes, claimsOn }
}

describe('claims', () => {
  test('a user claims for themselves and someone else, in either role, kept in the order added', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()

    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'buyer'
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
      claimerId: 'bob',
      role: 'gifter'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat, bob],
      gifter: [bob]
    })
  })

  test('two people adding claimers at once both keep theirs', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()

    await Promise.all([
      claims.add({
        actingUserId: 'bob',
        wishIds: [shoes.id],
        claimerId: 'bob',
        role: 'buyer'
      }),
      claims.add({
        actingUserId: 'cat',
        wishIds: [shoes.id],
        claimerId: 'cat',
        role: 'buyer'
      })
    ])

    const { buyer } = await claimsOn(shoes.id)
    expect(buyer.map(person => person.id).sort()).toEqual(['bob', 'cat'])
  })

  test('adding an existing claimer does nothing', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()

    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'buyer'
    })
    await claims.add({
      actingUserId: 'cat',
      wishIds: [shoes.id, shoes.id],
      claimerId: 'cat',
      role: 'buyer'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat],
      gifter: []
    })
  })

  test('removing a claimer removes only them, and only from that role', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()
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
      role: 'buyer'
    })
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'gifter'
    })

    await claims.remove({
      actingUserId: 'cat',
      wishId: shoes.id,
      claimerId: 'bob',
      role: 'buyer'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat],
      gifter: [bob]
    })
  })

  test('removing the last claimer leaves the wish unclaimed, and removing a non-claimer does nothing', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'buyer'
    })

    await claims.remove({
      actingUserId: 'bob',
      wishId: shoes.id,
      claimerId: 'bob',
      role: 'buyer'
    })
    await claims.remove({
      actingUserId: 'bob',
      wishId: shoes.id,
      claimerId: 'cat',
      role: 'buyer'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [],
      gifter: []
    })
  })

  test('deleting a user removes their claims', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'buyer'
    })
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'gifter'
    })

    testDb.db.$client.prepare('delete from user where id = ?').run('cat')

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [],
      gifter: [bob]
    })
  })

  test("the list owner can't be added as a claimer", async () => {
    const { claims, shoes } = await annWithAWish()

    await expect(
      claims.add({
        actingUserId: 'bob',
        wishIds: [shoes.id],
        claimerId: 'ann',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
  })

  test("the list owner can't add or remove claimers", async () => {
    const { claims, shoes } = await annWithAWish()
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'buyer'
    })

    await expect(
      claims.add({
        actingUserId: 'ann',
        wishIds: [shoes.id],
        claimerId: 'cat',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
    await expect(
      claims.remove({
        actingUserId: 'ann',
        wishId: shoes.id,
        claimerId: 'bob',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
  })

  test('claiming for an unknown user or wish is a 404', async () => {
    const { claims, shoes } = await annWithAWish()

    await expect(
      claims.add({
        actingUserId: 'bob',
        wishIds: [shoes.id],
        claimerId: 'nobody',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(
      claims.add({
        actingUserId: 'bob',
        wishIds: [shoes.id, crypto.randomUUID()],
        claimerId: 'bob',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(
      claims.remove({
        actingUserId: 'bob',
        wishId: crypto.randomUUID(),
        claimerId: 'bob',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
  })

  test('claiming several wishes adds the user to every one and leaves other claimers in place', async () => {
    const { claims, wishes, list, shoes, claimsOn } = await annWithAWish()
    const scarf = await wishes.add({
      userId: 'ann',
      listId: list.id,
      fields: { item: 'Scarf' }
    })
    await claims.add({
      actingUserId: 'cat',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'buyer'
    })

    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id, scarf.id],
      claimerId: 'bob',
      role: 'buyer'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat, bob],
      gifter: []
    })
    await expect(claimsOn(scarf.id)).resolves.toEqual({
      status: null,
      buyer: [bob],
      gifter: []
    })
  })

  test("the owner's reads never carry claimers", async () => {
    const { claims, wishes, lists, list, shoes } = await annWithAWish()
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'bob',
      role: 'buyer'
    })

    await expect(wishes.getWishesForList(list.id)).resolves.toEqual([shoes])
    await expect(
      lists.getListForViewer({ viewerId: 'ann', listId: list.id })
    ).resolves.toMatchObject({ wishes: [shoes] })
  })

  test('a claimer sets and clears the status, and changing claimers keeps it', async () => {
    const { claims, wishes, shoes, claimsOn } = await annWithAWish()

    await wishes.setStatus({
      actingUserId: 'bob',
      wishId: shoes.id,
      status: 'purchased'
    })
    await claims.add({
      actingUserId: 'bob',
      wishIds: [shoes.id],
      claimerId: 'cat',
      role: 'buyer'
    })
    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: 'purchased',
      buyer: [cat],
      gifter: []
    })

    await wishes.setStatus({
      actingUserId: 'cat',
      wishId: shoes.id,
      status: null
    })
    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat],
      gifter: []
    })
  })

  test("the list owner can't set the status", async () => {
    const { wishes, shoes } = await annWithAWish()

    await expect(
      wishes.setStatus({
        actingUserId: 'ann',
        wishId: shoes.id,
        status: 'delivered'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
  })
})
