import { describe, expect, test } from 'vitest'
import {
  convertCost,
  formatCost,
  formatShare,
  parseCost,
  splitCost
} from './cost'

describe('parseCost', () => {
  test.each([
    ['45', 4500, 'GBP'],
    [' £45 ', 4500, 'GBP'],
    ['$45.99', 4599, 'USD'],
    ['€ 45.5', 4550, 'EUR'],
    ['£1,200.00', 120000, 'GBP'],
    ['0', 0, 'GBP']
  ])('reads %j', (text, costMinor, costCurrency) => {
    expect(parseCost(text)).toEqual({ costMinor, costCurrency })
  })

  test('an amount with no symbol keeps the given currency', () => {
    expect(parseCost('45', 'EUR')).toEqual({
      costMinor: 4500,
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
    '10000000'
  ])('refuses %j', text => {
    expect(parseCost(text)).toBeUndefined()
  })
})

test('formatCost writes each currency with its symbol and two decimals', () => {
  expect(formatCost(4500, 'GBP')).toBe('£45.00')
  expect(formatCost(4599, 'USD')).toBe('$45.99')
  expect(formatCost(120000, 'EUR')).toBe('€1,200.00')
})

test('splitCost rounds each share up to the next penny', () => {
  expect(splitCost(6000, 2)).toBe(3000)
  expect(splitCost(10000, 3)).toBe(3334)
})

test('formatShare gives a share only when a Cost is split', () => {
  const cost = { costMinor: 10000, costCurrency: 'GBP' } as const

  expect(formatShare(cost, 3)).toBe('£33.34')
  expect(formatShare(cost, 1)).toBeUndefined()
  expect(formatShare({ ...cost, costMinor: null }, 3)).toBeUndefined()
})

describe('convertCost', () => {
  const rates = { GBP: 1, USD: 1.25, EUR: 1.2 }

  test.each([
    [6000, 'USD', 'GBP', 4800],
    [6000, 'GBP', 'USD', 7500],
    [6000, 'EUR', 'USD', 6250],
    [1000, 'EUR', 'GBP', 833],
    [6000, 'EUR', 'EUR', 6000]
  ] as const)('converts %i %s to %s', (costMinor, from, to, converted) => {
    expect(convertCost({ costMinor, from, to, rates })).toBe(converted)
  })
})
