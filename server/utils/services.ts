import createService from '../services/createService'
import { getDb } from './db'

/** The services for one request, on the app's shared database connection. */
export function useServices() {
  return createService({ db: getDb() })
}
