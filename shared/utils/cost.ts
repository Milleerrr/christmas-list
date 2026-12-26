import type { WishCost } from '../types/wish'

export const CURRENCIES = ['GBP', 'USD', 'EUR'] as const

export type Currency = (typeof CURRENCIES)[number]

export const currencySymbols: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€'
}

export type CostAmount = { costInMinorUnits: number; costCurrency: Currency }

const currencyFromSymbol = (symbol: string): Currency => {
  const currency = CURRENCIES.find(
    candidate => currencySymbols[candidate] === symbol
  )

  if (!currency) throw new Error(`Unknown currency symbol: ${symbol}`)

  return currency
}

const minorUnitsPerWholeUnit = 100

const convertDecimalToMinorUnits = (decimalAmount: number) =>
  Math.round(decimalAmount * minorUnitsPerWholeUnit)

const convertMinorUnitsToDecimal = (costInMinorUnits: number) =>
  costInMinorUnits / minorUnitsPerWholeUnit

// A typed cost such as "45", "£45.50" or "$ 1,200": an optional currency
// symbol (group 1), then a number with or without thousands commas and up to
// two decimal places (group 2).
const typedCostPattern =
  /^([£$€])?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)$/

export function parseTypedCostIfValid(
  typedCost: string,
  fallbackCurrency: Currency
): CostAmount | undefined {
  const match = typedCostPattern.exec(typedCost.trim())

  if (!match) return undefined

  const [, symbol, typedAmount] = match

  if (typedAmount === undefined) throw new Error('Cost amount is missing')

  const decimalAmount = Number(typedAmount.replaceAll(',', ''))
  const costInMinorUnits = convertDecimalToMinorUnits(decimalAmount)

  if (!Number.isFinite(costInMinorUnits))
    throw new Error(`Could not read cost amount from ${typedCost}`)

  if (symbol)
    return { costInMinorUnits, costCurrency: currencyFromSymbol(symbol) }

  return { costInMinorUnits, costCurrency: fallbackCurrency }
}

export const hasCost = (cost: WishCost): cost is CostAmount =>
  cost.costInMinorUnits !== null

export const isCostSplit = (
  cost: WishCost,
  buyerCount: number
): cost is CostAmount => hasCost(cost) && buyerCount > 1

export function formatCost(costInMinorUnits: number, currency: Currency) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol'
  }).format(convertMinorUnitsToDecimal(costInMinorUnits))
}

export function splitBetweenBuyers(
  { costInMinorUnits, costCurrency }: CostAmount,
  buyerCount: number
): CostAmount {
  return {
    costInMinorUnits: Math.ceil(costInMinorUnits / buyerCount),
    costCurrency
  }
}

export function convertCost({
  costInMinorUnits,
  rate
}: {
  costInMinorUnits: number
  rate: number
}) {
  return Math.round(costInMinorUnits * rate)
}
