import type { Currency } from '#shared/utils/cost'

const DISPLAY_CURRENCY_KEY = 'display-currency'

/** The currency every Cost is converted to, remembered in the browser. */
export const useDisplayCurrency = () => {
  const displayCurrency = useState(DISPLAY_CURRENCY_KEY, (): Currency => {
    const saved = localStorage.getItem(DISPLAY_CURRENCY_KEY)
    return currencies.find(currency => currency === saved) ?? 'GBP'
  })

  const setDisplayCurrency = (currency: Currency) => {
    displayCurrency.value = currency
    localStorage.setItem(DISPLAY_CURRENCY_KEY, currency)
  }

  return { displayCurrency, setDisplayCurrency }
}
