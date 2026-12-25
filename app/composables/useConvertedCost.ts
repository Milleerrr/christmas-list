import type { ExchangeRates } from '#shared/utils/cost'
import type { WishCost } from '#shared/types/wish'

export const useConvertedCost = () => {
  const { displayCurrency } = useDisplayCurrency()

  const { data: rates } = useApi('/api/exchange-rates', {
    key: 'exchange-rates',
    dedupe: 'defer',
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] as ExchangeRates | undefined
  })

  return ({ costMinor, costCurrency }: WishCost) => {
    const to = displayCurrency.value
    if (costMinor === null || costCurrency === to || !rates.value) return

    const converted = convertCost({
      costMinor,
      from: costCurrency,
      to,
      rates: rates.value
    })
    return `(≈ ${formatCost(converted, to)})`
  }
}
