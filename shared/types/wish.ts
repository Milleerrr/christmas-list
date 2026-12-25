import type {
  SelectClaim,
  SelectList,
  SelectUser,
  SelectWish
} from '../db/schema'
import type { Claimers } from './claim'

export type WishFieldName = 'item' | 'link' | 'notes'
export type WishCost = Pick<SelectWish, 'costInMinorUnits' | 'costCurrency'>
export type Wish = Pick<SelectWish, 'id' | WishFieldName> & WishCost
export type WishFields = Omit<Wish, 'id'>

export type WishWithClaims = Wish & Pick<SelectWish, 'status'> & Claimers

export type ClaimedWish = Pick<SelectWish, 'id' | 'item' | 'status'> &
  WishCost & {
    buyerCount: number
    claims: Pick<SelectClaim, 'role'>[]
    list: Pick<SelectList, 'id'> & { owner: Pick<SelectUser, 'name'> }
  }
