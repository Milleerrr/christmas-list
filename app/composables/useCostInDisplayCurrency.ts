import type { WishCost } from '#shared/types/wish'

export const useCostInDisplayCurrency = () => {
  const { displayCurrency } = useDisplayCurrency()
  const getLoadedExchangeRate = useExchangeRates()

  const convertToDisplayCurrency = ({
    costInMinorUnits,
    costCurrency
  }: WishCost) => {
    const to = displayCurrency.value
    if (costInMinorUnits === null || costCurrency === to) return

    const rate = getLoadedExchangeRate(costCurrency, to)
    if (rate === undefined) return

    return {
      costInMinorUnits: convertCost({ costInMinorUnits, rate }),
      costCurrency: to
    }
  }

  const markAsEstimate = (amount: string) => `≈ ${amount}`

  const formatEstimateInDisplayCurrency = (cost: WishCost) => {
    const estimate = convertToDisplayCurrency(cost)
    return (
      estimate &&
      markAsEstimate(
        formatCost(estimate.costInMinorUnits, estimate.costCurrency)
      )
    )
  }

  const formatCostPerBuyerInDisplayCurrency = (
    cost: WishCost,
    buyerCount: number
  ) => {
    const estimate = convertToDisplayCurrency(cost)
    const costPerBuyerText = formatCostPerBuyer(estimate ?? cost, buyerCount)
    return (
      costPerBuyerText &&
      (estimate ? markAsEstimate(costPerBuyerText) : costPerBuyerText)
    )
  }

  return {
    formatEstimateInDisplayCurrency,
    formatCostPerBuyerInDisplayCurrency
  }
}
