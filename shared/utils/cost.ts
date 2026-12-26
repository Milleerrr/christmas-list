import type { WishCost } from '../types/wish'

export const currencies = ['GBP', 'USD', 'EUR'] as const

export type Currency = (typeof currencies)[number]

export const currencySymbols: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€'
}

export const maxCostInMinorUnits = 999_999_999

const amountPattern = /^([£$€])?\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)$/

const toMinorUnits = (amount: string) =>
  Math.round(Number(amount.replaceAll(',', '')) * 100)

const currencyForSymbol = (symbol: string | undefined) =>
  currencies.find(currency => currencySymbols[currency] === symbol)

export function parseCost(
  text: string,
  fallbackCurrency: Currency = 'GBP'
): { costInMinorUnits: number; costCurrency: Currency } | undefined {
  const match = amountPattern.exec(text.trim())
  if (!match) return

  const [, symbol, amount] = match
  const costInMinorUnits = toMinorUnits(amount!)
  if (costInMinorUnits > maxCostInMinorUnits) return

  const costCurrency = currencyForSymbol(symbol) ?? fallbackCurrency

  return { costInMinorUnits, costCurrency }
}

export function formatCost(
  costInMinorUnits: number,
  currency: Currency
): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol'
  }).format(costInMinorUnits / 100)
}

export function splitCost(
  costInMinorUnits: number,
  buyerCount: number
): number {
  return Math.ceil(costInMinorUnits / buyerCount)
}

export function splitBetweenBuyers(
  { costInMinorUnits, costCurrency }: WishCost,
  buyerCount: number
): { costInMinorUnits: number; costCurrency: Currency } | undefined {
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
}): number {
  return Math.round(costInMinorUnits * rate)
}
