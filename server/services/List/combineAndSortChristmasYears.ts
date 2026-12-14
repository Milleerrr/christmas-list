import { getCurrentAndNextChristmasYears } from '#shared/utils/christmas-year'

export function combineAndSortChristmasYears(existingListYears: number[]) {
  const availableYears = new Set([
    ...getCurrentAndNextChristmasYears(),
    ...existingListYears
  ])

  return [...availableYears].sort((a, b) => a - b)
}
