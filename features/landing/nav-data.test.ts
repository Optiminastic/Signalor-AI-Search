import { describe, expect, it } from 'vitest'

import { PRICING_SECTION } from '@/features/landing/nav-data'

describe('PRICING_SECTION', () => {
  it('lists the three pricing models, each linking to its own pricing view', () => {
    expect(PRICING_SECTION.links.map(link => [link.label, link.href])).toEqual([
      ['Individual', '/pricing?audience=individual'],
      ['Brand', '/pricing?audience=brand'],
      ['Agency', '/pricing?audience=agency'],
    ])
  })
})
