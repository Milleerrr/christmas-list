import type { WishCost } from '#shared/types/wish'
import type { Currency } from '#shared/utils/cost'

export const useCostConversion = () => {
  const { selectedCurrency } = useSelectedCurrency()
  const getExchangeRate = useExchangeRates()

  const convertToSelectedCurrency = ({
    costInMinorUnits,
    costCurrency
  }: WishCost) => {
    const targetCurrency = selectedCurrency.value
    if (costInMinorUnits === null || costCurrency === targetCurrency) return

    const exchangeRate = getExchangeRate(costCurrency, targetCurrency)
    if (exchangeRate === undefined) return

    return {
      costInMinorUnits: convertCost({ costInMinorUnits, rate: exchangeRate }),
      costCurrency: targetCurrency
    }
  }

  const markAsEstimate = (formattedCost: string) => `≈ ${formattedCost}`

  const formatAsEstimate = (cost: {
    costInMinorUnits: number
    costCurrency: Currency
  }) => markAsEstimate(formatCost(cost.costInMinorUnits, cost.costCurrency))

  const formatEstimate = (cost: WishCost) => {
    const convertedCost = convertToSelectedCurrency(cost)
    return convertedCost && formatAsEstimate(convertedCost)
  }

  const formatBuyerShare = (cost: WishCost, buyerCount: number) => {
    const convertedCost = convertToSelectedCurrency(cost)
    const buyerShare = splitBetweenBuyers(convertedCost ?? cost, buyerCount)
    if (!buyerShare) return

    return convertedCost
      ? formatAsEstimate(buyerShare)
      : formatCost(buyerShare.costInMinorUnits, buyerShare.costCurrency)
  }

  return { formatEstimate, formatBuyerShare }
}
