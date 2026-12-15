import type { SelectUser } from '../db/schema'

export type Viewer = Pick<SelectUser, 'id' | 'name' | 'image' | 'email'>
export type UserSummary = Pick<SelectUser, 'id' | 'name' | 'image'>
