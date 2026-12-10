import type { RequestContext } from './types'
import { UserService } from './User'

export default class Services {
  readonly users: UserService

  constructor(context: RequestContext) {
    this.users = new UserService(context, this)
  }
}
