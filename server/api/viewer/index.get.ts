export default defineEventHandler(async (event) => {
  return useServices().users.viewer(await requireUserId(event))
})
