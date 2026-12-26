import type { Currency } from '#shared/utils/cost'

const requestedPairs = new Set<string>()

export const useExchangeRates = () => {
  const { $api } = useNuxtApp()
  const rates = useState<Record<string, number>>('exchange-rates', () => ({}))

  const toPair = (from: Currency, to: Currency) => `${from}-${to}`

  const fetchRateOnce = async (from: Currency, to: Currency) => {
    const pair = toPair(from, to)
    if (requestedPairs.has(pair)) return

    requestedPairs.add(pair)
    try {
      const { rate } = await $api('/api/exchange-rates', {
        query: { from, to }
      })
      rates.value = { ...rates.value, [pair]: rate }
    } catch {
      requestedPairs.delete(pair)
    }
  }

  return (from: Currency, to: Currency): number | undefined => {
    const rate = rates.value[toPair(from, to)]
    if (rate === undefined) void fetchRateOnce(from, to)
    return rate
  }
}
