import { describe, expect, it } from 'vitest'

import { scheduleFrequencyFrom } from './schedule'

describe('scheduleFrequencyFrom', () => {
  it('keeps every cadence the backend accepts', () => {
    for (const value of ['weekly', 'four_weeks', 'quarterly', 'monthly'] as const) {
      expect(scheduleFrequencyFrom(value)).toBe(value)
    }
  })

  it('falls back to weekly for a value it does not know', () => {
    expect(scheduleFrequencyFrom('every_day')).toBe('weekly')
    expect(scheduleFrequencyFrom('')).toBe('weekly')
  })
})
