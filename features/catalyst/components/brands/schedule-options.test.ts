import { describe, expect, it } from 'vitest'

import { scheduleOptions } from './schedule-options'

describe('scheduleOptions', () => {
  it('offers a report every 7, 28 or 90 days', () => {
    expect(scheduleOptions('weekly')).toEqual([
      { value: 'weekly', label: 'Every 7 days' },
      { value: 'four_weeks', label: 'Every 4 weeks (28 days)' },
      { value: 'quarterly', label: 'Every 90 days' },
    ])
  })

  it('keeps the old monthly choice only for a brand already on it', () => {
    const values = scheduleOptions('monthly').map(option => option.value)
    expect(values).toContain('monthly')
    expect(scheduleOptions('quarterly').map(option => option.value)).not.toContain('monthly')
  })
})
