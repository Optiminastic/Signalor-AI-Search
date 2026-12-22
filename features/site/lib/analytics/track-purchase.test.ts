import { describe, expect, it, vi } from 'vitest'

import { fallbackTransactionId, purchaseValue, trackPurchase } from './track-purchase'

describe('fallbackTransactionId', () => {
  it('never contains the email and is stable per customer', async () => {
    const id = await fallbackTransactionId(' Jane@Acme.com ')
    expect(id).toMatch(/^user:[0-9a-f]{32}$/)
    expect(id).not.toContain('jane')
    expect(await fallbackTransactionId('jane@acme.com')).toBe(id)
    expect(await fallbackTransactionId('other@acme.com')).not.toBe(id)
  })
})

describe('purchaseValue', () => {
  const paid = { transaction_id: 'sub_1', plan: 'agency', trial: false }

  it('uses what the checkout charged, in its currency', () => {
    expect(purchaseValue({ ...paid, value: 89.97, currency: 'usd' }, 29)).toEqual({
      value: 89.97,
      currency: 'USD',
    })
  })

  it('falls back to the GBP list price when the amount is unknown', () => {
    expect(purchaseValue({ ...paid, value: null, currency: null }, 29)).toEqual({
      value: 29,
      currency: 'GBP',
    })
    expect(purchaseValue(undefined, 29)).toEqual({ value: 29, currency: 'GBP' })
  })
})

describe('trackPurchase', () => {
  it('does not report a free trial as a purchase', async () => {
    const gtag = vi.fn()
    vi.stubGlobal('gtag', gtag)
    await trackPurchase({
      email: 'jane@acme.com',
      subscriptionId: 'sub_1',
      purchase: { transaction_id: 'sub_1', plan: 'pro', trial: true, value: null, currency: null },
    })
    expect(gtag).not.toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
