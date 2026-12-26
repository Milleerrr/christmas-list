import type { WishCost } from '../types/wish'

export const currencies = ['GBP', 'USD', 'EUR'] as const

export type Currency = (typeof currencies)[number]

export const currencySymbols: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€'
}

export const maxCostInMinorUnits = 999_999_999

const typedAmountPattern = /^([£$€])?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?$/

export function parseCost(
  text: string,
  currencyIfNoSymbol: Currency = 'GBP'
): { costInMinorUnits: number; costCurrency: Currency } | undefined {
  const match = typedAmountPattern.exec(text.trim())
  if (!match) return

  const [, symbol, whole, decimals = ''] = match
  const costInMinorUnits = Math.round(
    Number(whole!.replaceAll(',', '') + decimals) * 100
  )
  if (costInMinorUnits > maxCostInMinorUnits) return

  const costCurrency =
    currencies.find(currency => currencySymbols[currency] === symbol) ??
    currencyIfNoSymbol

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
