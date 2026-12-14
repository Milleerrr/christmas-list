import { and, eq } from 'drizzle-orm'
import { createError } from 'h3'
import type { ClaimRole, Claimers } from '#shared/types/claim'
import { claim } from '../../../shared/db/schema'
import { groupClaimersByWishId } from '../groupClaimersByWishId'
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
