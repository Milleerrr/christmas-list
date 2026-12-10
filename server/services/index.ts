import type { RequestContext } from './types'
import { ListService } from './List'
import { UserService } from './User'

export default class Services {
  readonly lists: ListService
  readonly users: UserService

  constructor(context: RequestContext) {
    this.lists = new ListService(context, this)
    this.users = new UserService(context, this)
  }
}
