import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { DataState } from '@/features/catalyst/components/DataState'
import { OverviewLoading } from '@/features/catalyst/components/overview/OverviewLoading'
import { LOADING_OVERVIEW, overviewReady } from '@/features/catalyst/overview-loading'

// Its links need the app router, which a static render doesn't have.
vi.mock('@/features/catalyst/components/overview/ManageCompetitorsLink', () => ({
  ManageCompetitorsLink: () => null,
}))
vi.mock('@/hooks/useBrandPath', () => ({ useBrandPath: () => (p: string) => `/${p}` }))
vi.mock('@/hooks/useGeoPillars', () => ({
  useGeoPillars: () => ({ data: undefined, isLoading: false, isError: false }),
}))

const done = { isLoading: false }

describe('OverviewLoading', () => {
  const html = renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <OverviewLoading />
    </QueryClientProvider>,
  )

  it('shows every card by name, still empty', () => {
    for (const title of ['GEO pillars', 'Competitors leaderboard', 'Site errors', 'AI Sentiment']) {
      expect(html).toContain(title)
    }
    expect(html).toContain('animate-pulse')
  })

  it('never says there is no data while it does not know yet', () => {
    expect(html).not.toMatch(/No [a-z ]+ yet|No earlier data|after your next analysis/)
  })
})

describe('overviewReady', () => {
  const { data, errors, slug } = LOADING_OVERVIEW
  const ready = {
    slug,
    errors: { ...errors, ...done },
    data: {
      ...data,
      layoutReady: true,
      kpis: data.kpis.map(k => ({ ...k, state: 'empty' as const })),
      trend: { ...data.trend, ...done },
      prompts: { ...data.prompts, ...done },
      changes: { ...data.changes, ...done },
      sentiment: { ...data.sentiment, ...done },
      domains: { ...data.domains, ...done },
    },
  }

  it('waits for every part', () => {
    expect(overviewReady(LOADING_OVERVIEW)).toBe(false)
    expect(overviewReady(ready)).toBe(true)
    expect(overviewReady({ ...ready, errors })).toBe(false)
    expect(overviewReady({ ...ready, data: { ...ready.data, kpis: data.kpis } })).toBe(false)
  })
})

describe('DataState', () => {
  it("shows the card's skeleton while loading and the content after", () => {
    const at = (isLoading: boolean): string =>
      renderToStaticMarkup(
        <DataState isLoading={isLoading} skeleton={<i>shape</i>}>
          content
        </DataState>,
      )
    expect(at(true)).toContain('shape')
    expect(at(true)).toContain('Loading')
    expect(at(false)).toBe('content')
  })
})

describe('TickBar', () => {
  it('lights its ticks from left to right', () => {
    const html = renderToStaticMarkup(<TickBar value={100} ticks={2} showValue={false} />)
    expect(html.indexOf('--cat-delay:0ms')).toBeLessThan(html.indexOf('--cat-delay:250ms'))
  })
})
