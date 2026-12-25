import type { Currency, ExchangeRates } from '#shared/utils/cost'
import type { WishCost } from '#shared/types/wish'

export const useConvertedCost = () => {
  const { displayCurrency } = useDisplayCurrency()

  const { data: rates } = useApi('/api/exchange-rates', {
    key: 'exchange-rates',
    dedupe: 'defer',
    getCachedData: (key, nuxtApp) =>
      nuxtApp.payload.data[key] as ExchangeRates | undefined
  })

  const formatConverted = ({ costMinor, costCurrency }: WishCost) => {
    const to = displayCurrency.value
    if (costMinor === null || costCurrency === to || !rates.value) return

    const converted = convertCost({
      costMinor,
      from: costCurrency,
      to,
      rates: rates.value
    })
    // A no-break space, so a narrow column can't split the brackets.
    return `(≈\u00a0${formatCost(converted, to)})`
  }

  const formatWithConverted = (costMinor: number, costCurrency: Currency) =>
    [
      formatCost(costMinor, costCurrency),
      formatConverted({ costMinor, costCurrency })
    ]
      .filter(Boolean)
      .join(' ')

  return { formatConverted, formatWithConverted }
}
