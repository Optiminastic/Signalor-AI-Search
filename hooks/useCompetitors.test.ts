import { describe, expect, it } from 'vitest'

import { relationFor } from '@/features/catalyst/competitors-data'
import { brandScore, rivalScore } from '@/hooks/useCompetitors'
import type { Competitor } from '@/lib/api/analyzer'
import type { VisibilityLeader } from '@/lib/api/kpis'

const BOARD: VisibilityLeader[] = [
  { name: 'Rival Co', url: 'https://rival.co', is_you: false, visibility: 46.4 },
  { name: 'Acme', url: 'https://acme.com', is_you: true, visibility: 8.3 },
]

const rival = (name: string, relevance: number | null): Competitor =>
  ({
    id: 1,
    name,
    url: 'https://x.co',
    tier: '',
    positioning: '',
    relevance_score: relevance,
  }) as Competitor

describe('competitor scores (one visibility for brand and rivals)', () => {
  it('scores the brand from the live leaderboard, not the retired composite score', () => {
    expect(brandScore(BOARD)).toBe(8)
    expect(brandScore([])).toBe(0)
  })

  it('scores a rival from the live leaderboard, matching its name loosely', () => {
    expect(rivalScore(rival(' rival co ', 10), BOARD)).toBe(46)
  })

  it('falls back to the visibility stored at analysis time for a rival not on the board', () => {
    expect(rivalScore(rival('Other', 62), BOARD)).toBe(62)
    expect(rivalScore(rival('Other', null), BOARD)).toBe(0)
  })
})

describe('relationFor', () => {
  it('does not call an unclassified rival indirect', () => {
    expect(relationFor('')).toBe('unclassified')
    expect(relationFor('tier 1')).toBe('direct')
    expect(relationFor('tier 2')).toBe('indirect')
  })
})
