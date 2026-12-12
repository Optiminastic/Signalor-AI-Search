import { describe, expect, it } from 'vitest'

import { formatCredits, formatTraffic, orderFormProblem, siteHost } from './marketplace-format'

describe('marketplace formatting', () => {
  it('formats credits with singular and plural', () => {
    expect(formatCredits(12500)).toBe('12,500 credits')
    expect(formatCredits(1)).toBe('1 credit')
  })

  it('shortens traffic', () => {
    expect(formatTraffic(null)).toBe('—')
    expect(formatTraffic(950)).toBe('950')
    expect(formatTraffic(120_400)).toBe('120K')
    expect(formatTraffic(2_000_000)).toBe('2M')
  })

  it('reads the host from a brand url', () => {
    expect(siteHost('https://www.acme.com/shop')).toBe('acme.com')
    expect(siteHost('acme.com')).toBe('acme.com')
    expect(siteHost(undefined)).toBe('')
  })
})

describe('orderFormProblem', () => {
  const ok = { targetUrl: 'https://acme.com/p', anchorText: 'phone cases' }

  it('accepts a page on the brand site or a subdomain', () => {
    expect(orderFormProblem(ok, 'acme.com')).toBeNull()
    expect(orderFormProblem({ ...ok, targetUrl: 'https://shop.acme.com/x' }, 'acme.com')).toBeNull()
  })

  it('refuses other sites, missing schemes and empty anchors', () => {
    expect(orderFormProblem({ ...ok, targetUrl: 'https://other.com' }, 'acme.com')).toMatch(
      /your own site/,
    )
    expect(orderFormProblem({ ...ok, targetUrl: 'acme.com/p' }, 'acme.com')).toMatch(/https/)
    expect(orderFormProblem({ ...ok, anchorText: '  ' }, 'acme.com')).toMatch(/link text/)
  })
})
