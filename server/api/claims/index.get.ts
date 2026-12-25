export default defineEventHandler(async event => {
  const userId = getUserId(event)
  const year = await getChristmasYear(event)

  return useServices().claims.getClaimedWishesForYear({ userId, year })
})
