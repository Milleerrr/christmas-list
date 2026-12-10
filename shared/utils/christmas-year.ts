import { z } from 'zod'

/**
 * The **Christmas year** it is at `now`, which the app opens on: the calendar
 * year, in the local time zone of whichever side calls it.
 */
export function currentChristmasYear(now = new Date()): number {
  return now.getFullYear()
}

/** The current and next Christmas, offered by the year switcher even before anyone has a List. */
export function alwaysOfferedYears(now = new Date()): number[] {
  const current = currentChristmasYear(now)
  return [current, current + 1]
}

/** A **Christmas year** in a JSON body. */
export const christmasYearSchema = z.number().int().min(2000).max(2100)

/** A **Christmas year** in a query string: four digits, nothing else. */
export const christmasYearQuerySchema = z.string().regex(/^\d{4}$/).transform(Number).pipe(christmasYearSchema)
