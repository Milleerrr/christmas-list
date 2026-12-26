import type { Currency } from '#shared/utils/cost'

const SELECTED_CURRENCY_KEY = 'selected-currency'

export const useSelectedCurrency = () => {
  const selectedCurrency = useState(SELECTED_CURRENCY_KEY, (): Currency => {
    const saved = localStorage.getItem(SELECTED_CURRENCY_KEY)
    return currencies.find(currency => currency === saved) ?? 'GBP'
  })

  const setSelectedCurrency = (currency: Currency) => {
    selectedCurrency.value = currency
    localStorage.setItem(SELECTED_CURRENCY_KEY, currency)
  }

  return { selectedCurrency, setSelectedCurrency }
}
