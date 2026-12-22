import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'

import { middleware } from '@/middleware'

/**
 * The auth gate, pinned against the lockout it caused.
 *
 * `getSessionCookie` proves a cookie was sent, never that it is still valid.
 * While /sign-in redirected away on cookie presence alone, a user whose session
 * had expired was sent to /dashboard — which waits forever on data gated behind
 * the session they no longer have — and bounced again on the way back. The
 * login page has to stay reachable no matter what cookie is in the jar.
 *
 * No `fetch` is mocked here: the middleware does not make one. An earlier
 * version validated the session over HTTP and its tests passed against a mocked
 * fetch while the real call could never succeed, so these assertions
 * deliberately cover only behaviour that runs for real.
 */

const STALE = 'better-auth.session_token=expired-value.signature'

function run(path: string, cookie?: string, host = 'signalor.ai'): Promise<Response> {
  const request = new NextRequest(`https://${host}${path}`, {
    headers: cookie ? { cookie, host } : { host },
  })
  return Promise.resolve(
    middleware(request, { waitUntil: (): void => undefined } as never),
  ) as Promise<Response>
}

describe('middleware auth gate', () => {
  it.each(['/sign-in', '/sign-up'])('keeps %s reachable with a stale cookie', async path => {
    const res = await run(path, STALE)
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
  })

  it.each(['/sign-in', '/sign-up'])('keeps %s reachable with no cookie', async path => {
    const res = await run(path)
    expect(res.status).toBe(200)
  })

  it('sends a visitor with no cookie away from a protected route', async () => {
    const res = await run('/dashboard')
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/sign-in?callbackUrl=%2Fdashboard')
  })

  it('preserves the intended destination in callbackUrl', async () => {
    const res = await run('/settings')
    expect(res.headers.get('location')).toContain('callbackUrl=%2Fsettings')
  })

  it('lets a cookie-bearing request reach a protected route', async () => {
    // Validity is the page's and the backend's business, never the edge's.
    const res = await run('/dashboard', STALE)
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
  })

  it('leaves public marketing routes alone', async () => {
    const res = await run('/pricing')
    expect(res.status).toBe(200)
    expect(res.headers.get('location')).toBeNull()
  })
})

describe('middleware get.signalor.ai host', () => {
  it.each(['get.signalor.ai', 'get.localhost:3002'])('rewrites / to /get on %s', async host => {
    const res = await run('/', undefined, host)
    expect(res.headers.get('x-middleware-rewrite')).toContain('/get')
  })

  it('leaves / alone on the main host', async () => {
    const res = await run('/')
    expect(res.headers.get('x-middleware-rewrite')).toBeNull()
  })

  it('does not rewrite other paths on the get host', async () => {
    const res = await run('/pricing', undefined, 'get.signalor.ai')
    expect(res.headers.get('x-middleware-rewrite')).toBeNull()
  })
})

describe('middleware get.signalor.ai app routes', () => {
  const GET_HOST = 'get.signalor.ai'

  it.each(['/sign-up', '/sign-in', '/onboarding', '/dashboard/acme', '/payments/success'])(
    'sends %s to the main site',
    async path => {
      const res = await run(path, undefined, GET_HOST)
      expect(res.status).toBe(307)
      const location = new URL(res.headers.get('location') ?? '')
      expect(location.pathname).toBe(path)
      expect(location.host).not.toBe(GET_HOST)
    },
  )

  it('keeps the ad click id and UTM tags on the redirect', async () => {
    const res = await run('/sign-up?gclid=abc123&utm_source=google', undefined, GET_HOST)
    const location = new URL(res.headers.get('location') ?? '')
    expect(location.searchParams.get('gclid')).toBe('abc123')
    expect(location.searchParams.get('utm_source')).toBe('google')
  })

  it('does not redirect the landing page or marketing pages', async () => {
    for (const path of ['/', '/pricing', '/tools']) {
      const res = await run(path, undefined, GET_HOST)
      expect(res.headers.get('location')).toBeNull()
    }
  })

  it('does not touch app routes on the main host', async () => {
    const res = await run('/sign-up')
    expect(res.status).toBe(200)
  })
})
