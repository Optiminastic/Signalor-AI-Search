import { afterEach, describe, expect, it, vi } from 'vitest'

import { asOwner, getViewAsOwner, setViewAsOwner, subscribeViewAs } from './view-as'

function stubSession(): void {
  const data = new Map<string, string>()
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    },
  })
}

describe('view as customer', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('stores the owner per tab, normalised, and notifies listeners', () => {
    stubSession()
    const listener = vi.fn()
    const stop = subscribeViewAs(listener)
    setViewAsOwner('  Owner@Customer.Test ')
    expect(getViewAsOwner()).toBe('owner@customer.test')
    setViewAsOwner(null)
    expect(getViewAsOwner()).toBeNull()
    expect(listener).toHaveBeenCalledTimes(2)
    stop()
  })

  it('is off outside the browser', () => {
    expect(getViewAsOwner()).toBeNull()
  })

  it('swaps the email a request sends, and leaves everything else alone', () => {
    const out = asOwner(
      { params: { email: 'me@signalor.ai', org_id: '3' }, body: { email: 'me@x', a: 1 } },
      'o@c.test',
    )
    expect(out.params).toEqual({ email: 'o@c.test', org_id: '3' })
    expect(out.body).toEqual({ email: 'o@c.test', a: 1 })
    expect(asOwner({ params: { org_id: '3' }, body: [1] }, 'o@c.test')).toEqual({
      params: { org_id: '3' },
      body: [1],
    })
  })
})
