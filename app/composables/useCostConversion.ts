import type { CostAmount } from '#shared/utils/cost'

export const useCostConversion = () => {
  const { selectedCurrency } = useSelectedCurrency()
  const getExchangeRate = useExchangeRates()

  const convertToSelectedCurrency = ({
    costInMinorUnits,
    costCurrency
  }: CostAmount): CostAmount | undefined => {
    const targetCurrency = selectedCurrency.value
    if (costCurrency === targetCurrency) return undefined

    const exchangeRate = getExchangeRate(costCurrency, targetCurrency)
    if (exchangeRate === undefined) return undefined

    return {
      costInMinorUnits: convertCost({ costInMinorUnits, rate: exchangeRate }),
      costCurrency: targetCurrency
    }
  }

  const markAsEstimate = (formattedCost: string) => `≈ ${formattedCost}`

  const formatAsEstimate = (cost: CostAmount) =>
    markAsEstimate(formatCost(cost.costInMinorUnits, cost.costCurrency))

  const formatEstimate = (cost: CostAmount) => {
    const convertedCost = convertToSelectedCurrency(cost)
    if (!convertedCost) return undefined

    return formatAsEstimate(convertedCost)
  }

  const formatBuyerShare = (cost: CostAmount, buyerCount: number) => {
    const convertedCost = convertToSelectedCurrency(cost)
    const buyerShare = splitBetweenBuyers(convertedCost ?? cost, buyerCount)

    return convertedCost
      ? formatAsEstimate(buyerShare)
      : formatCost(buyerShare.costInMinorUnits, buyerShare.costCurrency)
  }

  return { formatEstimate, formatBuyerShare }
}
