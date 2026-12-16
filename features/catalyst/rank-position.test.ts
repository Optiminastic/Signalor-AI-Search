import { describe, expect, it } from 'vitest'

import { rankedPosition } from '@/features/catalyst/rank-position'

describe('rankedPosition', () => {
  it('keeps a real position (1 is the best there is)', () => {
    expect(rankedPosition(1)).toBe(1)
    expect(rankedPosition(2.5)).toBe(2.5)
  })

  it('treats 0 as no position, not as a better-than-first one', () => {
    expect(rankedPosition(0)).toBeNull()
  })

  it('treats anything below #1 or not a number as no position', () => {
    expect(rankedPosition(0.9)).toBeNull()
    expect(rankedPosition(-1)).toBeNull()
    expect(rankedPosition(Number.NaN)).toBeNull()
    expect(rankedPosition(null)).toBeNull()
    expect(rankedPosition(undefined)).toBeNull()
  })
})
