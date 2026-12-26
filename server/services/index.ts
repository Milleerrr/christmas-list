import type { RequestContext } from './types'
import { ClaimService } from './Claim'
import { CurrencyService } from './Currency'
import { ListService } from './List'
import { UserService } from './User'
import { WishService } from './Wish'

export default class Services {
  readonly claims: ClaimService
  readonly currencies: CurrencyService
  readonly lists: ListService
  readonly users: UserService
  readonly wishes: WishService

  constructor(context: RequestContext) {
    this.claims = new ClaimService(context, this)
    this.currencies = new CurrencyService(context, this)
    this.lists = new ListService(context, this)
    this.users = new UserService(context, this)
    this.wishes = new WishService(context, this)
  }
}
