import type { WishCost } from '#shared/types/wish'

export const useConvertedCost = () => {
  const { displayCurrency } = useDisplayCurrency()
  const exchangeRate = useExchangeRates()

  const convert = ({ costMinor, costCurrency }: WishCost) => {
    const to = displayCurrency.value
    if (costMinor === null || costCurrency === to) return

    const rate = exchangeRate(costCurrency, to)
    if (rate === undefined) return

    return { costMinor: convertCost({ costMinor, rate }), costCurrency: to }
  }

  const asEstimate = (amount: string) => `≈ ${amount}`

  const formatConverted = (cost: WishCost) => {
    const converted = convert(cost)
    return (
      converted &&
      asEstimate(formatCost(converted.costMinor, converted.costCurrency))
    )
  }

  const formatShareInDisplayCurrency = (cost: WishCost, buyerCount: number) => {
    const converted = convert(cost)
    const share = formatShare(converted ?? cost, buyerCount)
    return share && (converted ? asEstimate(share) : share)
  }

  return { formatConverted, formatShareInDisplayCurrency }
}
