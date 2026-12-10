import type { SelectUser } from '../db/schema'

/** The signed-in **User**, as `GET /api/viewer` returns them. */
export type Viewer = Pick<SelectUser, 'id' | 'name' | 'image' | 'email'>
