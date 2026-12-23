import { describe, expect, it } from 'vitest'

import { signalLevel } from '@/features/catalyst/components/prompt-tracker/SignalBars'

describe('signalLevel', () => {
  it('scales against the largest value', () => {
    expect(signalLevel(1000, 1000)).toBe(5)
    expect(signalLevel(500, 1000)).toBe(3)
    expect(signalLevel(210, 1000)).toBe(2)
  })

  it('lights one bar for any measured volume, and none for zero', () => {
    expect(signalLevel(3, 100000)).toBe(1)
    expect(signalLevel(0, 1000)).toBe(0)
    expect(signalLevel(50, 0)).toBe(0)
  })

  it('never lights more than five', () => {
    expect(signalLevel(5000, 1000)).toBe(5)
  })
})
