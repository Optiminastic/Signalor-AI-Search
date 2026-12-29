import { describe, expect, it } from 'vitest'

import { kpiSource } from '@/features/catalyst/kpi-source'
import type { Kpi } from '@/hooks/useOverviewKpis'

const KEYS: Kpi['key'][] = ['visibility', 'sov', 'citations', 'sentiment', 'readiness', 'traffic']
/** The link sits beside the change text in a narrow tile, so it has to stay short. */
const CTA_MAX_LENGTH = 28

/** The link shares the tile's top row with its label, so it has to stay short. */
const MAX_CTA_CHARS = 12

describe('kpiSource', () => {
  it('gives every headline number a destination, a description and a short link text', () => {
    for (const key of KEYS) {
      const source = kpiSource(key)
      expect(source.path, key).not.toBe('')
      expect(source.label, key).not.toBe('')
      expect(source.cta.length, key).toBeGreaterThan(0)
      expect(source.cta.length, key).toBeLessThanOrEqual(CTA_MAX_LENGTH)
    }
  })

  it('names the competitors leaderboard on the share of voice tile', () => {
    expect(kpiSource('sov').cta).toBe('Leaderboard')
    expect(kpiSource('sov').label).toContain('Competitors leaderboard')
  })

  it('keeps the visible link short and spells the action out in its label', () => {
    for (const key of KEYS) {
      expect(kpiSource(key).cta.length, key).toBeLessThanOrEqual(MAX_CTA_CHARS)
      expect(kpiSource(key).label, key).toMatch(/^See /)
    }
  })
})
