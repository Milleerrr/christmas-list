import { ListService } from './List'
import type { RequestContext } from './types'

export default class Services {
  readonly lists: ListService

  constructor(context: RequestContext) {
    this.lists = new ListService(context, this)
  }
}
