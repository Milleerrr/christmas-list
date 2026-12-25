import type {
  SelectClaim,
  SelectList,
  SelectUser,
  SelectWish
} from '../db/schema'
import type { Claimers } from './claim'

export type WishFieldName = 'item' | 'link' | 'cost' | 'notes'
export type Wish = Pick<SelectWish, 'id' | WishFieldName>
export type WishFields = Omit<Wish, 'id'>

export type WishWithClaims = Wish & Pick<SelectWish, 'status'> & Claimers

export type ClaimedWish = Pick<
  SelectWish,
  'id' | 'item' | 'cost' | 'status'
> & {
  claims: Pick<SelectClaim, 'role'>[]
  list: Pick<SelectList, 'id'> & { owner: Pick<SelectUser, 'name'> }
}
