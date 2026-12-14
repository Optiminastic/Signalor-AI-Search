import { ApiError } from '@/lib/api/client'
import { clearAuthToken } from '@/lib/auth-token'
import { routes } from '@/lib/routes'

let redirecting = false

/** True when the backend refused the call because the caller isn't signed in (or the login expired). */
export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

/**
 * Send the user to sign in, remembering where they were. Uses the same
 * `callbackUrl` parameter as the middleware's redirect. Runs once, however many
 * calls fail together.
 */
export function redirectToSignIn(): void {
  if (typeof window === 'undefined' || redirecting) return
  redirecting = true
  clearAuthToken()
  const here = `${window.location.pathname}${window.location.search}`
  const target = new URL(routes.signIn, window.location.origin)
  target.searchParams.set('callbackUrl', here)
  window.location.assign(target.toString())
}

/**
 * The page to return to after signing in: the `callbackUrl` query parameter when it is a
 * path on this site, otherwise the dashboard. Anything else (another site, `//host`) is
 * ignored so the parameter can't be used to send people elsewhere.
 */
export function returnPath(callbackUrl: string | null | undefined): string {
  if (!callbackUrl || !callbackUrl.startsWith('/') || callbackUrl.startsWith('//')) {
    return routes.dashboard
  }
  if (callbackUrl.includes('\\')) return routes.dashboard
  return callbackUrl
}
