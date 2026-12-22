import { describe, expect, it } from 'vitest'

import { secondsLeft } from './use-resend-cooldown'

describe('secondsLeft', () => {
  it('counts down in whole seconds, rounding up', () => {
    expect(secondsLeft(30_000, 0)).toBe(30)
    expect(secondsLeft(30_000, 500)).toBe(30)
    expect(secondsLeft(30_000, 1_000)).toBe(29)
    expect(secondsLeft(30_000, 29_001)).toBe(1)
  })

  it('is 0 once the time has come or passed, never negative', () => {
    expect(secondsLeft(30_000, 30_000)).toBe(0)
    expect(secondsLeft(30_000, 99_000)).toBe(0)
  })
})
