export default defineEventHandler(async (event) => {
  await requireUserId(event)
  return useServices().lists.years()
})
