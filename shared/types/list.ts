import type { SelectList } from '../db/schema'
import type { Wish } from './wish'

/** A **List** the viewer has just created, as `POST /api/lists` returns it. */
export type CreatedList = Pick<SelectList, 'id' | 'year'>

/**
 * One person's **List** on the home view, headed by the owner's **Display name**
 * and picture, with how many **Wish**es it has. Never a count of **Claim**s, on
 * anyone's **List**.
 */
export type ListSummary = Pick<SelectList, 'id'> & {
  ownerName: string
  ownerImage: string | null
  mine: boolean
  wishCount: number
}

/**
 * One **List** opened by the viewer: headed by the owner's **Display name**,
 * with its **Wish**es in the order they were added.
 */
export type ListView = Pick<SelectList, 'id' | 'year'> & { ownerName: string, mine: boolean, wishes: Wish[] }
