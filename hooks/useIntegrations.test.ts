import { describe, expect, it } from 'vitest'

import { boundTo, needsChoice } from '@/hooks/useIntegrations'

describe('boundTo', () => {
  it('names the property an integration reads from', () => {
    expect(boundTo('google-analytics', { property_id: '123', property_name: 'Acme GA4' })).toBe(
      'Acme GA4',
    )
    expect(boundTo('google-analytics', { property_id: '123' })).toBe('123')
    expect(boundTo('search-console', { site_url: 'sc-domain:acme.com' })).toBe('sc-domain:acme.com')
    expect(boundTo('woocommerce', { site_name: 'Acme Store', site_url: 'https://a.co' })).toBe(
      'Acme Store',
    )
  })

  it('is empty when nothing is known, or the value is not text', () => {
    expect(boundTo('search-console', {})).toBe('')
    expect(boundTo('shopify', { shop_domain: 42 })).toBe('')
    expect(boundTo('zapier', { anything: 'x' })).toBe('')
  })
})

describe('needsChoice', () => {
  it('is true for a Google sign-in with no property chosen', () => {
    expect(needsChoice('google-analytics', {})).toBe(true)
    expect(needsChoice('search-console', { site_url: '' })).toBe(true)
  })

  it('is false once a property is chosen, and for integrations with nothing to choose', () => {
    expect(needsChoice('google-analytics', { property_id: '123' })).toBe(false)
    expect(needsChoice('shopify', {})).toBe(false)
  })
})
