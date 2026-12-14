import type { ClaimRole, Claimers } from '#shared/types/claim'
import type { UserSummary } from '#shared/types/user'

export type ClaimWithUser = {
  wishId: string
  role: ClaimRole
  user: UserSummary
}

export function groupClaimersByWishId(
  wishIds: string[],
  claims: ClaimWithUser[]
): Map<string, Claimers> {
  const groupedClaimersByWishId = claims.reduce(
    (groupedClaimersByWishId, { wishId, role, user }) => {
      groupedClaimersByWishId.get(wishId)?.[role].push(user)
      return groupedClaimersByWishId
    },
    new Map(
      wishIds.map((wishId): [string, Claimers] => [
        wishId,
        { buyer: [], gifter: [] }
      ])
    )
  )

  return groupedClaimersByWishId
}
