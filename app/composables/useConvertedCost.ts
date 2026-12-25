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

  const convert = ({ costMinor, costCurrency }: WishCost) => {
    const to = displayCurrency.value
    if (costMinor === null || costCurrency === to || !rates.value) return

    return {
      costMinor: convertCost({
        costMinor,
        from: costCurrency,
        to,
        rates: rates.value
      }),
      costCurrency: to
    }
  }

  // A no-break space, so a narrow column can't split the estimate.
  const asEstimate = (amount: string) => `≈\u00a0${amount}`

  const formatConverted = (cost: WishCost) => {
    const converted = convert(cost)
    return (
      converted &&
      asEstimate(formatCost(converted.costMinor, converted.costCurrency))
    )
  }

  // Splits the converted Cost, so the Shares shown cover the Cost shown.
  const formatShareForViewer = (cost: WishCost, buyerCount: number) => {
    const converted = convert(cost)
    const share = formatShare(converted ?? cost, buyerCount)
    return share && (converted ? asEstimate(share) : share)
  }

  return { formatConverted, formatShareForViewer }
}
