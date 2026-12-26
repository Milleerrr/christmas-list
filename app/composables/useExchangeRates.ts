import type { Currency } from '#shared/utils/cost'

const requestedCurrencyPairs = new Set<string>()

export const useExchangeRates = () => {
  const { $api } = useNuxtApp()
  const exchangeRates = useState<Record<string, number>>(
    'exchange-rates',
    () => ({})
  )

  const toCurrencyPairKey = (from: Currency, to: Currency) => `${from}-${to}`

  const fetchExchangeRate = async (from: Currency, to: Currency) => {
    const currencyPairKey = toCurrencyPairKey(from, to)
    if (requestedCurrencyPairs.has(currencyPairKey)) return

    requestedCurrencyPairs.add(currencyPairKey)
    try {
      const { rate } = await $api('/api/exchange-rates', {
        query: { from, to }
      })
      exchangeRates.value = { ...exchangeRates.value, [currencyPairKey]: rate }
    } catch {
      requestedCurrencyPairs.delete(currencyPairKey)
    }
  }

  return (from: Currency, to: Currency): number | undefined => {
    const exchangeRate = exchangeRates.value[toCurrencyPairKey(from, to)]
    if (exchangeRate === undefined) void fetchExchangeRate(from, to)
    return exchangeRate
  }
}
