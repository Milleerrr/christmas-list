import type { SelectWish } from '../db/schema'
import type { WishClaims } from './claim'

export type WishType = 'item' | 'link' | 'cost' | 'notes'
export type Wish = Pick<SelectWish, 'id' | WishType>
export type WishFields = Omit<Wish, 'id'>

export type ClaimedWish = Wish & WishClaims
