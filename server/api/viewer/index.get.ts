export default defineEventHandler(event => {
  return useServices().users.getViewerById(getUserId(event))
})
