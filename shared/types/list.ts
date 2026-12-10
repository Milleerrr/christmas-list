import type { SelectList } from '../db/schema'

/** A **List** the viewer has just created, as `POST /api/lists` returns it. */
export type CreatedList = Pick<SelectList, 'id' | 'year'>

type ListHeading = Pick<SelectList, 'id'> & { ownerName: string }

/**
 * One person's **List** on the home view, headed by the owner's **Display name**.
 * Only the viewer's own **List** carries a count, and it counts **Wish**es, never **Claim**s.
 */
export type ListSummary
  = | (ListHeading & { mine: true, wishCount: number })
    | (ListHeading & { mine: false })
