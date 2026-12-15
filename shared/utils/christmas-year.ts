import { z } from 'zod'

export function currentChristmasYear(now = new Date()): number {
  return now.getFullYear()
}

export function getCurrentAndNextChristmasYears(now = new Date()): number[] {
  const current = currentChristmasYear(now)
  return [current, current + 1]
}

export const christmasYearSchema = z.coerce.number().int().min(2000).max(2100)
