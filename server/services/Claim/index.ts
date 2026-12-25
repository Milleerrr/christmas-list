import { and, eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimRole, Claimers } from '#shared/types/claim'
import type { ClaimedWish } from '#shared/types/wish'
import { claim } from '../../../shared/db/schema'
import { groupClaimersByWishId } from './groupClaimersByWishId'
import { Service } from '../Service'

export class ClaimService extends Service {
  async add({
    actingUserId,
    wishIds,
    claimerId,
    role
  }: {
    actingUserId: string
    wishIds: string[]
    claimerId: string
    role: ClaimRole
  }): Promise<void> {
    await this.validateClaimChange({
      actingUserId,
      wishIds,
      claimerIds: [claimerId]
    })

    await this.db
      .insert(claim)
      .values(
        [...new Set(wishIds)].map(wishId => ({
          wishId,
          userId: claimerId,
          role
        }))
      )
      .onConflictDoNothing()
  }

  async remove({
    actingUserId,
    wishId,
    claimerId,
    role
  }: {
    actingUserId: string
    wishId: string
    claimerId: string
    role: ClaimRole
  }): Promise<void> {
    await this.validateClaimChange({
      actingUserId,
      wishIds: [wishId],
      claimerIds: []
    })

    await this.db
      .delete(claim)
      .where(
        and(
          eq(claim.wishId, wishId),
          eq(claim.userId, claimerId),
          eq(claim.role, role)
        )
      )
  }

  async getClaimersByWishId(wishIds: string[]): Promise<Map<string, Claimers>> {
    if (wishIds.length === 0) return groupClaimersByWishId(wishIds, [])

    const claims = await this.db.query.claim.findMany({
      columns: { wishId: true, role: true },
      where: { wishId: { in: wishIds } },
      orderBy: { id: 'asc' },
      with: { user: { columns: { id: true, name: true, image: true } } }
    })

    return groupClaimersByWishId(wishIds, claims)
  }

  async getClaimedWishesForYear({
    userId,
    year
  }: {
    userId: string
    year: number
  }): Promise<ClaimedWish[]> {
    const claimedWishes = await this.db.query.wish.findMany({
      columns: {
        id: true,
        item: true,
        costInMinorUnits: true,
        costCurrency: true,
        status: true
      },
      where: { claims: { userId }, list: { year } },
      orderBy: { listId: 'asc', position: 'asc' },
      with: {
        claims: {
          columns: { role: true },
          where: { userId },
          orderBy: { role: 'asc' }
        },
        list: {
          columns: { id: true },
          with: { owner: { columns: { name: true } } }
        }
      }
    })

    const claimersByWishId = await this.getClaimersByWishId(
      claimedWishes.map(wish => wish.id)
    )

    return claimedWishes
      .map(wish => ({
        ...wish,
        buyerCount: claimersByWishId.get(wish.id)!.buyer.length
      }))
      .sort((a, b) => a.list.owner.name.localeCompare(b.list.owner.name))
  }

  private async validateClaimChange({
    actingUserId,
    wishIds,
    claimerIds
  }: {
    actingUserId: string
    wishIds: string[]
    claimerIds: string[]
  }): Promise<void> {
    const listIds = await this.services.wishes.getListIdsForWishes(wishIds)
    await this.services.lists.ensureUsersDoNotOwnLists({
      userIds: [actingUserId, ...claimerIds],
      listIds
    })

    const existingUsers = await this.services.users.getUsersByIds(claimerIds)
    if (existingUsers.length !== claimerIds.length)
      throw createError({ status: 404, message: 'Unknown user' })
  }
}
