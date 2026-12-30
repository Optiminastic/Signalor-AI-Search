import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { offpageSites } from '@/features/catalyst/components/actions/offpage-sites'
import { OffpageSiteRow } from '@/features/catalyst/components/actions/OffpageSiteRow'
import { applyRequest } from '@/hooks/useBacklinkRequest'
import { citationGapSchema, citationGapsSchema, type CitationGap } from '@/lib/api/prompts'

const OFFER = {
  id: 1,
  domain: 'sold.com',
  link_type: 'guest',
  link_type_label: 'Guest',
  credits: 900,
}
const gap = (domain: string, extra: object = {}): CitationGap =>
  citationGapSchema.parse({ domain, prompts_won: 2, ...extra })

function row(item: CitationGap, used = 0): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <OffpageSiteRow
        gap={item}
        slug="run"
        allowance={{ limit: 5, used }}
        onOrder={() => undefined}
      />
    </QueryClientProvider>,
  )
}

describe('offpageSites', () => {
  it('keeps sites that can be ordered or requested, orderable ones first', () => {
    const sites = offpageSites([
      gap('ask.com', { can_request: true }),
      gap('amazon.in'),
      gap('hidden.com', { can_request: true, status: 'dismissed' }),
      gap('sold.com', { offer: OFFER }),
      gap('asked.com', { request: 'working' }),
    ])
    expect(sites.map(s => s.domain)).toEqual(['sold.com', 'ask.com', 'asked.com'])
  })
})

describe('OffpageSiteRow', () => {
  it('offers an order on a site we sell and a request on one we don\u2019t', () => {
    expect(row(gap('sold.com', { offer: OFFER }))).toContain('Get placed')
    expect(row(gap('ask.com', { can_request: true }))).toContain('Request backlink')
    expect(row(gap('amazon.in'))).not.toContain('<button')
  })

  it('shows what became of a request', () => {
    expect(row(gap('a.com', { request: 'new' }))).toContain('Cancel')
    expect(row(gap('a.com', { request: 'working' }))).toContain('working on it')
    expect(row(gap('a.com', { request: 'declined' }))).toContain('couldn')
  })

  it('stops requests once the month\u2019s five are used', () => {
    expect(row(gap('ask.com', { can_request: true }), 5)).toContain('disabled=""')
  })
})

describe('applyRequest', () => {
  it('changes only the requested site, and the count', () => {
    const data = citationGapsSchema.parse({
      targets: [gap('a.com', { can_request: true }), gap('b.com', { can_request: true })],
      requests: { limit: 5, used: 0 },
    })
    const next = applyRequest(data, {
      domain: 'a.com',
      request: 'new',
      requests: { limit: 5, used: 1 },
    })
    expect(next.targets.map(t => [t.request, t.can_request])).toEqual([
      ['new', false],
      [null, true],
    ])
    expect(next.requests.used).toBe(1)
  })
})
