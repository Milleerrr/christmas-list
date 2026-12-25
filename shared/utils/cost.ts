import type { WishCost } from '../types/wish'

export const currencies = ['GBP', 'USD', 'EUR'] as const

export type Currency = (typeof currencies)[number]

export const currencySymbols: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€'
}

export const maxCostMinor = 999_999_999

const amountPattern = /^([£$€])?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?$/

export function parseCost(
  text: string,
  currencyWithoutSymbol: Currency = 'GBP'
): { costMinor: number; costCurrency: Currency } | undefined {
  const match = amountPattern.exec(text.trim())
  if (!match) return

  const [, symbol, whole, decimals = ''] = match
  const costMinor = Math.round(
    Number(whole!.replaceAll(',', '') + decimals) * 100
  )
  if (costMinor > maxCostMinor) return

  const costCurrency =
    currencies.find(currency => currencySymbols[currency] === symbol) ??
    currencyWithoutSymbol

  return { costMinor, costCurrency }
}

export function formatCost(costMinor: number, currency: Currency): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol'
  }).format(costMinor / 100)
}

export function splitCost(costMinor: number, buyerCount: number): number {
  return Math.ceil(costMinor / buyerCount)
}

export function formatShare(
  { costMinor, costCurrency }: WishCost,
  buyerCount: number,
  format = formatCost
): string | undefined {
  if (costMinor === null || buyerCount < 2) return

  return format(splitCost(costMinor, buyerCount), costCurrency)
}

/** How much of each currency one pound buys. */
export type ExchangeRates = Record<Currency, number>

/** Only ever for display. */
export function convertCost({
  costMinor,
  from,
  to,
  rates
}: {
  costMinor: number
  from: Currency
  to: Currency
  rates: ExchangeRates
}): number {
  return Math.round((costMinor * rates[to]) / rates[from])
}
