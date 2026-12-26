import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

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

  const formatAsEstimate = (amount: {
    costInMinorUnits: number
    costCurrency: Currency
  }) => markAsEstimate(formatCost(amount.costInMinorUnits, amount.costCurrency))

  const formatEstimate = (cost: WishCost) => {
    const converted = convert(cost)
    return converted && formatAsEstimate(converted)
  }

  const formatBuyerShare = (cost: WishCost, buyerCount: number) => {
    const converted = convert(cost)
    const share = splitBetweenBuyers(converted ?? cost, buyerCount)
    if (!share) return

    return converted
      ? formatAsEstimate(share)
      : formatCost(share.costInMinorUnits, share.costCurrency)
  }

  return { formatEstimate, formatBuyerShare }
}
