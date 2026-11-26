import { describe, expect, it } from 'vitest'

import { packBubbles } from '@/features/catalyst/components/overview/bubble-pack'

const W = 280
const H = 240

describe('packBubbles', () => {
  const bubbles = packBubbles([100, 49, 16, 9], W, H)

  it('sizes bubbles so their area follows the value', () => {
    const [a, b, c] = bubbles
    expect((a?.r ?? 0) / (b?.r ?? 1)).toBeCloseTo(10 / 7)
    expect((a?.r ?? 0) / (c?.r ?? 1)).toBeCloseTo(10 / 4)
  })

  it('keeps every bubble inside the box', () => {
    for (const b of bubbles) {
      expect(b.x - b.r).toBeGreaterThanOrEqual(-0.01)
      expect(b.y - b.r).toBeGreaterThanOrEqual(-0.01)
      expect(b.x + b.r).toBeLessThanOrEqual(W + 0.01)
      expect(b.y + b.r).toBeLessThanOrEqual(H + 0.01)
    }
  })

  it('overlaps each smaller bubble with the biggest one', () => {
    const [big, ...rest] = bubbles
    for (const b of rest) {
      const gap = Math.hypot(b.x - (big?.x ?? 0), b.y - (big?.y ?? 0))
      expect(gap).toBeLessThan((big?.r ?? 0) + b.r)
    }
  })

  it('handles a single bubble and none', () => {
    expect(packBubbles([5], W, H)).toHaveLength(1)
    expect(packBubbles([], W, H)).toEqual([])
  })
})

describe('inkOn', () => {
  it('uses dark text on light fills and white on dark ones', async () => {
    const { inkOn } = await import('@/features/catalyst/components/overview/CategoryBubbles')
    expect(inkOn('#eab308')).toBe('#18181b')
    expect(inkOn('#84cc16')).toBe('#18181b')
    expect(inkOn('#3b9ae0')).toBe('#ffffff')
  })
})
