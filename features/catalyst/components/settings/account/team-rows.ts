import type { AgencyMember } from '@/lib/api/agency'

/** The owner plus two teammates, set by the backend (MAX_AGENCY_MEMBERS). */
export const TEAM_SEATS = 3

export interface TeamRow {
  /** Null for the owner, who can't be removed. */
  id: number | null
  email: string
  access: 'Owner' | 'Admin' | 'Member'
  /** Invited people can't open anything until they sign in. */
  pending: boolean
}

export function teamRows(ownerEmail: string, members: AgencyMember[]): TeamRow[] {
  return [
    { id: null, email: ownerEmail, access: 'Owner', pending: false },
    ...members.map(m => ({
      id: m.id,
      email: m.member_email,
      access: m.role === 'admin' ? ('Admin' as const) : ('Member' as const),
      pending: m.status === 'invited',
    })),
  ]
}

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
export const isEmail = (value: string): boolean => EMAIL.test(value.trim())
