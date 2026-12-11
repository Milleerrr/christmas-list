import type { SelectList } from '../db/schema'
import type { Wish } from './wish'

export type CreatedList = Pick<SelectList, 'id' | 'year'>

export type ListSummary = Pick<SelectList, 'id'> & {
  ownerName: string
  ownerImage: string | null
  mine: boolean
  wishCount: number
}

export type ListView = Pick<SelectList, 'id' | 'year'> & { ownerName: string, mine: boolean, wishes: Wish[] }
