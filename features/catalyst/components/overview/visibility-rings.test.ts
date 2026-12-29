import { describe, expect, it } from 'vitest'

import { MAX_RINGS, rings, SWEEP } from '@/features/catalyst/components/overview/visibility-rings'

const FRAME = { outer: 150, width: 18, gap: 6 }
const input = (
  value: number,
  i = 0,
): { key: string; label: string; value: number; color: string } => ({
  key: `b${i}`,
  label: `Brand ${i}`,
  value,
  color: '#000',
})

describe('visibility rings', () => {
  it('nests rings inward, outermost first', () => {
    expect(rings([input(10, 0), input(20, 1), input(30, 2)], FRAME).map(r => r.radius)).toEqual([
      150, 126, 102,
    ])
  })

  it('fills the arc to the value within the three-quarter track', () => {
    const [r] = rings([input(50)], FRAME)
    const circumference = 2 * Math.PI * 150
    expect(r?.track[0]).toBeCloseTo(circumference * SWEEP)
    expect(r?.arc[0]).toBeCloseTo(circumference * SWEEP * 0.5)
  })

  it('clamps values to 0-100 and draws at most ten rings', () => {
    const many = Array.from({ length: 12 }, (_, i) => input(i === 0 ? 140 : -5, i))
    const out = rings(many, FRAME)
    expect(out).toHaveLength(MAX_RINGS)
    expect(out[0]?.arc[0]).toBeCloseTo(out[0]?.track[0] ?? 0)
    expect(out[1]?.arc[0]).toBe(0)
  })
})
