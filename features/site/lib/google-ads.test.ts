import { afterEach, describe, expect, it, vi } from 'vitest'

import { reportLeadConversion } from '@/features/site/lib/google-ads'
import { useConsentStore } from '@/features/site/lib/stores/consent-store'

function withGtag(): ReturnType<typeof vi.fn> {
  const gtag = vi.fn()
  vi.stubGlobal('window', { gtag })
  return gtag
}

describe('reportLeadConversion', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    useConsentStore.setState({ marketing: false })
  })

  it('sends the Submit lead form conversion with marketing consent', () => {
    const gtag = withGtag()
    useConsentStore.setState({ marketing: true })
    reportLeadConversion()
    expect(gtag).toHaveBeenCalledWith('event', 'conversion', {
      send_to: 'AW-18595040266/WsBPCLDJ08cdEIqY56JF',
      value: 1,
      currency: 'INR',
    })
  })

  it('sends nothing without marketing consent', () => {
    const gtag = withGtag()
    reportLeadConversion()
    expect(gtag).not.toHaveBeenCalled()
  })

  it('does nothing when the tag has not loaded', () => {
    vi.stubGlobal('window', {})
    useConsentStore.setState({ marketing: true })
    expect(() => reportLeadConversion()).not.toThrow()
  })
})
