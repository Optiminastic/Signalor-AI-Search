import { describe, expect, it } from 'vitest'

import { consentCookieDomain, consentFromCookies } from '@/features/site/lib/stores/consent-store'

describe('consentCookieDomain', () => {
  it('shares the choice across every signalor.ai site', () => {
    for (const host of ['signalor.ai', 'www.signalor.ai', 'use.signalor.ai', 'TRY.signalor.ai']) {
      expect(consentCookieDomain(host)).toBe('.signalor.ai')
    }
  })

  it('keeps it on one host anywhere else, including look-alike domains', () => {
    for (const host of ['localhost', 'use.localhost', 'notsignalor.ai', 'signalor.ai.evil.com']) {
      expect(consentCookieDomain(host)).toBe('')
    }
  })
})

describe('consentFromCookies', () => {
  const choice = JSON.stringify({ analytics: true, marketing: true, decidedAt: '2026-12-01' })

  it('finds the choice among other cookies', () => {
    const cookies = `theme=dark; signalor_consent=${encodeURIComponent(choice)}; x=1`
    expect(consentFromCookies(cookies)).toBe(choice)
  })

  it('returns nothing when it is absent, empty or not decodable', () => {
    expect(consentFromCookies('theme=dark')).toBeNull()
    expect(consentFromCookies('signalor_consent=')).toBeNull()
    expect(consentFromCookies('signalor_consent=%E0%A4%A')).toBeNull()
  })

  it('does not match a cookie whose name merely ends the same way', () => {
    expect(consentFromCookies(`not_signalor_consent=${encodeURIComponent(choice)}`)).toBeNull()
  })
})
