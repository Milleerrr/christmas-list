import { describe, expect, test } from 'vitest'
import { testUsers, useTestDatabase } from '../useTestDatabase'

const testDb = useTestDatabase()
const { ann, bob, cat } = testUsers

async function annWithAWish() {
  const { services } = testDb
  const list = await services.lists.create({ ownerId: ann.id, year: 2026 })
  const shoes = await services.wishes.add({
    userId: ann.id,
    listId: list.id,
    fields: { item: 'Shoes' }
  })
  const claimsOn = async (wishId: string) => {
    const read = await services.lists.getListForViewer({
      viewerId: bob.id,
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
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: cat.id,
      role: 'buyer'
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
      claimerId: bob.id,
      role: 'gifter'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat, bob],
      gifter: [bob]
    })
  })

  test('claiming several wishes adds the user to every one, ignores duplicates, and leaves other claimers in place', async () => {
    const { claims, wishes, list, shoes, claimsOn } = await annWithAWish()
    const scarf = await wishes.add({
      userId: ann.id,
      listId: list.id,
      fields: { item: 'Scarf' }
    })
    await claims.add({
      actingUserId: cat.id,
      wishIds: [shoes.id],
      claimerId: cat.id,
      role: 'buyer'
    })

    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id, scarf.id, scarf.id],
      claimerId: bob.id,
      role: 'buyer'
    })
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: cat.id,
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

  test('removing a claimer removes only them from that role, and removing a non-claimer does nothing', async () => {
    const { claims, shoes, claimsOn } = await annWithAWish()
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
      role: 'buyer'
    })
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: bob.id,
      role: 'gifter'
    })

    await claims.remove({
      actingUserId: cat.id,
      wishId: shoes.id,
      claimerId: bob.id,
      role: 'buyer'
    })
    await claims.remove({
      actingUserId: cat.id,
      wishId: shoes.id,
      claimerId: bob.id,
      role: 'buyer'
    })

    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat],
      gifter: [bob]
    })
  })

  test("the list owner can't be added as a claimer, change claimers, or set the status", async () => {
    const { claims, wishes, shoes } = await annWithAWish()
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: bob.id,
      role: 'buyer'
    })

    await expect(
      claims.add({
        actingUserId: bob.id,
        wishIds: [shoes.id],
        claimerId: ann.id,
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
    await expect(
      claims.add({
        actingUserId: ann.id,
        wishIds: [shoes.id],
        claimerId: cat.id,
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
    await expect(
      claims.remove({
        actingUserId: ann.id,
        wishId: shoes.id,
        claimerId: bob.id,
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
    await expect(
      wishes.setStatus({
        actingUserId: ann.id,
        wishId: shoes.id,
        status: 'delivered'
      })
    ).rejects.toMatchObject({ statusCode: 403 })
  })

  test('claiming for an unknown user or wish is a 404', async () => {
    const { claims, shoes } = await annWithAWish()

    await expect(
      claims.add({
        actingUserId: bob.id,
        wishIds: [shoes.id],
        claimerId: 'nobody',
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(
      claims.add({
        actingUserId: bob.id,
        wishIds: [shoes.id, crypto.randomUUID()],
        claimerId: bob.id,
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(
      claims.remove({
        actingUserId: bob.id,
        wishId: crypto.randomUUID(),
        claimerId: bob.id,
        role: 'buyer'
      })
    ).rejects.toMatchObject({ statusCode: 404 })
  })

  test('a claimer sets and clears the status, and changing claimers keeps it', async () => {
    const { claims, wishes, shoes, claimsOn } = await annWithAWish()

    await wishes.setStatus({
      actingUserId: bob.id,
      wishId: shoes.id,
      status: 'purchased'
    })
    await claims.add({
      actingUserId: bob.id,
      wishIds: [shoes.id],
      claimerId: cat.id,
      role: 'buyer'
    })
    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: 'purchased',
      buyer: [cat],
      gifter: []
    })

    await wishes.setStatus({
      actingUserId: cat.id,
      wishId: shoes.id,
      status: null
    })
    await expect(claimsOn(shoes.id)).resolves.toEqual({
      status: null,
      buyer: [cat],
      gifter: []
    })
  })
})
