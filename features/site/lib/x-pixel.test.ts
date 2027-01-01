// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const consent = vi.hoisted(() => ({ marketing: true }))
vi.mock('@/features/site/lib/stores/consent-store', () => ({
  useConsentStore: { getState: () => consent },
}))
vi.mock('@/lib/env', () => ({
  env: {
    NEXT_PUBLIC_X_PIXEL_ID: 'px_test',
    NEXT_PUBLIC_X_EVENT_SIGN_UP: 'tw-test-signup',
    NEXT_PUBLIC_X_EVENT_LEAD: 'tw-test-lead',
    NEXT_PUBLIC_X_EVENT_PURCHASE: '',
  },
}))

import {
  resetXPixelForTests,
  trackXConversion,
  trackXPageView,
  trackXPurchase,
  trackXSignUp,
} from '@/features/site/lib/x-pixel'

const queued = (): unknown[] => window.twq?.queue ?? []
const scripts = (): number =>
  document.querySelectorAll('script[src="https://static.ads-twitter.com/uwt.js"]').length

describe('the X Pixel', () => {
  beforeEach(() => {
    consent.marketing = true
    resetXPixelForTests()
    delete window.twq
    document.head.innerHTML = ''
  })

  it('loads nothing and sends nothing before the visitor accepts marketing cookies', () => {
    consent.marketing = false
    trackXPageView()
    trackXConversion('lead')
    expect(window.twq).toBeUndefined()
    expect(scripts()).toBe(0)
  })

  it('stays off when no pixel id is set', () => {
    trackXPageView('')
    expect(window.twq).toBeUndefined()
    expect(scripts()).toBe(0)
  })

  it('loads the script once, and starting it is the first page view', () => {
    trackXPageView()
    expect(scripts()).toBe(1)
    expect(queued()).toEqual([['config', 'px_test']])
    expect(window.twq?.dontSetCookie).toBe(true)
  })

  it('reports each later page as its own page view', () => {
    trackXPageView()
    trackXPageView()
    expect(scripts()).toBe(1)
    expect(queued()).toEqual([
      ['config', 'px_test'],
      ['track', 'PageView'],
    ])
  })

  it('reports a sign-up and a lead under the event ids from X', () => {
    trackXPageView()
    trackXSignUp('user_123')
    trackXConversion('lead')
    expect(queued().slice(1)).toEqual([
      ['event', 'tw-test-signup', { conversion_id: 'signup:user_123' }],
      ['event', 'tw-test-lead', {}],
    ])
  })

  it('drops a conversion whose event id is not set', () => {
    trackXPageView()
    trackXPurchase({ value: 2500, currency: 'INR', transactionId: 'sub_1' })
    expect(queued()).toEqual([['config', 'px_test']])
  })

  it('stops sending when consent is withdrawn', () => {
    trackXPageView()
    consent.marketing = false
    trackXPageView()
    trackXConversion('lead')
    expect(queued()).toEqual([['config', 'px_test']])
  })

  it('never sends a conversion for a pixel that was not started', () => {
    trackXSignUp('user_123')
    expect(window.twq).toBeUndefined()
  })

  it('hands calls to X directly once its script has loaded', () => {
    trackXPageView()
    const sent = vi.fn()
    if (window.twq) window.twq.exe = sent
    trackXConversion('lead')
    expect(sent).toHaveBeenCalledWith('event', 'tw-test-lead', {})
  })
})
