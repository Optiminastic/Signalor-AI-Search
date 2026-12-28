import { describe, expect, it } from 'vitest'

import { readinessColor, readinessKpi } from '@/features/catalyst/ai-readiness'
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'

describe('ai-readiness', () => {
  it('colours scores', () => {
    expect([readinessColor(78), readinessColor(55), readinessColor(20)]).toEqual([
      GREEN,
      YELLOW,
      NEG,
    ])
  })

  it('shows the total of the GEO pillars, and never 0 when there is none', () => {
    const ready = readinessKpi({ value: 74.6, status: 'ready' }, false)
    expect([ready.value, ready.state, ready.detail]).toEqual([74.6, 'ready', undefined])
    const none = readinessKpi(undefined, false)
    expect([none.value, none.state]).toEqual([null, 'empty'])
    expect(readinessKpi(undefined, true).state).toBe('loading')
  })

  it('says when the site is still being measured', () => {
    expect(readinessKpi({ value: null, status: 'measuring' }, false).detail).toContain('Measuring')
  })
})
