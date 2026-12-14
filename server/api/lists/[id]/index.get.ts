export default defineEventHandler(async event => {
  const viewerId = getUserId(event)
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ status: 400, message: 'List ID is required' })
  }

  return useServices().lists.getListForViewer({ viewerId, listId: id })
})
