import { describe, expect, it } from 'vitest'

import { leadFilters, parseKind, serviceLabel, websiteHref } from '@/features/admin/lib/leads'

describe('parseKind', () => {
  it('defaults to growth for anything but enterprise', () => {
    expect(parseKind('enterprise')).toBe('enterprise')
    expect(parseKind(undefined)).toBe('growth')
    expect(parseKind('secret')).toBe('growth')
  })
})

describe('leadFilters', () => {
  const statuses = [{ value: 'new', label: 'New' }]
  it('adds the service filter only when the form has services', () => {
    const growth = leadFilters({ statuses, services: [{ value: 'seo', label: 'SEO' }] })
    expect(growth.map(f => f.name)).toEqual(['status', 'service', 'days'])
    expect(leadFilters({ statuses, services: [] }).map(f => f.name)).toEqual(['status', 'days'])
  })
})

describe('serviceLabel', () => {
  it('spells out all of the above', () => {
    expect(serviceLabel('geo')).toBe('GEO')
    expect(serviceLabel('all')).toBe('SEO, GEO, AEO')
  })
})

describe('websiteHref', () => {
  it('links only http(s) sites, adding https when missing', () => {
    expect(websiteHref('acme.com')).toBe('https://acme.com/')
    expect(websiteHref('http://a.io/x')).toBe('http://a.io/x')
    expect(websiteHref('javascript:alert(1)')).toBeNull()
    expect(websiteHref('  ')).toBeNull()
  })
})
