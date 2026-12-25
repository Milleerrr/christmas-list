export const currencies = ['GBP', 'USD', 'EUR'] as const

export type Currency = (typeof currencies)[number]

export const currencySymbols: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€'
}

export const maxCostMinor = 999_999_999

// An optional symbol, then up to seven whole digits, with or without thousands
// commas, and up to two decimals.
const amountPattern = /^([£$€])?\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?$/

/**
 * Reads a typed Cost such as `45` or `$45.99`, or returns nothing if it isn't
 * an amount. An amount with no symbol is in `currencyWithoutSymbol`.
 */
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

/** Each Buyer's share, rounded up to the next penny. */
export function splitCost(costMinor: number, buyerCount: number): number {
  return Math.ceil(costMinor / buyerCount)
}

/** How much of each currency one pound buys. */
export type ExchangeRates = Record<Currency, number>

/** A Cost in another currency, to the nearest penny. Only ever for display. */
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
