import { describe, expect, it } from 'vitest'

import {
  engineKey,
  siteAuditChanges,
  siteAuditEngines,
  siteAuditErrors,
  siteAuditKpis,
  siteAuditLeaders,
  siteAuditPillars,
  siteAuditPrompts,
  siteAuditSeries,
  siteAuditYMax,
} from '@/features/catalyst/overview-site-audit'
import type { Kpi } from '@/hooks/useOverviewKpis'
import { siteAuditOverviewSchema } from '@/lib/api/siteAudit'

const OV = siteAuditOverviewSchema.parse({
  domain: 'acme.com',
  kpis: { ai_visibility: 12.5, share_of_voice: 20, citation_share: 1.1, sentiment: null },
  kpis_previous: { ai_visibility: 10, share_of_voice: 25, citation_share: null, sentiment: null },
  leaderboard: [
    { name: 'Rival', domain: 'rival.com', is_you: false, visibility: 40, previous: 30 },
    { name: 'Acme', is_you: true, visibility: 12.5, previous: null },
  ],
  engines: [{ engine: 'ChatGPT', visibility: 25, rank: 2, of: 3 }],
  prompt_performance: {
    top: [],
    rows: [
      {
        prompt: 'best tools',
        engines: { ChatGPT: true, Google: false },
        visibility: 50,
        position: 2,
      },
      { prompt: 'how to', engines: { ChatGPT: false }, visibility: 0, position: null },
    ],
  },
  citations: {
    has_previous: true,
    sources: [
      {
        domain: 'dev.to',
        count: 3,
        share: 10,
        change: -2.5,
        status: 'decreased',
        is_you: false,
        is_competitor: false,
      },
    ],
  },
  errors: {
    pages_crawled: 54,
    counts: { critical: 1, warning: 2, notice: 0 },
    top: [{ severity: 'critical', text: 'Page returns a 4xx error' }],
    broken_links: 1,
    redirects: 0,
    security: 0,
  },
})

const kpi = (key: Kpi['key']): Kpi =>
  ({
    key,
    label: key,
    help: '',
    color: '#000',
    value: 99,
    previous: 98,
    unit: '%',
    changeUnit: 'pts',
    comparedWith: '',
    state: 'ready',
  }) as Kpi

