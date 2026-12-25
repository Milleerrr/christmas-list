import { z } from 'zod'

export function currentChristmasYear(now = new Date()): number {
  return now.getFullYear()
}

export function getCurrentAndNextChristmasYears(now = new Date()): number[] {
  const current = currentChristmasYear(now)
  return [current, current + 1]
}

export const christmasYearSchema = z
  .string()
  .regex(/^\d{4}$/, 'The year must be a number')
  .transform(Number)
