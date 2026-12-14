import { afterEach, describe, expect, it, vi } from 'vitest'

import { consentUpdate, reportLeadConversion } from '@/features/site/lib/google-ads'

describe('reportLeadConversion', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the Submit lead form conversion; consent mode decides storage', () => {
    const gtag = vi.fn()
    vi.stubGlobal('window', { gtag })
    reportLeadConversion()
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-18595040266/WsBPCLDJ08cdEIqY56JF',
      value: 1,
      currency: 'INR',
    })
  })

  it('does nothing when the tag has not loaded', () => {
    vi.stubGlobal('window', {})
    expect(() => reportLeadConversion()).not.toThrow()
  })
})

describe('consentUpdate', () => {
  it('denies everything without consent', () => {
    expect(consentUpdate({ marketing: false, analytics: false })).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    })
  })

  it('grants ads and analytics separately', () => {
    expect(consentUpdate({ marketing: true, analytics: false })).toMatchObject({
      ad_storage: 'granted',
      ad_user_data: 'granted',
      analytics_storage: 'denied',
    })
    expect(consentUpdate({ marketing: false, analytics: true }).analytics_storage).toBe('granted')
  })
})
