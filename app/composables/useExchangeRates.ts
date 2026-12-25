import type { Currency } from '#shared/utils/cost'

const requested = new Set<string>()

export const useExchangeRates = () => {
  const { $api } = useNuxtApp()
  const rates = useState<Record<string, number>>('exchange-rates', () => ({}))

  const fetchRate = async (from: Currency, to: Currency) => {
    const pair = `${from}-${to}`
    requested.add(pair)
    try {
      const { rate } = await $api('/api/exchange-rates', {
        query: { from, to }
      })
      rates.value = { ...rates.value, [pair]: rate }
    } catch {
      requested.delete(pair)
    }
  }

  // Returns nothing until the rate arrives, then everything using it updates.
  return (from: Currency, to: Currency): number | undefined => {
    const pair = `${from}-${to}`
    const rate = rates.value[pair]
    if (rate === undefined && !requested.has(pair)) void fetchRate(from, to)
    return rate
  }
}
