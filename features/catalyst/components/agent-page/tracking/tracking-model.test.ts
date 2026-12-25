import { describe, expect, it } from 'vitest'

import { total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  averagePosition,
  keywordMoves,
  positionBands,
  sentimentSplit,
  standing,
  topTenTrend,
} from '@/features/catalyst/components/agent-page/tracking/tracking-model'
import type { RankTracking } from '@/lib/api/agent-mode-rank-tracking'

const BRAND = 'pro.example'
const RIVAL = 'acme.io'

const row = (
  keyword: string,
  now: number | null,
  before: number | null,
): RankTracking['seo']['latest'][number] => ({
  keyword,
  domains: { [BRAND]: { now, before }, [RIVAL]: { now: 1, before: 1 } },
})

const REPORT: RankTracking = {
  players: [
    { name: 'Pro Brand', domain: BRAND, isBrand: true },
    { name: 'Acme', domain: RIVAL, isBrand: false },
    { name: 'Zed', domain: 'zed.io', isBrand: false },
  ],
  keywords: [],
  geo: [
    { week: '2026-11-02', brand: 10, rivals: { Acme: 40, Zed: 5 } },
    { week: '2026-11-09', brand: 14, rivals: { Acme: 38, Zed: 6 } },
  ],
  seo: {
    weeks: [
      {
        week: '2026-11-02',
        keywords: 6,
        domains: { [BRAND]: { top10: 2, ranked: 4, average: 20 } },
      },
      {
        week: '2026-11-09',
        keywords: 6,
        domains: { [BRAND]: { top10: 3, ranked: 5, average: 17.6 } },
      },
    ],
    latest: [
      row('one', 2, 5),
      row('two', 3, 3),
      row('three', 9, 4),
      row('four', 15, null),
      row('five', 64, 70),
      row('six', null, 30),
    ],
  },
  brand: {
    weeks: [
      {
        week: '2026-11-09',
        total: 20,
        domains: {
          [BRAND]: { mentions: 5, positive: 2, negative: 1 },
          [RIVAL]: { mentions: 15, positive: 4, negative: 3 },
        },
      },
    ],
    latest: {},
  },
  checking: false,
  lastCheckAt: null,
}

const EMPTY: RankTracking = {
  ...REPORT,
  geo: [],
  seo: { weeks: [], latest: [] },
  brand: { weeks: [], latest: {} },
}

describe('positionBands', () => {
  it('counts the brand keywords in each Google position band', () => {
    const bands = positionBands(REPORT)
    expect(bands.map(b => [b.key, b.count])).toEqual([
      ['top3', 2],
      ['top10', 1],
      ['top20', 1],
      ['beyond', 1],
      ['none', 1],
    ])
    expect(total(bands)).toBe(REPORT.seo.latest.length)
  })

  it('is empty before the first check, and without a brand', () => {
    expect(positionBands(EMPTY)).toEqual([])
    expect(positionBands({ ...REPORT, players: REPORT.players.slice(1) })).toEqual([])
  })
})

describe('keyword movement', () => {
  it('counts moves up and down since last week; a lost ranking is a move down', () => {
    expect(keywordMoves(REPORT)).toEqual({ up: 2, down: 2 })
  })

  it('reads the top 10 trend and the latest average position', () => {
    expect(topTenTrend(REPORT)).toEqual([2, 3])
    expect(averagePosition(REPORT)).toBe(18)
    expect(averagePosition(EMPTY)).toBeNull()
  })
})

describe('standing', () => {
  it('ranks the brand among everyone tracked and names the top competitor', () => {
    expect(standing('geo', REPORT)).toEqual({
      share: 14,
      change: 4,
      trend: [10, 14],
      rank: 2,
      players: 3,
      rival: { name: 'Acme', share: 38 },
    })
  })

  it('has no change in the first week, and is null before it', () => {
    expect(standing('brand', REPORT)).toMatchObject({ share: 25, change: null, rank: 2 })
    expect(standing('geo', EMPTY)).toBeNull()
  })
})

describe('sentimentSplit', () => {
  it('splits the week mentions, neutral being the rest', () => {
    expect(sentimentSplit(REPORT, BRAND).map(s => [s.key, s.count])).toEqual([
      ['positive', 2],
      ['neutral', 2],
      ['negative', 1],
    ])
  })

  it('is empty when nothing was said', () => {
    expect(sentimentSplit(REPORT, 'zed.io')).toEqual([])
    expect(sentimentSplit(EMPTY, BRAND)).toEqual([])
  })
})
