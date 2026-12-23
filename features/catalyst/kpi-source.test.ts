import { describe, expect, it } from 'vitest'

import { kpiSource } from '@/features/catalyst/kpi-source'
import type { Kpi } from '@/hooks/useOverviewKpis'

const KEYS: Kpi['key'][] = ['visibility', 'sov', 'citations', 'sentiment', 'readiness', 'traffic']
/** The link sits beside the change text in a narrow tile, so it has to stay short. */
const CTA_MAX_LENGTH = 28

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
    expect(kpiSource('sov').cta).toBe('See competitors leaderboard')
    expect(kpiSource('sov').label).toContain('Competitors leaderboard')
  })

  it('words the link as an action', () => {
    for (const key of KEYS) expect(kpiSource(key).cta, key).toMatch(/^See /)
  })
})
