import { describe, expect, it } from 'vitest'

import { previewDaysLeft, previewText } from '@/features/catalyst/preview-days'

const NOW = new Date('2027-01-02T12:00:00Z')

describe('previewDaysLeft', () => {
  it('counts a part of a day as a day', () => {
    expect(previewDaysLeft('2027-01-09T12:00:00Z', NOW)).toBe(7)
    expect(previewDaysLeft('2027-01-02T13:00:00Z', NOW)).toBe(1)
  })

  it('is 0 when it is over, missing or unreadable', () => {
    expect(previewDaysLeft('2027-01-02T12:00:00Z', NOW)).toBe(0)
    expect(previewDaysLeft(null, NOW)).toBe(0)
    expect(previewDaysLeft(undefined, NOW)).toBe(0)
    expect(previewDaysLeft('soon', NOW)).toBe(0)
  })
})

describe('previewText', () => {
  it('words the last day on its own', () => {
    expect(previewText(3)).toBe('All your results are open for 3 more days.')
    expect(previewText(1)).toBe('Your results are open for less than a day.')
  })
})
