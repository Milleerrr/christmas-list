import type { WishType } from '#shared/types/wish'

/** The columns every wish table shows, in order. */
export const wishFields: { key: WishType, label: string }[] = [
  { key: 'item', label: 'Wish' },
  { key: 'link', label: 'Link' },
  { key: 'cost', label: 'Cost' },
  { key: 'notes', label: 'Notes' }
]
