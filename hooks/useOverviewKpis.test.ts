import { describe, expect, it } from 'vitest'

import { answersDetail, toValues } from '@/hooks/useOverviewKpis'
import type { OverviewKpis } from '@/lib/api/kpis'

describe('answersDetail', () => {
  it('says how many responses mentioned you and how many cited your site', () => {
    expect(answersDetail({ current: 15, naming: 12, naming_cited: 12 })).toBe(
      '12 of 15 responses mentioned you, 12 with a citation',
    )
  })

  it('leaves out the citation part when the server does not send it', () => {
    expect(answersDetail({ current: 15, naming: 3 })).toBe('3 of 15 responses mentioned you')
  })

  it('shows nothing before any answer has run', () => {
    expect(answersDetail({ current: 0, naming: 0, naming_cited: 0 })).toBeUndefined()
    expect(answersDetail(undefined)).toBeUndefined()
  })
})

const kpi = (value: number | null) => ({ value, previous: null, change: null, unit: '%' })
const KPIS: OverviewKpis = {
  ai_visibility: kpi(80),
  share_of_voice: kpi(80),
  competitive_share_of_voice: kpi(27.3),
  citation_share: kpi(10),
  sentiment: kpi(70),
  ai_traffic: { state: 'empty', value: null },
  leaderboard: [],
}

describe('share of voice tile', () => {
  it('shows your share of all brand mentions, like your Leaderboard row', () => {
    expect(toValues(KPIS, false)[1].value).toBe(27.3)
  })

  it('falls back to share_of_voice when the server does not send the competitive one', () => {
    const { competitive_share_of_voice: _, ...older } = KPIS
    expect(toValues(older, false)[1].value).toBe(80)
  })
})
