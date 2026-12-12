import type { SelectUser } from '../db/schema'

export type Viewer = Pick<SelectUser, 'id' | 'name' | 'image' | 'email'>
export type Person = Pick<SelectUser, 'id' | 'name' | 'image'>
