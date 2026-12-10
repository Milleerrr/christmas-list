import { env } from '../env'

// Validates the environment when the server boots, so a missing or invalid
// variable stops startup instead of failing on the first request that needs it.
export default defineNitroPlugin(() => {
  env()
})
