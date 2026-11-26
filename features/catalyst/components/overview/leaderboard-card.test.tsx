import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { LeaderboardCard } from '@/features/catalyst/components/overview/LeaderboardCard'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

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

  it('ranks the brands with their value and the change since last time', () => {
    expect(html.indexOf('Profound')).toBeLessThan(html.indexOf('Signalor'))
    expect(html).toContain('24.3%')
    expect(html).toContain('>+0.4 pts<')
    expect(html).toContain('>-0.5 pts<')
  })

  it('marks your brand and brands new to the ranking', () => {
    expect(html).toContain('You')
    expect(html).toContain('>new<')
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
    expect(html).toContain('Change')
    expect(html).toContain('percentage points')
  })

  it('shows an empty state before the first analysis', () => {
    const empty = renderToStaticMarkup(<LeaderboardCard trend={{ ...TREND, leaders: [] }} />)
    expect(empty).toContain('No ranking yet')
  })
})
