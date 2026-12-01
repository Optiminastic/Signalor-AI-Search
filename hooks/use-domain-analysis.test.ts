import { describe, expect, it } from 'vitest'

import { toCitedDomains } from '@/hooks/useDomainAnalysis'
import { domainAnalysisSchema } from '@/lib/api/domains'

describe('domain analysis wiring', () => {
  it('parses the backend payload and keeps known categories', () => {
    const response = domainAnalysisSchema.parse({
      domains: [
        { domain: 'reddit.com', citations: 4, category: 'social' },
        { domain: 'brand.in', citations: 3, category: 'brand' },
        { domain: 'newsite.in', citations: 1, category: null },
      ],
      pending: 1,
    })
    expect(toCitedDomains(response)).toEqual([
      { domain: 'reddit.com', citations: 4, category: 'social' },
      { domain: 'brand.in', citations: 3, category: 'brand' },
      { domain: 'newsite.in', citations: 1, category: null },
    ])
  })

  it('treats a category the dashboard does not know as not yet classified', () => {
    const response = domainAnalysisSchema.parse({
      domains: [{ domain: 'x.com', citations: 2, category: 'podcasts' }],
      pending: 0,
    })
    expect(toCitedDomains(response)[0].category).toBeNull()
  })

  it('rejects a malformed payload', () => {
    expect(() => domainAnalysisSchema.parse({ domains: [{ domain: 'x.com' }] })).toThrow()
  })
})
