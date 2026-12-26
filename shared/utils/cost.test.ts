import { describe, expect, test } from 'vitest'
import {
  convertCost,
  formatCost,
  isCostSplit,
  parseTypedCostIfValid,
  splitBetweenBuyers
} from './cost'

describe('parseTypedCostIfValid', () => {
  test.each([
    ['45', 4500, 'GBP'],
    [' £45 ', 4500, 'GBP'],
    ['$45.99', 4599, 'USD'],
    ['€ 45.5', 4550, 'EUR'],
    ['£1,200.00', 120000, 'GBP'],
    ['0', 0, 'GBP'],
    ['10000000', 1_000_000_000, 'GBP']
  ])('reads %j', (text, costInMinorUnits, costCurrency) => {
    expect(parseTypedCostIfValid(text, 'GBP')).toEqual({
      costInMinorUnits,
      costCurrency
    })
  })

  test('an amount with no symbol keeps the given currency', () => {
    expect(parseTypedCostIfValid('45', 'EUR')).toEqual({
      costInMinorUnits: 4500,
      costCurrency: 'EUR'
    })
  })

  test.each([
    '',
    'about £40',
    '-5',
    '£-5',
    '45.999',
    '1,20',
    '45£',
    '9'.repeat(18),
    '9'.repeat(400)
  ])('refuses %j', text => {
    expect(parseTypedCostIfValid(text, 'GBP')).toBeUndefined()
  })
})

test('formatCost writes each currency with its symbol and two decimals', () => {
  expect(formatCost({ costInMinorUnits: 4500, costCurrency: 'GBP' })).toBe(
    '£45.00'
  )
  expect(formatCost({ costInMinorUnits: 4599, costCurrency: 'USD' })).toBe(
    '$45.99'
  )
  expect(formatCost({ costInMinorUnits: 120000, costCurrency: 'EUR' })).toBe(
    '€1,200.00'
  )
})

test.each([
  [6000, 2, 3000],
  [10000, 3, 3334]
])(
  'splitBetweenBuyers rounds %i between %i Buyers up to %i each',
  (costInMinorUnits, buyerCount, share) => {
    expect(
      splitBetweenBuyers({ costInMinorUnits, costCurrency: 'GBP' }, buyerCount)
    ).toEqual({ costInMinorUnits: share, costCurrency: 'GBP' })
  }
)

test('a Cost is split only when there is one and several Buyers', () => {
  const cost = { costInMinorUnits: 10000, costCurrency: 'GBP' } as const

  expect(isCostSplit(cost, 2)).toBe(true)
  expect(isCostSplit(cost, 1)).toBe(false)
  expect(isCostSplit({ ...cost, costInMinorUnits: null }, 2)).toBe(false)
})

test.each([
  [6000, 0.8, 4800],
  [6000, 1.25, 7500],
  [1000, 0.8333, 833]
])(
  'convertCost turns %i at a rate of %d into %i',
  (costInMinorUnits, rate, result) => {
    expect(convertCost({ costInMinorUnits, rate })).toBe(result)
  }
)
