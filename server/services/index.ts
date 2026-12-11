import type { RequestContext } from './types'
import { ListService } from './List'
import { UserService } from './User'
import { WishService } from './Wish'

export default class Services {
  readonly lists: ListService
  readonly users: UserService
  readonly wishes: WishService

  constructor(context: RequestContext) {
    this.lists = new ListService(context, this)
    this.users = new UserService(context, this)
    this.wishes = new WishService(context, this)
  }
}
