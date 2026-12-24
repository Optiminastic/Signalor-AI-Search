import { describe, expect, it } from 'vitest'

import { withAdParams } from '@/features/site/lib/ad-params'

describe('withAdParams', () => {
  it('carries the Google Ads click id and campaign tags onto the link', () => {
    const href = withAdParams('/sign-up', '?gclid=abc123&utm_source=google&utm_campaign=geo')
    expect(href).toBe('/sign-up?gclid=abc123&utm_source=google&utm_campaign=geo')
  })

  it('carries the iOS and app click ids too', () => {
    expect(withAdParams('/sign-up', '?gbraid=g1&wbraid=w1&gad_source=1')).toBe(
      '/sign-up?gbraid=g1&wbraid=w1&gad_source=1',
    )
  })

  it('leaves the link alone when the page has no ad parameters', () => {
    expect(withAdParams('/sign-up', '')).toBe('/sign-up')
    expect(withAdParams('/sign-up', '?page=2&ref=x')).toBe('/sign-up')
  })

  it('copies only the known names, never anything else from the page URL', () => {
    const href = withAdParams('/sign-up', '?gclid=abc&next=https://evil.example&token=secret')
    expect(href).toBe('/sign-up?gclid=abc')
  })

  it('keeps what the link already says', () => {
    expect(withAdParams('/sign-up?plan=pro&gclid=own', '?gclid=other&utm_source=x')).toBe(
      '/sign-up?plan=pro&gclid=own&utm_source=x',
    )
  })

  it('drops an absurdly long value', () => {
    expect(withAdParams('/sign-up', `?gclid=${'a'.repeat(600)}`)).toBe('/sign-up')
  })
})
