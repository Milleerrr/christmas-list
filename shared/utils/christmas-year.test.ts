import { expect, test } from 'vitest'
import { christmasYearSchema } from './christmas-year'

test('a year must be a plain number', () => {
  expect(christmasYearSchema.parse('2026')).toBe(2026)

  for (const value of [
    'abc',
    '',
    '0x7EA',
    '2.026e3',
    ' 2026',
    '2026.0',
    ['2026']
  ])
    expect(christmasYearSchema.safeParse(value).success).toBe(false)
})
