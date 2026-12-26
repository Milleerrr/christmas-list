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

// A typed amount such as "45", "£45.50" or "$ 1,200": an optional currency
// symbol (group 1), then whole units with or without thousands commas and up
// to two decimal places (group 2).
const amountPattern = /^([£$€])?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)$/

const toMinorUnits = (amount: string) =>
  Math.round(Number(amount.replaceAll(',', '')) * 100)

export function parseCost(
  text: string,
  fallbackCurrency: Currency
): CostAmount | undefined {
  const match = amountPattern.exec(text.trim())

  if (!match) return

  const [, symbol, amount] = match

  if (amount === undefined) throw new Error('Cost amount is missing')

  const costInMinorUnits = toMinorUnits(amount)

  if (!Number.isFinite(costInMinorUnits))
    throw new Error(`Could not read cost amount from ${text}`)

  if (symbol)
    return { costInMinorUnits, costCurrency: currencyFromSymbol(symbol) }

  return { costInMinorUnits, costCurrency: fallbackCurrency }
}

export function formatCost(costInMinorUnits: number, currency: Currency) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol'
  }).format(costInMinorUnits / 100)
}

export function formatOptionalCost({
  costInMinorUnits,
  costCurrency
}: WishCost) {
  return costInMinorUnits === null
    ? ''
    : formatCost(costInMinorUnits, costCurrency)
}

export function splitCost(costInMinorUnits: number, buyerCount: number) {
  return Math.ceil(costInMinorUnits / buyerCount)
}

export function splitBetweenBuyers(
  { costInMinorUnits, costCurrency }: WishCost,
  buyerCount: number
): CostAmount | undefined {
  if (costInMinorUnits === null || buyerCount < 2) return

  return {
    costInMinorUnits: splitCost(costInMinorUnits, buyerCount),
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
