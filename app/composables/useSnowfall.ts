const SNOW_SETTING_KEY = 'snowfall'

export const useSnowfall = () => {
  const isSnowOn = useState(
    SNOW_SETTING_KEY,
    () => localStorage.getItem(SNOW_SETTING_KEY) !== 'off'
  )

  const { clearSettledSnow } = useSnowSurfaces()

  const toggleSnow = () => {
    isSnowOn.value = !isSnowOn.value
    localStorage.setItem(SNOW_SETTING_KEY, isSnowOn.value ? 'on' : 'off')
    if (!isSnowOn.value) clearSettledSnow()
  }

  return { isSnowOn, toggleSnow }
}
