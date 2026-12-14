import type { SelectList } from '../db/schema'
import type { Wish, WishWithClaims } from './wish'

export type CreatedList = Pick<SelectList, 'id' | 'year'>

export type ListSummary = Pick<SelectList, 'id'> & {
  ownerName: string
  ownerImage: string | null
  mine: boolean
  wishCount: number
}

type ListViewBase = Pick<SelectList, 'id' | 'year'> & { ownerName: string }

export type ListView =
  | (ListViewBase & { mine: true; wishes: Wish[] })
  | (ListViewBase & { mine: false; wishes: WishWithClaims[] })
