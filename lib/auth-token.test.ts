import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type * as AuthToken from '@/lib/auth-token'

vi.mock('@/lib/env', () => ({ env: { NEXT_PUBLIC_APP_URL: 'https://app.test' } }))
vi.mock('@/lib/logger', () => ({
  createLogger: () => ({ warn: vi.fn(), debug: vi.fn(), error: vi.fn(), info: vi.fn() }),
}))

const HOUR_MS = 60 * 60 * 1000

/** A JWT-shaped string whose payload carries an `exp` an hour from now. */
function tokenFor(label: string): string {
  const payload = btoa(JSON.stringify({ exp: Math.floor((Date.now() + HOUR_MS) / 1000), label }))
  return `header.${payload}.signature`
}

function mockTokenEndpoint(...tokens: string[]): ReturnType<typeof vi.fn> {
  const queue = [...tokens]
  const fetchMock = vi.fn(async () => ({
    ok: true,
    json: async () => ({ token: queue.shift() ?? tokens[tokens.length - 1] }),
  }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

async function loadModule(): Promise<typeof AuthToken> {
  vi.resetModules()
  return import('@/lib/auth-token')
}

describe('getAuthToken', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reuses the cached token instead of fetching one per request', async () => {
    const fetchMock = mockTokenEndpoint(tokenFor('account-a'))
    const { getAuthToken } = await loadModule()

    const first = await getAuthToken()
    const second = await getAuthToken()

    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('fetches again when asked for a fresh token, and the fresh one replaces the cache', async () => {
    const accountA = tokenFor('account-a')
    const accountB = tokenFor('account-b')
    const fetchMock = mockTokenEndpoint(accountA, accountB)
    const { getAuthToken } = await loadModule()

    expect(await getAuthToken()).toBe(accountA)
    expect(await getAuthToken({ fresh: true })).toBe(accountB)

    expect(fetchMock).toHaveBeenCalledTimes(2)
    // Everything after a fresh fetch must use the new token, not the stale one.
    expect(await getAuthToken()).toBe(accountB)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('drops a stale token when the fresh fetch finds the visitor signed out', async () => {
    const accountA = tokenFor('account-a')
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: accountA }) })
      .mockResolvedValueOnce({ ok: false, json: async () => ({}) })
    vi.stubGlobal('fetch', fetchMock)
    const { getAuthToken } = await loadModule()

    expect(await getAuthToken()).toBe(accountA)
    expect(await getAuthToken({ fresh: true })).toBeNull()
    // The signed-out result must not leave the old account's token behind.
    expect(await getAuthToken()).toBeNull()
  })

  it('fetches again after the cache is cleared', async () => {
    const fetchMock = mockTokenEndpoint(tokenFor('account-a'), tokenFor('account-b'))
    const { getAuthToken, clearAuthToken } = await loadModule()

    await getAuthToken()
    clearAuthToken()
    await getAuthToken()

    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
