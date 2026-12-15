import { APIError, createAuthMiddleware } from 'better-auth/api'

/**
 * Password sign-in is only for listed staff accounts (STAFF_PASSWORD_EMAILS), such
 * as the read-only platform viewer, which has no inbox to receive a code.
 *
 * Better Auth's email-and-password routes are otherwise open to any email with no
 * proof the caller owns it, so they are refused for everyone else here, on the
 * server, whatever the page shows. Customers keep signing in with an emailed code
 * or Google.
 */
const PASSWORD_PATHS = new Set([
  '/sign-up/email',
  '/sign-in/email',
  '/forget-password',
  '/request-password-reset',
])

export function parseStaffEmails(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map(email => email.trim().toLowerCase())
      .filter(Boolean),
  )
}

function bodyEmail(body: unknown): string {
  if (!body || typeof body !== 'object' || !('email' in body)) return ''
  const email = (body as { email: unknown }).email
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

/** True when this request is a password route for an email not on the list. */
export function isRefusedPasswordRequest(path: string, body: unknown, staff: Set<string>): boolean {
  return PASSWORD_PATHS.has(path) && !staff.has(bodyEmail(body))
}

export function staffPasswordOnly(
  raw: string | undefined,
): ReturnType<typeof createAuthMiddleware> {
  const staff = parseStaffEmails(raw)
  return createAuthMiddleware(async ctx => {
    if (isRefusedPasswordRequest(ctx.path, ctx.body, staff)) {
      throw new APIError('FORBIDDEN', {
        message: 'Password sign-in isn’t available for this account. Use the emailed code.',
      })
    }
  })
}
