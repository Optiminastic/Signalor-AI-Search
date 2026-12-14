import { ApiError } from '@/lib/api/client'
import { clearAuthToken } from '@/lib/auth-token'
import { routes } from '@/lib/routes'

let redirecting = false

const LAST_REDIRECT_KEY = 'signalor:auth-redirect-at'
// A second refusal this soon after signing in means the login itself isn't accepted
// (a server setup problem), so sending the user back to sign-in would only loop.
const LOOP_WINDOW_MS = 2 * 60_000

function redirectedRecently(): boolean {
  try {
    const at = Number(window.sessionStorage.getItem(LAST_REDIRECT_KEY))
    return Number.isFinite(at) && Date.now() - at < LOOP_WINDOW_MS
  } catch {
    return false
  }
}

function rememberRedirect(): void {
  try {
    window.sessionStorage.setItem(LAST_REDIRECT_KEY, String(Date.now()))
  } catch {
    // Storage blocked: the redirect still works, only the loop guard is lost.
  }
}

/** True when the backend refused the call because the caller isn't signed in (or the login expired). */
export function isUnauthenticated(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

/**
 * Send the user to sign in, remembering where they were. Uses the same
 * `callbackUrl` parameter as the middleware's redirect. Runs once, however many
 * calls fail together, and not again within two minutes, so a login the server
 * won't accept shows its error instead of looping through sign-in.
 */
export function redirectToSignIn(): void {
  if (typeof window === 'undefined' || redirecting || redirectedRecently()) return
  redirecting = true
  rememberRedirect()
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
