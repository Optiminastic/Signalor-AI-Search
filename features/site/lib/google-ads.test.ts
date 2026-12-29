import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  consentBootstrapScript,
  consentUpdate,
  FRESH_SIGN_UP_MS,
  isFreshSignUp,
  reportLeadConversion,
  reportPurchaseConversion,
  reportSignUpConversion,
  whenAdsReady,
} from '@/features/site/lib/google-ads'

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

describe('reportPurchaseConversion', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the Purchase conversion with value, currency and transaction id', () => {
    const gtag = vi.fn()
    vi.stubGlobal('window', { gtag })
    reportPurchaseConversion({ value: 79.99, currency: 'GBP', transactionId: 'sub_123' })
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-18595040266/IUHdCPSiqtEdEIqY56JF',
      value: 79.99,
      currency: 'GBP',
      transaction_id: 'sub_123',
    })
  })

  it('does nothing when the tag has not loaded', () => {
    vi.stubGlobal('window', {})
    expect(() =>
      reportPurchaseConversion({ value: 1, currency: 'GBP', transactionId: 'x' }),
    ).not.toThrow()
  })
})

describe('whenAdsReady', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function stubWindow(ready: boolean): { markReady: () => void } {
    const win: Record<string, unknown> = {
      setInterval: globalThis.setInterval.bind(globalThis),
      clearInterval: globalThis.clearInterval.bind(globalThis),
      google_tag_manager: ready ? { 'AW-18595040266': {} } : {},
    }
    vi.stubGlobal('window', win)
    return { markReady: () => (win.google_tag_manager = { 'AW-18595040266': {} }) }
  }

  it('sends once the Ads tag has loaded', () => {
    vi.useFakeTimers()
    const { markReady } = stubWindow(false)
    const send = vi.fn()
    whenAdsReady(send)
    vi.advanceTimersByTime(1000)
    expect(send).not.toHaveBeenCalled()
    markReady()
    vi.advanceTimersByTime(500)
    expect(send).toHaveBeenCalledTimes(1)
  })

  it('gives up quietly when the tag never loads', () => {
    vi.useFakeTimers()
    stubWindow(false)
    const send = vi.fn()
    whenAdsReady(send)
    vi.advanceTimersByTime(30_000)
    expect(send).not.toHaveBeenCalled()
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

interface FakeWindow {
  dataLayer?: unknown[][]
  gtag?: (...args: unknown[]) => void
  localStorage: { getItem: (key: string) => string | null }
  document?: { cookie: string }
}

function runBootstrap(saved: string | null, cookie?: string): unknown[][] {
  const w: FakeWindow = { localStorage: { getItem: () => saved } }
  if (cookie !== undefined) w.document = { cookie }
  // The script is a self-calling function over `window`; give it the fake one.
  new Function('window', consentBootstrapScript())(w)
  return (w.dataLayer ?? []).map(args => Array.from(args))
}

describe('consentBootstrapScript', () => {
  it('denies everything by default before any tag, then starts gtag once', () => {
    const calls = runBootstrap(null)
    expect(calls.map(c => c.slice(0, 2))).toEqual([
      ['consent', 'default'],
      ['set', 'url_passthrough'],
      ['js', expect.any(Date)],
    ])
    expect(calls[0][2]).toMatchObject({
      ad_storage: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500,
    })
  })

  it("applies a returning visitor's saved choice before the first hit", () => {
    const saved = JSON.stringify({
      analytics: true,
      marketing: false,
      decidedAt: '2026-12-01T00:00:00Z',
    })
    const calls = runBootstrap(saved)
    expect(calls.map(c => c.slice(0, 2))).toEqual([
      ['consent', 'default'],
      ['set', 'url_passthrough'],
      ['consent', 'update'],
      ['js', expect.any(Date)],
    ])
    expect(calls[2][2]).toEqual({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'granted',
    })
  })

  it('ignores an undecided or unreadable saved choice', () => {
    expect(runBootstrap(JSON.stringify({ analytics: true, decidedAt: null }))).toHaveLength(3)
    expect(runBootstrap('{not json')).toHaveLength(3)
  })

  it('passes ad click ids through links while storage is denied', () => {
    expect(runBootstrap(null)[1]).toEqual(['set', 'url_passthrough', true])
  })

  it('honours a choice made on another signalor.ai site, read from the shared cookie', () => {
    const choice = { analytics: true, marketing: true, decidedAt: '2026-12-01T00:00:00Z' }
    const cookie = `theme=dark; signalor_consent=${encodeURIComponent(JSON.stringify(choice))}`
    const calls = runBootstrap(null, cookie)
    expect(calls[2].slice(0, 2)).toEqual(['consent', 'update'])
    expect(calls[2][2]).toMatchObject({ ad_storage: 'granted', analytics_storage: 'granted' })
  })

  it("prefers this site's own saved choice over the shared cookie", () => {
    const own = JSON.stringify({ analytics: false, marketing: false, decidedAt: '2026-12-02' })
    const other = { analytics: true, marketing: true, decidedAt: '2026-12-01' }
    const cookie = `signalor_consent=${encodeURIComponent(JSON.stringify(other))}`
    expect(runBootstrap(own, cookie)[2][2]).toMatchObject({ ad_storage: 'denied' })
  })

  it('stays denied when the shared cookie is missing or broken', () => {
    expect(runBootstrap(null, 'theme=dark')).toHaveLength(3)
    expect(runBootstrap(null, 'signalor_consent=%E0%A4%A')).toHaveLength(3)
  })
})

describe('sign-up conversion', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the Sign-up conversion with its own label', () => {
    const gtag = vi.fn()
    vi.stubGlobal('window', { gtag })
    reportSignUpConversion()
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-18595040266/BRbUCJqX7swdEIqY56JF',
      value: 1,
      currency: 'INR',
    })
  })

  it('counts only accounts created within the last hour', () => {
    const now = Date.parse('2026-12-15T12:00:00Z')
    expect(isFreshSignUp('2026-12-15T11:59:00Z', now)).toBe(true)
    expect(isFreshSignUp(new Date(now - FRESH_SIGN_UP_MS - 1), now)).toBe(false)
    expect(isFreshSignUp('2026-12-15T12:05:00Z', now)).toBe(false)
    expect(isFreshSignUp(undefined, now)).toBe(false)
    expect(isFreshSignUp('not a date', now)).toBe(false)
  })
})
