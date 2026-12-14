import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/lib/api/client'
import { isUnauthenticated, redirectToSignIn, returnPath } from '@/lib/auth-redirect'

vi.mock('@/lib/auth-token', () => ({ clearAuthToken: vi.fn() }))

describe('isUnauthenticated', () => {
  it('is true only for a 401 from the API', () => {
    expect(isUnauthenticated(new ApiError('Authentication required.', 401))).toBe(true)
    expect(isUnauthenticated(new ApiError('Not found.', 404))).toBe(false)
    expect(isUnauthenticated(new Error('offline'))).toBe(false)
  })
})

describe('redirectToSignIn', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the user to sign-in with the page they were on, once', () => {
    const assign = vi.fn()
    const store = new Map<string, string>()
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
      },
      location: {
        pathname: '/dashboard/brands/x/settings',
        search: '?tab=a',
        origin: 'http://localhost:3001',
        assign,
      },
    })
    redirectToSignIn()
    redirectToSignIn()
    expect(assign).toHaveBeenCalledTimes(1)
    expect(assign).toHaveBeenCalledWith(
      'http://localhost:3001/sign-in?callbackUrl=%2Fdashboard%2Fbrands%2Fx%2Fsettings%3Ftab%3Da',
    )
  })
})

describe('returnPath', () => {
  it('keeps paths on this site and drops everything else', () => {
    expect(returnPath('/dashboard/brands/x/settings')).toBe('/dashboard/brands/x/settings')
    expect(returnPath(null)).toBe('/dashboard')
    expect(returnPath('https://evil.example')).toBe('/dashboard')
    expect(returnPath('//evil.example')).toBe('/dashboard')
    expect(returnPath('/\\evil.example')).toBe('/dashboard')
  })
})
