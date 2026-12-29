import type { Pool } from 'pg'

import { createLogger } from '@/lib/logger'

const log = createLogger('google-name')

interface GoogleAccount {
  providerId?: string
  userId?: string
  idToken?: string | null
}

/**
 * The person's name in Google's ID token, or ''. The token comes straight from Google
 * during sign-in, so it is only read here, not verified again.
 */
export function nameFromIdToken(idToken: string | null | undefined): string {
  const payload = idToken?.split('.')[1]
  if (!payload) return ''
  try {
    const claims: unknown = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    const name = claims && typeof claims === 'object' && 'name' in claims ? claims.name : ''
    return typeof name === 'string' ? name.trim() : ''
  } catch {
    return ''
  }
}

/**
 * Someone who signed up with an emailed code has no name. When they use Google, take it
 * from there. A name that is already set is never replaced.
 */
export async function fillNameFromGoogle(pool: Pool, account: GoogleAccount | null): Promise<void> {
  if (account?.providerId !== 'google' || !account.userId) return
  const name = nameFromIdToken(account.idToken)
  if (!name) return
  try {
    await pool.query(`UPDATE "user" SET name = $1 WHERE id = $2 AND COALESCE(name, '') = ''`, [
      name,
      account.userId,
    ])
  } catch (error) {
    // Signing in matters more than the name; the next Google sign-in tries again.
    log.error({ err: error }, 'Could not save the Google name')
  }
}
