// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'

const consent = vi.hoisted(() => ({ marketing: true }))
vi.mock('@/features/site/lib/stores/consent-store', () => ({
  useConsentStore: { getState: () => consent },
}))
vi.mock('@/lib/env', () => ({ env: { NEXT_PUBLIC_REDDIT_PIXEL_ID: 'a2_test' } }))

import {
  resetRedditPixelForTests,
  startRedditPixel,
  trackRedditEvent,
  trackRedditPurchase,
  trackRedditSignUp,
} from '@/features/site/lib/reddit-pixel'

const queued = (): unknown[] => window.rdt?.callQueue ?? []
const scripts = (): number =>
  document.querySelectorAll('script[src="https://www.redditstatic.com/ads/pixel.js"]').length

describe('the Reddit Pixel', () => {
  beforeEach(() => {
    consent.marketing = true
    resetRedditPixelForTests()
    delete window.rdt
    document.head.innerHTML = ''
  })

  it('loads nothing and sends nothing before the visitor accepts marketing cookies', () => {
    consent.marketing = false
    expect(startRedditPixel()).toBe(false)
    trackRedditEvent('PageVisit')
    expect(window.rdt).toBeUndefined()
    expect(scripts()).toBe(0)
  })

  it('stays off when no pixel id is set', () => {
    expect(startRedditPixel('')).toBe(false)
    expect(scripts()).toBe(0)
  })

  it('loads the script once and starts with the pixel id', () => {
    expect(startRedditPixel()).toBe(true)
    expect(startRedditPixel()).toBe(true)
    expect(scripts()).toBe(1)
    expect(queued()).toEqual([['init', 'a2_test']])
  })

  it('reports a page visit, a sign-up and a lead', () => {
    startRedditPixel()
    trackRedditEvent('PageVisit')
    trackRedditSignUp('user_123')
    trackRedditEvent('Lead')
    expect(queued().slice(1)).toEqual([
      ['track', 'PageVisit'],
      ['track', 'SignUp', { conversionId: 'signup:user_123' }],
      ['track', 'Lead'],
    ])
  })

  it('reports a purchase with its amount, currency and a transaction id', () => {
    startRedditPixel()
    trackRedditPurchase({ value: 2500, currency: 'INR', transactionId: 'sub_1' })
    expect(queued().at(-1)).toEqual([
      'track',
      'Purchase',
      { value: 2500, currency: 'INR', conversionId: 'sub_1', itemCount: 1 },
    ])
  })

  it('stops sending when consent is withdrawn', () => {
    startRedditPixel()
    consent.marketing = false
    trackRedditEvent('Lead')
    expect(queued()).toEqual([['init', 'a2_test']])
  })

  it('never sends an event for a pixel that was not started', () => {
    trackRedditSignUp('user_123')
    expect(window.rdt).toBeUndefined()
  })

  it('hands events to Reddit directly once its script has loaded', () => {
    startRedditPixel()
    const sent = vi.fn()
    if (window.rdt) window.rdt.sendEvent = sent
    trackRedditEvent('Lead')
    expect(sent).toHaveBeenCalledWith('track', 'Lead')
  })
})
