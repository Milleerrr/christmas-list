import { asc, eq, inArray, sql } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimStatus } from '#shared/types/claim'
import type { Wish, WishFields, WishWithClaims } from '#shared/types/wish'
import { wish } from '../../../shared/db/schema'
import { Service } from '../Service'

const wishColumnsToReturn = {
  id: wish.id,
  item: wish.item,
  link: wish.link,
  costInMinorUnits: wish.costInMinorUnits,
  costCurrency: wish.costCurrency,
  notes: wish.notes
}

export class WishService extends Service {
  async add({
    userId,
    listId,
    fields
  }: {
    userId: string
    listId: string
    fields: Pick<WishFields, 'item'> & Partial<WishFields>
  }): Promise<Wish> {
    await this.services.lists.requireListOwner({ userId, listId })

    const [createdWish] = await this.db
      .insert(wish)
      .values({
        listId,
        ...fields,
        position: sql`(select coalesce(max(${wish.position}), 0) + 1 from ${wish} where ${wish.listId} = ${listId})`
      })
      .returning(wishColumnsToReturn)

    return createdWish!
  }

  async edit({
    userId,
    wishId,
    changes
  }: {
    userId: string
    wishId: string
    changes: Partial<WishFields>
  }): Promise<Wish> {
    const [listId] = await this.getListIdsForWishes([wishId])
    await this.services.lists.requireListOwner({ userId, listId: listId! })

    if (Object.keys(changes).length === 0) return await this.getWishById(wishId)

    const [updatedWish] = await this.db
      .update(wish)
      .set(changes)
      .where(eq(wish.id, wishId))
      .returning(wishColumnsToReturn)

    return updatedWish!
  }

  async getWishesForList(listId: string): Promise<Wish[]> {
    return this.db
      .select(wishColumnsToReturn)
      .from(wish)
      .where(eq(wish.listId, listId))
      .orderBy(asc(wish.position))
  }

  async getWishesWithClaimsForList(listId: string): Promise<WishWithClaims[]> {
    const wishes = await this.db
      .select({ ...wishColumnsToReturn, status: wish.status })
      .from(wish)
      .where(eq(wish.listId, listId))
      .orderBy(asc(wish.position))

    const claimersByWishId = await this.services.claims.getClaimersByWishId(
      wishes.map(wish => wish.id)
    )

    return wishes.map(wish => ({ ...wish, ...claimersByWishId.get(wish.id)! }))
  }

  async setStatus({
    actingUserId,
    wishId,
    status
  }: {
    actingUserId: string
    wishId: string
    status: ClaimStatus | null
  }): Promise<void> {
    await this.services.lists.ensureUsersDoNotOwnLists({
      userIds: [actingUserId],
      listIds: await this.getListIdsForWishes([wishId])
    })

    await this.db.update(wish).set({ status }).where(eq(wish.id, wishId))
  }

  async getListIdsForWishes(wishIds: string[]): Promise<string[]> {
    const uniqueWishIds = [...new Set(wishIds)]
    const wishes = await this.db
      .select({ listId: wish.listId })
      .from(wish)
      .where(inArray(wish.id, uniqueWishIds))

    if (wishes.length !== uniqueWishIds.length)
      throw createError({ status: 404, message: 'Unknown wish' })

    return [...new Set(wishes.map(wish => wish.listId))]
  }

  private async getWishById(wishId: string): Promise<Wish> {
    const [foundWish] = await this.db
      .select(wishColumnsToReturn)
      .from(wish)
      .where(eq(wish.id, wishId))
    if (!foundWish) throw createError({ status: 404, message: 'Unknown wish' })
    return foundWish
  }
}
