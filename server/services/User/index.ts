import type { UserSummary } from '#shared/types/user'
import { Service } from '../Service'

export class UserService extends Service {
  async getUsersByIds(userIds: string[]): Promise<UserSummary[]> {
    if (userIds.length === 0) return []

    return this.db.query.user.findMany({
      columns: { id: true, name: true, image: true },
      where: { id: { in: userIds } }
    })
  }

  async getUsersExcludingListOwner(
    listOwnerId: string
  ): Promise<UserSummary[]> {
    return this.db.query.user.findMany({
      columns: { id: true, name: true, image: true },
      where: { id: { ne: listOwnerId } },
      orderBy: { name: 'asc' }
    })
  }
}
