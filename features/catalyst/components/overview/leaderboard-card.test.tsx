import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { LeaderboardCard } from '@/features/catalyst/components/overview/LeaderboardCard'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

// The link needs the app router; this render-only test checks the rows.
vi.mock('@/features/catalyst/components/overview/ManageCompetitorsLink', () => ({
  ManageCompetitorsLink: () => null,
}))

const TREND: CompetitorTrend = {
  series: [],
  labels: [],
  yMax: 20,
  analyses: 2,
  totalAnalyses: 2,
  isLoading: false,
  isError: false,
  engines: [],
  leaders: [
    {
      key: 'p',
      name: 'Profound',
      domain: 'tryprofound.com',
      isBrand: false,
      value: 24.3,
      previous: 23.9,
      color: '#F06BAA',
    },
    {
      key: 's',
      name: 'Signalor',
      domain: 'signalor.ai',
      isBrand: true,
      value: 21.2,
      previous: 19.4,
      color: '#4F8EF7',
    },
    {
      key: 'o',
      name: 'Otterly',
      domain: 'otterly.ai',
      isBrand: false,
      value: 11.4,
      previous: 11.9,
      color: '#F59E42',
    },
    {
      key: 'n',
      name: 'Newcomer',
      domain: '',
      isBrand: false,
      value: 3,
      previous: null,
      color: '#a1a1aa',
    },
  ],
}

describe('LeaderboardCard', () => {
  const html = renderToStaticMarkup(<LeaderboardCard trend={TREND} />)

  it('ranks the brands, and both columns split 100 between them', () => {
    expect(html.indexOf('Profound')).toBeLessThan(html.indexOf('Signalor'))
    // each brand's part of 24.3 + 21.2 + 11.4 + 3 = 59.9, rounded so the column totals 100
    const shares = [...html.matchAll(/>(\d+(?:\.\d)?)%</g)].map(m => Number(m[1]))
    const visibility = shares.filter((_, i) => i % 2 === 0)
    const sov = shares.filter((_, i) => i % 2 === 1)
    expect(visibility).toEqual([40.6, 35.4, 19, 5])
    expect(sov).toEqual([40.6, 35.4, 19, 5])
    expect(Math.round(sov.reduce((a, b) => a + b, 0) * 10) / 10).toBe(100)
  })

  it('is titled as the competitors leaderboard', () => {
    expect(html).toContain('>Competitors leaderboard<')
  })

  it('marks your brand', () => {
    expect(html).toContain('You')
  })

  it('draws each meter in the brand colour, the leader full', () => {
    expect(html).toContain('background-color:#F06BAA')
  })

  it('shows each brand logo, a coloured monogram when the site is unknown', () => {
    expect(html).toContain('favicons?domain=tryprofound.com')
    expect(html).toMatch(/background:#a1a1aa[^>]*>N</)
  })

  it('names every column so the numbers explain themselves', () => {
    expect(html).toContain('>Brand<')
    expect(html).toContain('Visibility')
    expect(html).toContain('SOV')
    expect(html).toContain('Share of voice')
  })

  it('shows an empty state before the first analysis', () => {
    const empty = renderToStaticMarkup(<LeaderboardCard trend={{ ...TREND, leaders: [] }} />)
    expect(empty).toContain('No ranking yet')
  })
})
