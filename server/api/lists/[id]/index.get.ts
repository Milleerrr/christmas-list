export default defineEventHandler(async (event) => {
  const viewerId = await requireUserId(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ status: 400, message: 'List ID is required' })
  }

  return useServices().lists.read(viewerId, id)
})
