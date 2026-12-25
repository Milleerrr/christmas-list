export default defineEventHandler(async event => {
  const viewerId = getUserId(event)
  const year = await getChristmasYear(event)

  return useServices().lists.getListSummariesForYear({ viewerId, year })
})
