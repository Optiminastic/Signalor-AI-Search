import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GeoPillarsSummaryCard } from '@/features/catalyst/components/overview/GeoPillarsSummaryCard'
import { pillarColor } from '@/features/catalyst/geo-pillars'
import type { GeoBot, GeoPillar, GeoPillars } from '@/lib/api/geo-pillars'

const state = vi.hoisted(() => ({ data: undefined as unknown }))
vi.mock('@/hooks/useBrandPath', () => ({ useBrandPath: () => (p: string) => `/${p}` }))
vi.mock('@/hooks/useGeoPillars', () => ({
  useGeoPillars: () => ({ data: state.data, isLoading: false, isError: false }),
}))

const pillar = (key: string, score: number | null): GeoPillar => ({
  key,
  label: `Pillar ${key}`,
  max: 10,
  score,
  points: score === null ? null : score / 10,
  reason: score === null ? 'The website blocked our visit.' : '',
  checks: [],
})
const bot = (o: Partial<GeoBot>): GeoBot => ({
  bot: 'GPTBot',
  engine: 'ChatGPT',
  access: 'ok',
  status: 200,
  allowed: true,
  ...o,
})
const DATA: GeoPillars = {
  status: 'ready',
  value: 61.4,
  measured_points: 90,
  pillars: [pillar('a', 90), pillar('b', 20), pillar('c', null)],
  mentions: null,
  cited: null,
  bots: [
    bot({}),
    bot({ bot: 'ClaudeBot', engine: 'Claude', allowed: false }),
    bot({ bot: 'Bingbot', engine: 'Bing', access: 'unknown' }),
  ],
  llms_txt: null,
  measured_at: null,
}

describe('GeoPillarsSummaryCard', () => {
  beforeEach(() => {
    state.data = DATA
  })

  it('draws a ring per pillar with its score, the total, and links to the checks', () => {
    const html = renderToStaticMarkup(<GeoPillarsSummaryCard slug="run" />)
    expect(html).toContain('Pillar a: 90 out of 100')
    expect(html).toContain('pillar=b')
    expect(html).toContain('>61<')
    expect(html).toContain('1 of 2 AI services get in')
  })

  it('names the main AI engines and says which ones cannot get in', () => {
    const html = renderToStaticMarkup(<GeoPillarsSummaryCard slug="run" />)
    expect(html).toContain('GPTBot: Gets the page')
    expect(html).toContain('ClaudeBot: Blocked')
    expect(html).toContain('· Blocked')
    expect(html).toContain('and 1 more')
  })

  it('explains an unmeasured pillar instead of calling it 0', () => {
    const html = renderToStaticMarkup(<GeoPillarsSummaryCard slug="run" />)
    expect(html).toContain('The website blocked our visit.')
    expect(html).not.toContain('Pillar c: 0')
    expect(html).toContain('Based on 90 of 100 points')
  })

  it('says when scores come instead of showing zero', () => {
    state.data = { ...DATA, status: 'none', value: null }
    const html = renderToStaticMarkup(<GeoPillarsSummaryCard slug="run" />)
    expect(html).toContain('after your next analysis')
    expect(html).not.toContain('<svg viewBox="-12')
  })

  it('always writes each pillar name and score beside its ring, never in a list below', () => {
    const html = renderToStaticMarkup(<GeoPillarsSummaryCard slug="run" />)
    expect(html).toContain('text-anchor="end"')
    expect(html).toContain('Pillar a, <tspan')
    expect(html).toContain('Pillar c, <tspan')
    // No width makes the names switch to a list under the chart, and none hides them.
    expect(html).not.toContain('@[330px]')
    expect(html).not.toContain('size-2 shrink-0 rounded-full')
  })

  it('gives each pillar its own colour', () => {
    expect(new Set(Array.from({ length: 6 }, (_, i) => pillarColor(i))).size).toBe(6)
  })
})
