export default defineEventHandler(async event => {
  const ownerId = getUserId(event)
  const year = await getChristmasYear(event)

  return useServices().lists.create({ ownerId, year })
})
