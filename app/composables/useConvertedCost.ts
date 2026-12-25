import type { Currency, ExchangeRates } from '#shared/utils/cost'

/**
 * Writes a Cost in the display currency, as `(≈ £45.00)`. Returns nothing for
 * a Cost already in that currency, or while there are no rates.
 */
export const useConvertedCost = () => {
  const { displayCurrency } = useDisplayCurrency()

  // Every Cost cell shares one request, and keeps the rates it got.
  const { data: rates } = useApi('/api/exchange-rates', {
    key: 'exchange-rates',
    dedupe: 'defer',
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] as ExchangeRates | undefined
  })

  return (costMinor: number, currency: Currency) => {
    const to = displayCurrency.value
    if (currency === to || !rates.value) return

    const converted = convertCost({
      costMinor,
      from: currency,
      to,
      rates: rates.value
    })
    return `(≈ ${formatCost(converted, to)})`
  }
}
