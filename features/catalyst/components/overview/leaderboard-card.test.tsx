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

  it('ranks by visibility, shows the real visibility and splits 100 for share of voice', () => {
    // the names as shown (the hover text of a row also names its neighbours)
    expect(html.indexOf('>Profound<')).toBeLessThan(html.indexOf('>Signalor<'))
    const shares = [...html.matchAll(/>(\d+(?:\.\d)?)%</g)].map(m => Number(m[1]))
    const visibility = shares.filter((_, i) => i % 2 === 0)
    const sov = shares.filter((_, i) => i % 2 === 1)
    // visibility is each brand's own figure, so it does not total 100
    expect(visibility).toEqual([24.3, 21.2, 11.4, 3])
    // share of voice is each brand's part of 24.3 + 21.2 + 11.4 + 3 = 59.9, and totals 100
    expect(sov).toEqual([40.6, 35.4, 19, 5])
    expect(Math.round(sov.reduce((a, b) => a + b, 0) * 10) / 10).toBe(100)
  })

  it('says why each brand is where it is, on hover and to screen readers', () => {
    expect(html).toContain('title="#1: AI visibility 24.3%, 3.1 points ahead of Signalor."')
    expect(html).toContain('#2: AI visibility 21.2%, 3.1 points behind Profound.')
    expect(html).toContain('class="sr-only"')
  })

  it('states the ranking formula and that share of voice does not change the order', () => {
    expect(html).toContain('Ranked by AI visibility')
    expect(html).toContain('Share of voice never changes the order')
  })

  it('splits share of voice over the whole field and always lists your own brand', () => {
    const row = (i: number, isBrand = false) => ({
      key: `b${i}`,
      name: isBrand ? 'Mine' : `Rival ${i}`,
      domain: '',
      isBrand,
      previous: null,
      color: '#a1a1aa',
      value: 100 - i * 10,
      named: 10 - i,
      of: 10,
    })
    const leaders = [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => row(i)), row(8, true)]
    const long = renderToStaticMarkup(<LeaderboardCard trend={{ ...TREND, leaders }} />)
    expect(long.match(/<li /g)).toHaveLength(7)
    expect(long).toContain('>Mine<')
    expect(long).not.toContain('>Rival 6<')
    // 2 of the 54 mentions of all nine brands, the same figure as the Share of voice KPI
    expect(long).toContain('>3.7%<')
  })

  it('shows tied brands the same rank', () => {
    const row = { domain: '', isBrand: false, previous: null, color: '#a1a1aa', of: 25 }
    const tied = renderToStaticMarkup(
      <LeaderboardCard
        trend={{
          ...TREND,
          leaders: [
            { ...row, key: 'a', name: 'Alpha', value: 8, named: 2 },
            { ...row, key: 'b', name: 'Beta', value: 8, named: 2 },
            { ...row, key: 'c', name: 'Gamma', value: 0, named: 0 },
          ],
        }}
      />,
    )
    expect(tied).toContain('Tied at #1 with Beta')
    expect(tied).toContain('Tied at #1 with Alpha')
    expect(tied).toContain('#3: named in 0 of 25 tracked responses (0%)')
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
