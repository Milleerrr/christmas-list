import type { Currency } from '#shared/utils/cost'

// Rates move slowly and these are only estimates, so one fetch a day will do.
const exchangeRateMaxAgeMs = 60 * 60 * 24 * 1000

const currencyPairsBeingFetched = new Set<string>()
const exchangeRateRefreshTimers = new Map<
  string,
  ReturnType<typeof setTimeout>
>()

type CachedExchangeRate = {
  rate: number
  fetchedAt: number
}

const isFreshExchangeRate = (cached: CachedExchangeRate | undefined) =>
  cached !== undefined && Date.now() - cached.fetchedAt < exchangeRateMaxAgeMs

export const useExchangeRates = () => {
  const { $api } = useNuxtApp()
  const exchangeRates = useState<Record<string, CachedExchangeRate>>(
    'exchange-rates',
    () => ({})
  )

  const toCurrencyPairKey = (from: Currency, to: Currency) => `${from}-${to}`

  const scheduleExchangeRateRefresh = (from: Currency, to: Currency) => {
    const currencyPairKey = toCurrencyPairKey(from, to)
    const existingTimer = exchangeRateRefreshTimers.get(currencyPairKey)
    if (existingTimer !== undefined) clearTimeout(existingTimer)

    exchangeRateRefreshTimers.set(
      currencyPairKey,
      setTimeout(() => {
        void fetchExchangeRate(from, to)
      }, exchangeRateMaxAgeMs)
    )
  }

  const fetchExchangeRate = async (from: Currency, to: Currency) => {
    const currencyPairKey = toCurrencyPairKey(from, to)
    if (currencyPairsBeingFetched.has(currencyPairKey)) return
    if (isFreshExchangeRate(exchangeRates.value[currencyPairKey])) return

    currencyPairsBeingFetched.add(currencyPairKey)
    try {
      const { rate } = await $api('/api/exchange-rates', {
        query: { from, to }
      })
      exchangeRates.value = {
        ...exchangeRates.value,
        [currencyPairKey]: { rate, fetchedAt: Date.now() }
      }
      scheduleExchangeRateRefresh(from, to)
    } catch {
      // Keep any stale rate so estimates stay on screen after a failed refresh.
    } finally {
      currencyPairsBeingFetched.delete(currencyPairKey)
    }
  }

  return (from: Currency, to: Currency): number | undefined => {
    const cached = exchangeRates.value[toCurrencyPairKey(from, to)]
    if (!isFreshExchangeRate(cached)) void fetchExchangeRate(from, to)
    return cached?.rate
  }
}
