import { describe, expect, it } from 'vitest'

import { navQuery, readNav, withFilters } from './backlink-nav'

describe('backlink navigation', () => {
  it('reads tab, domain and filters from the address', () => {
    const state = readNav(new URLSearchParams('tab=backlinks&domain=rival.io&anchor=acme&page=2'))
    expect(state).toEqual({
      tab: 'backlinks',
      domain: 'rival.io',
      filters: { anchor: 'acme', page: '2' },
    })
  })

  it('falls back to the overview for an unknown tab', () => {
    expect(readNav(new URLSearchParams('tab=nope')).tab).toBe('overview')
  })

  it('builds a link that round-trips', () => {
    const target = { tab: 'backlinks' as const, domain: 'acme.com', filters: { anchor: 'a & b' } }
    expect(readNav(new URLSearchParams(navQuery(target).slice(1)))).toEqual(target)
  })

  it('drops cleared filters and resets the page on a filter change', () => {
    const state = readNav(new URLSearchParams('tab=anchors&q=x&page=3'))
    expect(withFilters(state, { q: undefined }).filters).toEqual({})
    expect(withFilters(state, { page: '4' }).filters).toEqual({ q: 'x', page: '4' })
  })
})
