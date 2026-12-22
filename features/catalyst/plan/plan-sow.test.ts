import { describe, expect, it } from 'vitest'

import { SAMPLE_DELIVERABLES, SAMPLE_SOW } from '@/features/catalyst/plan/plan-sample'
import { inPeriod, sowPillarOf, sowProgress } from '@/features/catalyst/plan/plan-sow'

const NOW = new Date('2026-11-27T12:00:00Z')

describe('sowProgress', () => {
  const rows = sowProgress(SAMPLE_SOW, SAMPLE_DELIVERABLES, NOW)
  const row = (pillar: string) => rows.find(r => r.pillar === pillar)

  it('adds this period’s live deliverables to the baseline (the wireframe numbers)', () => {
    expect([row('technical_schema')?.done, row('content')?.done, row('off_page')?.done]).toEqual([
      7, 6, 12,
    ])
    expect(row('technical_schema')?.percent).toBe(70)
    expect(row('off_page')?.percent).toBe(60)
  })

  it('caps the percentage at 100', () => {
    expect(row('reporting')?.percent).toBe(100)
  })

  it('counts a newly verified off-page deliverable straight away', () => {
    const verified = SAMPLE_DELIVERABLES.map(d =>
      d.id === 'sample-4'
        ? { ...d, liveAt: NOW.toISOString(), status: 'live_tracking' as const }
        : d,
    )
    expect(sowProgress(SAMPLE_SOW, verified, NOW).find(r => r.pillar === 'off_page')?.done).toBe(13)
  })
})

describe('periods and pillars', () => {
  it('matches months and quarters in UTC', () => {
    expect(inPeriod('2026-11-02T00:00:00Z', 'month', NOW)).toBe(true)
    expect(inPeriod('2026-10-30T00:00:00Z', 'month', NOW)).toBe(false)
    expect(inPeriod('2026-10-30T00:00:00Z', 'quarter', NOW)).toBe(true)
    expect(inPeriod('2025-11-02T00:00:00Z', 'month', NOW)).toBe(false)
  })

  it('counts technical and schema work toward the same SOW line', () => {
    expect([sowPillarOf('technical'), sowPillarOf('schema'), sowPillarOf('off_page')]).toEqual([
      'technical_schema',
      'technical_schema',
      'off_page',
    ])
  })
})
