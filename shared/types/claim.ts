import type { SelectWish } from '../db/schema'
import type { claimRoles } from '../utils/claims'
import type { Person } from './user'

export type ClaimRole = (typeof claimRoles)[number]
export type ClaimStatus = NonNullable<SelectWish['status']>

export type Claimers = Record<ClaimRole, Person[]>
