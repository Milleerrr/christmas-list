import type { WishFieldName } from '#shared/types/wish'

export const wishFields: {
  key: WishFieldName | 'cost'
  label: string
}[] = [
  { key: 'item', label: 'Wish' },
  { key: 'link', label: 'Link' },
  { key: 'cost', label: 'Cost' },
  { key: 'notes', label: 'Notes' }
]
