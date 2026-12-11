import type { SelectWish } from '../db/schema'

export type Wish = Pick<SelectWish, 'id' | 'title' | 'link' | 'size' | 'colour' | 'quantity' | 'notes'>
export type WishFields = Omit<Wish, 'id'>
