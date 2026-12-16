import { describe, expect, it } from 'vitest'

import {
  packBubbles,
  separateTags,
  type TagBox,
} from '@/features/catalyst/components/overview/bubble-pack'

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

const overlaps = (a: TagBox, b: TagBox): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('separateTags', () => {
  const tag = (x: number, y: number): TagBox => ({ x, y, w: 120, h: 20 })

  it('leaves tags that do not touch where they are', () => {
    const tags = [tag(0, 0), tag(0, 60)]
    expect(separateTags(tags, W, H)).toEqual(tags)
  })

  it('moves overlapping tags apart, keeping them in the same order', () => {
    const placed = separateTags([tag(10, 100), tag(40, 108), tag(20, 104)], W, H)
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        expect(overlaps(placed[i] as TagBox, placed[j] as TagBox)).toBe(false)
      }
    }
  })

  it('keeps every tag inside the box, even one anchored past an edge', () => {
    const placed = separateTags([tag(250, 230), tag(-20, -10)], W, H)
    for (const p of placed) {
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.x + p.w).toBeLessThanOrEqual(W)
      expect(p.y + p.h).toBeLessThanOrEqual(H)
    }
  })

  it('stacks tags that all start at the same spot near the bottom edge', () => {
    const placed = separateTags([tag(10, 225), tag(10, 225), tag(10, 225)], W, H)
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        expect(overlaps(placed[i] as TagBox, placed[j] as TagBox)).toBe(false)
      }
    }
    for (const p of placed) expect(p.y + p.h).toBeLessThanOrEqual(H)
  })
})
