import type { SelectUser } from '../db/schema'

export type UserSummary = Pick<SelectUser, 'id' | 'name' | 'image'>
