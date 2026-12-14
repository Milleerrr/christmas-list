import { createError } from 'h3'
import type { UserSummary, Viewer } from '#shared/types/user'
import { Service } from '../Service'

export class UserService extends Service {
  async getViewerById(userId: string): Promise<Viewer> {
    const viewer = await this.db.query.user.findFirst({
      columns: { id: true, name: true, image: true, email: true },
      where: { id: userId }
    })

    if (!viewer)
      throw createError({ status: 404, message: `Unknown user: ${userId}` })

    return viewer
  }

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
