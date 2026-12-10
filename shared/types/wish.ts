import type { SelectWish } from '../db/schema'

/** A **Wish** and every field its **List owner** wrote. Never carries **Claim**s. */
export type Wish = Pick<SelectWish, 'id' | 'title' | 'link' | 'size' | 'colour' | 'quantity' | 'notes'>

/** What the owner writes on a **Wish**: a title, and any of the optional fields. */
export type WishFields = Omit<Wish, 'id'>
