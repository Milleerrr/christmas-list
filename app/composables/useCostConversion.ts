import type { WishCost } from '#shared/types/wish'

export const useCostConversion = () => {
  const { selectedCurrency } = useSelectedCurrency()
  const getRate = useExchangeRates()

  const convert = ({ costInMinorUnits, costCurrency }: WishCost) => {
    const to = selectedCurrency.value
    if (costInMinorUnits === null || costCurrency === to) return

    const rate = getRate(costCurrency, to)
    if (rate === undefined) return

    return {
      costInMinorUnits: convertCost({ costInMinorUnits, rate }),
      costCurrency: to
    }
  }

  const markAsEstimate = (text: string) => `≈ ${text}`

  const formatEstimate = (cost: WishCost) => {
    const converted = convert(cost)
    if (!converted) return

    return markAsEstimate(
      formatCost(converted.costInMinorUnits, converted.costCurrency)
    )
  }

  const formatBuyerShare = (cost: WishCost, buyerCount: number) => {
    const converted = convert(cost)
    const share = splitBetweenBuyers(converted ?? cost, buyerCount)
    if (!share) return

    const text = formatCost(share.costInMinorUnits, share.costCurrency)
    return converted ? markAsEstimate(text) : text
  }

  return { formatEstimate, formatBuyerShare }
}
