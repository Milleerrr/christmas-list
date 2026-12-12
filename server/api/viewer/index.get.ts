export default defineEventHandler((event) => {
  return useServices().users.viewer(getUserId(event))
})