describe('overview-site-audit', () => {
  it('keeps the live visibility, share of voice and citation share when there are answers', () => {
    const out = siteAuditKpis(
      [kpi('visibility'), kpi('sov'), kpi('citations'), kpi('sentiment'), kpi('traffic')],
      OV,
    )
    expect(out.map(k => k.value)).toEqual([99, 99, 99, 99, 99])
  })

  it('stands the analysis snapshot in only while there are no live answers', () => {
    const empty = (key: Kpi['key']): Kpi => ({
      ...kpi(key),
      value: null,
      previous: null,
      state: 'empty',
    })
    const out = siteAuditKpis(
      [empty('visibility'), empty('sov'), empty('citations'), kpi('sentiment'), kpi('traffic')],
      OV,
    )
    expect(out.map(k => [k.value, k.previous])).toEqual([
      [12.5, 10],
      [20, 25],
      [1.1, null],
      [99, 98],
      [99, 98],
    ])
  })

  it('ranks the leaderboard from the live answers when there are any', () => {
    const live = [
      { name: 'Rival', url: 'https://rival.com', is_you: false, visibility: 50 },
      { name: 'Acme', url: 'https://www.acme.com/', is_you: true, visibility: 25 },
    ]
    const leaders = siteAuditLeaders(OV, [], live)
    expect(leaders.map(l => [l.name, l.value, l.domain, l.isBrand])).toEqual([
      ['Rival', 50, 'rival.com', false],
      ['Acme', 25, 'acme.com', true],
    ])
    // No live answers yet (every visibility null): the snapshot's leaderboard.
    const none = live.map(l => ({ ...l, visibility: null }))
    expect(siteAuditLeaders(OV, [], none)[0]).toMatchObject({ name: 'Rival', value: 40 })
  })

  it('shows the live visibility on the AI visibility pillar so ring and tile agree', () => {
    const ov = siteAuditOverviewSchema.parse({
      signalor: {
        pillars: [
          { key: 'content', label: 'Content', score: 87, weight: 0.25 },
          { key: 'ai_visibility', label: 'AI visibility', score: 8, weight: 0.1 },
        ],
      },
    })
    expect(siteAuditPillars(ov, 13.3).map(p => p.value)).toEqual([87, 13.3])
    expect(siteAuditPillars(ov).map(p => p.value)).toEqual([87, 8])
  })

  it('draws the brand first and colours leaders like their chart series', () => {
    const series = siteAuditSeries([{ date: '2026-12-07', overview: OV }])
    expect(series.map(s => [s.label, s.isBrand, s.points])).toEqual([
      ['Acme', true, [12.5]],
      ['Rival', false, [40]],
    ])
    const leaders = siteAuditLeaders(OV, series)
    expect(leaders[0]).toMatchObject({
      name: 'Rival',
      value: 40,
      previous: 30,
      color: series[1]?.color,
    })
    expect(leaders[1]).toMatchObject({ name: 'Acme', isBrand: true, domain: 'acme.com' })
  })

  it('gives competitors the domain the Site Audit reported, for their logos', () => {
    const leaders = siteAuditLeaders(OV, siteAuditSeries([{ date: '2026-12-07', overview: OV }]))
    expect(leaders.map(l => [l.name, l.domain])).toEqual([
      ['Rival', 'rival.com'],
      ['Acme', 'acme.com'],
    ])
  })

  it('draws one bar per analysis and only players present in every one', () => {
    const earlier = siteAuditOverviewSchema.parse({
      ...OV,
      leaderboard: [{ name: 'Acme', is_you: true, visibility: 10, previous: null }],
    })
    const series = siteAuditSeries([
      { date: '2026-12-06', overview: earlier },
      { date: '2026-12-07', overview: OV },
    ])
    // Rival was not on the earlier leaderboard, so it is left out rather than drawn as 0.
    expect(series.map(s => [s.label, s.points])).toEqual([['Acme', [10, 12.5]]])
    expect(siteAuditYMax(series)).toBe(20)
  })

  it('lists the scored GEO pillars and leaves unmeasured ones out', () => {
    const ov = siteAuditOverviewSchema.parse({
      signalor: {
        pillars: [
          { key: 'content', label: 'Content', score: 87, weight: 0.25 },
          { key: 'ai_visibility', label: 'AI visibility', score: null, weight: 0.1 },
        ],
      },
    })
    expect(siteAuditPillars(ov)).toEqual([{ key: 'content', label: 'Content', value: 87 }])
    expect(siteAuditPillars(siteAuditOverviewSchema.parse({}))).toEqual([])
  })

  it('uses the lowercase engine keys the logos expect', () => {
    expect(engineKey('Meta Llama')).toBe('metallama')
    expect(siteAuditEngines(OV)).toEqual([
      { engine: 'chatgpt', value: 25, previous: null, rank: 2, of: 3 },
    ])
  })

  it('builds prompt performance over every prompt with named / missed / none per engine', () => {
    const p = siteAuditPrompts(OV)
    expect(p.engines).toEqual(['chatgpt', 'google'])
    expect(p.named).toBe(1)
    expect(p.prompts[0]).toMatchObject({
      prompt: 'best tools',
      hits: ['named', 'missed'],
      avgPosition: 2,
    })
    expect(p.prompts[1]?.hits).toEqual(['missed', 'none'])
  })

  it('works out the previous citation share from the change', () => {
    expect(siteAuditChanges(OV)).toEqual({
      hasPrevious: true,
      rows: [
        {
          domain: 'dev.to',
          isBrand: false,
          isCompetitor: false,
          count: 3,
          share: 10,
          previousShare: 12.5,
          change: -2.5,
          status: 'decreased',
        },
      ],
    })
  })

  it('maps site errors onto the errors card', () => {
    expect(siteAuditErrors(OV)).toEqual({
      critical: 1,
      warning: 2,
      notice: 0,
      top: [{ severity: 'critical', text: 'Page returns a 4xx error' }],
      brokenLinks: 1,
      redirects: 0,
      security: 0,
      pagesCrawled: 54,
    })
  })
})
