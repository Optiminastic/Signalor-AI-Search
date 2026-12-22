import { describe, expect, it } from 'vitest'

import { SAMPLE_ACTIONS } from '@/features/catalyst/signals/signals-sample'
import {
  actionProgress,
  backlinkRows,
  filterActions,
  formatValue,
  shortDay,
  summarize,
} from '@/features/catalyst/signals/signals-view-model'

const unmeasured = SAMPLE_ACTIONS.filter(a => a.traffic.visits === null)

describe('summarize', () => {
  it('adds measured values and skips unknowns', () => {
    const s = summarize(SAMPLE_ACTIONS)
    expect(s.actions).toBe(10)
    expect(s.visits).toEqual({ value: 388 + 236 + 171 + 164 + 88 + 11, measured: true })
  })

  it('says unmeasured rather than zero when nothing is measured', () => {
    expect(summarize(unmeasured).visits).toEqual({ value: 0, measured: false })
  })
})

describe('actionProgress', () => {
  it('counts actions per stage and those that sent visits', () => {
    expect(actionProgress(SAMPLE_ACTIONS).map(s => s.value)).toEqual([10, 8, 7, 3, 6])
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
