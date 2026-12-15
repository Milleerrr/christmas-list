export default defineEventHandler(() => {
  return useServices().lists.getAvailableChristmasYears()
})
