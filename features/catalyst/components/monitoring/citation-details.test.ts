import { describe, expect, it } from 'vitest'

import {
  citationSummary,
  citedSources,
} from '@/features/catalyst/components/monitoring/citation-details'
import type { Citations } from '@/lib/api/analyzer'

const data: Citations = {
  total_citations: 20,
  brand_citations: 5,
  competitor_citations: 3,
  domains: [
    {
      domain: 'rival.com',
      total: 3,
      is_brand: false,
      is_competitor: true,
      sample_url: 'https://rival.com/x',
    },
    {
      domain: 'g2.com',
      total: 12,
      is_brand: false,
      is_competitor: false,
      sample_url: 'javascript:alert(1)',
    },
    { domain: 'acme.com', total: 5, is_brand: true, is_competitor: false, sample_url: '' },
  ],
}

describe('citation details', () => {
  it('splits totals into your site, rivals and third-party sites', () => {
    expect(citationSummary(data)).toMatchObject({
      total: 20,
      yours: 5,
      rivals: 3,
      other: 12,
      yoursPct: 25,
      rivalsPct: 15,
      otherPct: 60,
      sites: 3,
    })
  })

  it('orders sources by citations and tags whose site each is', () => {
    const rows = citedSources(data)
    expect(rows.map(r => [r.domain, r.kind, r.share])).toEqual([
      ['g2.com', 'other', 60],
      ['acme.com', 'yours', 25],
      ['rival.com', 'rival', 15],
    ])
  })

  it('only keeps http(s) example links', () => {
    const rows = citedSources(data)
    expect(rows[0].exampleUrl).toBe('')
    expect(rows[2].exampleUrl).toBe('https://rival.com/x')
  })
})
