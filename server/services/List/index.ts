import { createError } from 'h3'
import type { CreatedList, ListSummary, ListView } from '#shared/types/list'
import type { UserSummary } from '#shared/types/user'
import { list } from '../../../shared/db/schema'
import { buildSortedListSummaries } from './buildSortedListSummaries'
import { combineAndSortChristmasYears } from './combineAndSortChristmasYears'
import { Service } from '../Service'

export class ListService extends Service {
  async create({
    ownerId,
    year
  }: {
    ownerId: string
    year: number
  }): Promise<CreatedList> {
    const [createdList] = await this.db
      .insert(list)
      .values({ ownerId, year })
      .onConflictDoNothing({ target: [list.ownerId, list.year] })
      .returning({ id: list.id, year: list.year })

    if (!createdList)
      throw createError({
        status: 409,
        message: `You already have a list for ${year}`
      })

    return createdList
  }

  async getListOwnerId(listId: string): Promise<string> {
    const foundList = await this.db.query.list.findFirst({
      columns: { ownerId: true },
      where: { id: listId }
    })

    if (!foundList) throw createError({ status: 404, message: 'Unknown list' })

    return foundList.ownerId
  }

  async requireListOwner({
    userId,
    listId
  }: {
    userId: string
    listId: string
  }): Promise<void> {
    if ((await this.getListOwnerId(listId)) !== userId)
      throw createError({
        status: 403,
        message: 'Only the list owner can do that'
      })
  }

  async ensureUsersDoNotOwnLists({
    userIds,
    listIds
  }: {
    userIds: string[]
    listIds: string[]
  }): Promise<void> {
    const uniqueListIds = [...new Set(listIds)]
    const listOwners = await this.db.query.list.findMany({
      columns: { ownerId: true },
      where: { id: { in: uniqueListIds } }
    })

    if (listOwners.length !== uniqueListIds.length)
      throw createError({ status: 404, message: 'Unknown list' })
    if (listOwners.some(listOwner => userIds.includes(listOwner.ownerId)))
      throw createError({
        status: 403,
        message: "The list owner can't do that"
      })
  }

  async getListForViewer({
    viewerId,
    listId
  }: {
    viewerId: string
    listId: string
  }): Promise<ListView> {
    const { id, year, ownerId } = await this.getListById(listId)
    const [owner] = await this.services.users.getUsersByIds([ownerId])

    if (!owner) throw createError({ status: 404, message: 'Unknown list' })

    const listDetails = { id, year, ownerName: owner.name }
    const isListOwner = ownerId === viewerId

    if (isListOwner)
      return {
        ...listDetails,
        mine: true,
        wishes: await this.services.wishes.getWishesForList(id)
      }

    return {
      ...listDetails,
      mine: false,
      wishes: await this.services.wishes.getWishesWithClaimsForList(id)
    }
  }

  async getEligibleClaimersForList(listId: string): Promise<UserSummary[]> {
    return this.services.users.getUsersExcludingListOwner(
      await this.getListOwnerId(listId)
    )
  }

  private async getListById(listId: string) {
    const foundList = await this.db.query.list.findFirst({
      columns: { id: true, year: true, ownerId: true },
      where: { id: listId }
    })

    if (!foundList) throw createError({ status: 404, message: 'Unknown list' })

    return foundList
  }

  async getAvailableChristmasYears(): Promise<number[]> {
    const listYears = await this.db
      .selectDistinct({ year: list.year })
      .from(list)

    return combineAndSortChristmasYears(listYears.map(row => row.year))
  }

  async ensureYearIsAvailable(year: number): Promise<void> {
    if (!(await this.getAvailableChristmasYears()).includes(year))
      throw createError({
        status: 400,
        message: `${year} is not available. Choose this year, next year, or a year that already has a list`
      })
  }

  async getListSummariesForYear({
    viewerId,
    year
  }: {
    viewerId: string
    year: number
  }): Promise<ListSummary[]> {
    const listsWithOwners = await this.db.query.list.findMany({
      columns: { id: true, ownerId: true },
      where: { year },
      with: {
        owner: true,
        wishes: true
      }
    })

    return buildSortedListSummaries(listsWithOwners, viewerId)
  }
}
