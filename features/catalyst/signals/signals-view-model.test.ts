import { describe, expect, it } from 'vitest'

import { SAMPLE_ACTIONS } from '@/features/catalyst/signals/signals-sample'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'
import {
  actionProgress,
  backlinkRows,
  filterActions,
  formatValue,
  journeyFunnel,
  shortDay,
  summarize,
} from '@/features/catalyst/signals/signals-view-model'

const unmeasured = SAMPLE_ACTIONS.filter(a => a.traffic.visits === null)

describe('summarize', () => {
  it('adds measured values and skips unknowns', () => {
    const s = summarize(SAMPLE_ACTIONS)
    expect(s.actions).toBe(10)
    expect(s.visits).toEqual({ value: 388 + 236 + 171 + 164 + 88 + 11, measured: true })
    expect(s.revenue.value).toBe(1638 + 812 + 476 + 297 + 214)
  })

  it('says unmeasured rather than zero when nothing is measured', () => {
    expect(summarize(unmeasured).visits).toEqual({ value: 0, measured: false })
  })
})

describe('actionProgress', () => {
  it('counts actions per stage and those that brought orders', () => {
    expect(actionProgress(SAMPLE_ACTIONS).map(s => s.value)).toEqual([10, 8, 7, 3, 5])
  })
})

describe('journeyFunnel', () => {
  it('gives each step its share of the previous one', () => {
    const steps = journeyFunnel(SAMPLE_ACTIONS)
    expect(steps.map(s => s.label)).toEqual(['Visits', 'Add to cart', 'Orders'])
    expect(steps[0]?.rate).toBeNull()
    expect(steps[2]?.rate).toBe(Math.round((30 / 94) * 100))
  })

  it('has no rate after a zero step', () => {
    const none: SignalAction[] = []
    expect(journeyFunnel(none).every(s => s.rate === null)).toBe(true)
  })
})

describe('filters and backlinks', () => {
  it('filters by type and result together', () => {
    expect(
      filterActions(SAMPLE_ACTIONS, { kind: 'satellite_article', result: 'all' }),
    ).toHaveLength(2)
    expect(filterActions(SAMPLE_ACTIONS, { kind: 'all', result: 'direct' })).toHaveLength(3)
    expect(filterActions(SAMPLE_ACTIONS, { kind: 'schema_fix', result: 'direct' })).toEqual([])
  })

  it('lists only backlink kinds, newest first', () => {
    expect(backlinkRows(SAMPLE_ACTIONS).map(a => a.id)).toEqual([
      'act-8',
      'act-6',
      'act-3',
      'act-1',
    ])
  })
})

describe('formatting', () => {
  it('shows unknown as a dash, money in pounds', () => {
    expect(formatValue(null)).toBe('-')
    expect(formatValue(1638, true)).toBe('£1,638')
    expect(formatValue(12400)).toBe('12,400')
  })

  it('reads dates in UTC', () => {
    expect(shortDay('2026-11-04T00:00:00.000Z')).toBe('4 Nov')
  })
})
