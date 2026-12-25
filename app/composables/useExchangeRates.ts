import type { Currency } from '#shared/utils/cost'

const requestedCurrencyPairs = new Set<string>()

export const useExchangeRates = () => {
  const { $api } = useNuxtApp()
  const ratesByCurrencyPair = useState<Record<string, number>>(
    'exchange-rates',
    () => ({})
  )

  const fetchExchangeRate = async (from: Currency, to: Currency) => {
    const currencyPair = `${from}-${to}`
    requestedCurrencyPairs.add(currencyPair)
    try {
      const { rate } = await $api('/api/exchange-rates', {
        query: { from, to }
      })
      ratesByCurrencyPair.value = {
        ...ratesByCurrencyPair.value,
        [currencyPair]: rate
      }
    } catch {
      requestedCurrencyPairs.delete(currencyPair)
    }
  }

  return (from: Currency, to: Currency): number | undefined => {
    const currencyPair = `${from}-${to}`
    const rate = ratesByCurrencyPair.value[currencyPair]
    if (rate === undefined && !requestedCurrencyPairs.has(currencyPair))
      void fetchExchangeRate(from, to)
    return rate
  }
}
