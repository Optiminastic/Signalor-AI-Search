import 'server-only'

import { auth } from '@/lib/auth'
import { env } from '@/lib/env'
import { createLogger } from '@/lib/logger'
import { parseStaffEmails } from '@/lib/staff-password'

const log = createLogger('delete-website-sign-in')

/** A listed staff account signs in to the website with a password kept in its sign-in record. */
export function isStaffPasswordLogin(email: string): boolean {
  return parseStaffEmails(env.STAFF_PASSWORD_EMAILS).has(email.trim().toLowerCase())
}

/**
 * Remove a customer's website sign-in: the user, linked logins and sessions. Admin console
 * logins live in the backend, not here. True when it is gone, also if there was none.
 */
export async function deleteWebsiteSignIn(email: string): Promise<boolean> {
  if (isStaffPasswordLogin(email)) return false
  try {
    const { internalAdapter } = await auth.$context
    const found = await internalAdapter.findUserByEmail(email.trim().toLowerCase())
    if (!found) return true
    await internalAdapter.deleteSessions(found.user.id)
    await internalAdapter.deleteAccounts(found.user.id)
    await internalAdapter.deleteUser(found.user.id)
    return true
  } catch (error) {
    log.error({ err: error }, 'Could not delete a website sign-in')
    return false
  }
}
