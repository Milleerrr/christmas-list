import type { SelectWish } from '../db/schema'

export type WishType = 'item' | 'link' | 'cost' | 'status' | 'buyer' | 'gifter' | 'notes'
export type Wish = Pick<SelectWish, 'id' | WishType>
export type WishFields = Omit<Wish, 'id'>
