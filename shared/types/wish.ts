import type { SelectWish } from '../db/schema'
import type { Claimers } from './claim'

export type WishFieldName = 'item' | 'link' | 'cost' | 'notes'
export type Wish = Pick<SelectWish, 'id' | WishFieldName>
export type WishFields = Omit<Wish, 'id'>

export type WishWithClaims = Wish & Pick<SelectWish, 'status'> & Claimers
