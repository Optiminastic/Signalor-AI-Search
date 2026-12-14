import { describe, expect, it, vi } from 'vitest'

import { sameWebsite, settingsError, withProtocol } from '@/hooks/useBrandSettings'
import { ApiError } from '@/lib/api/client'

vi.mock('@/lib/auth-token', () => ({ getAuthToken: vi.fn() }))
vi.mock('@/lib/auth-client', () => ({ useSession: vi.fn() }))

describe('withProtocol', () => {
  it('adds https:// to a bare domain and leaves full addresses alone', () => {
    expect(withProtocol(' scrnstudio.in ')).toBe('https://scrnstudio.in')
    expect(withProtocol('http://a.com')).toBe('http://a.com')
    expect(withProtocol('   ')).toBe('')
  })
})

describe('settingsError', () => {
  it("shows the backend's own message, including a field error list", () => {
    const err = (data: unknown): ApiError =>
      Object.assign(Object.create(ApiError.prototype), { data })
    expect(settingsError(err({ detail: 'Brand not found.' }), 'x')).toBe('Brand not found.')
    expect(settingsError(err({ url: ['Enter a valid URL.'] }), 'x')).toBe('Enter a valid URL.')
    expect(settingsError(new Error('boom'), 'Could not save.')).toBe('Could not save.')
  })
})

describe('sameWebsite', () => {
  it('treats http/https, www and a trailing slash as the same site', () => {
    expect(sameWebsite('scrnstudio.in', 'https://www.scrnstudio.in/')).toBe(true)
    expect(sameWebsite('Scrnstudio.in', 'http://scrnstudio.in')).toBe(true)
    expect(sameWebsite('scrnstudio.in', 'scrnstudio.com')).toBe(false)
    expect(sameWebsite('shop.scrnstudio.in', 'scrnstudio.in')).toBe(false)
  })
})
