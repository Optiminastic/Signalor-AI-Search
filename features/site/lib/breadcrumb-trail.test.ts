import { describe, expect, it } from 'vitest'

import { breadcrumbTrail } from './breadcrumb-trail'

const names = (path: string, current?: string): string[] =>
  breadcrumbTrail(path, current).map(item => item.name)

describe('breadcrumbTrail', () => {
  it('has nothing to show on the homepage', () => {
    expect(breadcrumbTrail('/')).toEqual([])
  })

  it('goes from home to a top-level page', () => {
    expect(names('/pricing')).toEqual(['Home', 'Pricing'])
    expect(names('/tools')).toEqual(['Home', 'Free tools'])
  })

  it('links the parent of an inner page', () => {
    expect(breadcrumbTrail('/tools/domain-rating')).toEqual([
      { name: 'Home', href: '/' },
      { name: 'Free tools', href: '/tools' },
      { name: 'Domain rating' },
    ])
  })

  it('does not link a group that has no page', () => {
    expect(breadcrumbTrail('/solutions/ecommerce')[1]).toEqual({ name: 'Solutions' })
  })

  it('uses the given name for pages the address cannot name', () => {
    expect(names('/blog/x-1', 'How AI picks sources')).toEqual([
      'Home',
      'Blog',
      'How AI picks sources',
    ])
  })
})
