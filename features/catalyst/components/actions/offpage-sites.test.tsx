import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import {
  topOffpageSites,
  withoutListedSites,
} from '@/features/catalyst/components/actions/offpage-sites'
import { OffpageRow } from '@/features/catalyst/components/actions/OffpageTable'
import { applyRequest } from '@/hooks/useBacklinkRequest'
import type { AgentAction } from '@/lib/api/agent'
import { citationGapSchema, citationGapsSchema, type CitationGap } from '@/lib/api/prompts'

vi.mock('@/components/TransitionLink', () => ({
  TransitionLink: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

const OFFER = {
  id: 1,
  domain: 'sold.com',
  link_type: 'guest',
  link_type_label: 'Guest',
  credits: 900,
}
const SIMILAR = { ...OFFER, id: 2, domain: 'topic.com', credits: 500 }
const gap = (domain: string, extra: object = {}): CitationGap =>
  citationGapSchema.parse({ domain, prompts_won: 2, ...extra })

function row(item: CitationGap, used = 0): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <OffpageRow gap={item} slug="run" allowance={{ limit: 5, used }} />
    </QueryClientProvider>,
  )
}

describe('topOffpageSites', () => {
  it('leaves out shops, hidden sites and refused requests', () => {
    const sites = topOffpageSites([
      gap('amazon.in', { similar: SIMILAR, category: 'marketplaces' }),
      gap('slack.com', { category: 'brand' }),
      gap('hidden.com', { can_request: true, status: 'dismissed' }),
      gap('refused.com', { request: 'declined' }),
      gap('asked.com', { request: 'working' }),
    ])
    expect(sites.map(s => s.domain)).toEqual(['asked.com'])
  })

  it('keeps three: sites we sell, then ones with an alternative, then the rest', () => {
    const sites = topOffpageSites([
      gap('ask.com', { can_request: true }),
      gap('ask2.com', { can_request: true }),
      gap('alt.com', { can_request: true, similar: SIMILAR }),
      gap('sold.com', { offer: OFFER }),
    ])
    expect(sites.map(s => s.domain)).toEqual(['sold.com', 'alt.com', 'ask.com'])
  })
})

describe('a site nobody can be placed on', () => {
  const blocked = gap('slack.com', { category: 'brand', similar: SIMILAR })

  it('is listed only for the similar site we sell, never on request', () => {
    expect(topOffpageSites([blocked]).map(s => s.domain)).toEqual(['slack.com'])
    expect(row(blocked)).toContain('topic.com')
    expect(row(blocked)).not.toContain('Request<')
  })

  it('takes its "Get mentioned on" task out of the plan', () => {
    const task = { title: 'Get mentioned on slack.com' } as AgentAction
    const open = { title: 'Get mentioned on blog.net' } as AgentAction
    const cited = [gap('slack.com'), gap('blog.net', { can_request: true })]
    expect(withoutListedSites([task, open], [], cited)).toEqual([open])
  })
})

describe('citationGapsSchema', () => {
  it('skips the rows blanked out for an unpaid account', () => {
    const blank = { domain: 'xxxxxxxx', status: 'xxxxxxxx', match: 'xxxxxxxx', locked: true }
    const data = citationGapsSchema.parse({ targets: [gap('real.com'), blank] })
    expect(data.targets.map(t => t.domain)).toEqual(['real.com'])
    expect(citationGapsSchema.parse({}).targets).toEqual([])
  })
})

describe('withoutListedSites', () => {
  it('drops the plan\u2019s task for a site already listed, and keeps the rest', () => {
    const task = (title: string): AgentAction => ({ title }) as AgentAction
    const tasks = ['Get mentioned on Ask.com', 'Get mentioned on other.com', 'Close the gap']
    expect(withoutListedSites(tasks.map(task), [gap('ask.com')], []).map(t => t.title)).toEqual([
      'Get mentioned on other.com',
      'Close the gap',
    ])
  })
})

describe('OffpageRow', () => {
  it('offers an order on a site we sell and a request on one we don\u2019t', () => {
    expect(row(gap('sold.com', { offer: OFFER }))).toContain('Get placed')
    expect(row(gap('ask.com', { can_request: true }))).toContain('Request<')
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

describe('the inventory match', () => {
  it('opens the site\u2019s own page from Get placed', () => {
    const html = row(gap('sold.com', { offer: OFFER, match: 'exact' }))
    expect(html).toContain('Exact match')
    expect(html).toContain('tab=marketplace&amp;site=sold.com')
  })

  it('gives the alternative its own Get placed, never the cited site', () => {
    const html = row(gap('ask.com', { can_request: true, match: 'similar', similar: SIMILAR }))
    expect(html).toContain('site=topic.com')
    expect(html).not.toContain('site=ask.com')
    expect(html).toContain('Similar match')
    expect(html).not.toContain('Exact match')
  })

  it('names an exact match only once, and its price once', () => {
    const html = row(gap('sold.com', { offer: OFFER, match: 'exact' }))
    expect(html.match(/>sold\.com</g)).toHaveLength(1)
    expect(html).not.toContain('Get placed ·')
  })

  it('shows both buttons when we sell the site and a similar one', () => {
    const html = row(gap('sold.com', { offer: OFFER, match: 'exact', similar: SIMILAR }))
    expect(html.match(/>Get placed</g)).toHaveLength(2)
  })

  it('calls a site without a match "On request"', () => {
    const html = row(gap('ask.com', { can_request: true, match: 'none' }))
    expect(html).toContain('On request')
    expect(html).not.toMatch(/match/i)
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
