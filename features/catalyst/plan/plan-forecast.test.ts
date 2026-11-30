import { describe, expect, it } from 'vitest'

import {
  daysBetween,
  DEFAULT_LAGS,
  DEFAULT_PICKUP,
  forecast,
  lagGroup,
  learnedLags,
} from '@/features/catalyst/plan/plan-forecast'
import type { Deliverable } from '@/features/catalyst/plan/plan-types'

function deliverable(over: Partial<Deliverable>): Deliverable {
  return {
    id: 'd1',
    title: 'Fix robots.txt',
    pillar: 'technical',
    owner: 'client_dev',
    status: 'ready_to_share',
    sharedAt: null,
    liveAt: null,
    impactPoints: null,
    agencyResponsibility: '',
    clientResponsibility: '',
    ...over,
  }
}

describe('lagGroup', () => {
  it('runs technical and schema on the dev lag, content and off-page on their own', () => {
    expect([
      lagGroup('technical'),
      lagGroup('schema'),
      lagGroup('content'),
      lagGroup('off_page'),
    ]).toEqual(['techSchema', 'techSchema', 'content', 'offPage'])
  })
})

describe('forecast', () => {
  it('has no dates until the deliverable is shared', () => {
    expect(forecast(deliverable({}), DEFAULT_LAGS)).toEqual({
      live: null,
      liveIsEstimate: true,
      liveLagDays: null,
      impact: null,
    })
  })

  it('estimates live as shared plus the pillar lag, and impact 14-21 days after', () => {
    const f = forecast(deliverable({ sharedAt: '2026-11-14T00:00:00.000Z' }), DEFAULT_LAGS)
    expect(f.live).toBe('2026-11-30T00:00:00.000Z')
    expect(f.liveIsEstimate).toBe(true)
    expect(f.impact).toEqual({ from: '2026-12-14T00:00:00.000Z', to: '2026-12-21T00:00:00.000Z' })
  })

  it('uses the actual live date and its lag once verified', () => {
    const f = forecast(
      deliverable({ sharedAt: '2026-11-02T00:00:00.000Z', liveAt: '2026-11-18T00:00:00.000Z' }),
      DEFAULT_LAGS,
    )
    expect(f.liveIsEstimate).toBe(false)
    expect(f.liveLagDays).toBe(16)
  })
})

describe('learnedLags', () => {
  it('falls back to defaults, flagged as estimates, with no delivered items', () => {
    expect(learnedLags([])).toEqual({
      lags: DEFAULT_LAGS,
      isEstimate: { techSchema: true, content: true, offPage: true },
      pickup: DEFAULT_PICKUP,
    })
  })

  it('takes the median turnaround of delivered items per group', () => {
    const shared = '2026-11-01T00:00:00.000Z'
    const at = (days: number): string =>
      new Date(Date.parse(shared) + days * 86_400_000).toISOString()
    const summary = learnedLags([
      deliverable({ id: 'a', pillar: 'content', sharedAt: shared, liveAt: at(2) }),
      deliverable({ id: 'b', pillar: 'content', sharedAt: shared, liveAt: at(4) }),
      deliverable({ id: 'c', pillar: 'content', sharedAt: shared, liveAt: at(9) }),
      deliverable({ id: 'd', pillar: 'schema', sharedAt: shared, liveAt: at(20) }),
    ])
    expect(summary.lags.content).toBe(4)
    expect(summary.lags.techSchema).toBe(20)
    expect(summary.isEstimate).toEqual({ techSchema: false, content: false, offPage: true })
  })
})

describe('daysBetween', () => {
  it('counts whole days', () => {
    expect(daysBetween('2026-11-14T00:00:00Z', '2026-11-26T00:00:00Z')).toBe(12)
  })
})
