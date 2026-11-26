import { describe, expect, it } from 'vitest'

import {
  LABEL_HEIGHT,
  labelSpots,
  pieWedges,
  wedgePath,
} from '@/features/catalyst/components/overview/engine-pie'

const FULL = 2 * Math.PI

describe('pieWedges', () => {
  it('sizes each wedge by its share and covers the whole circle', () => {
    const [a, b] = pieWedges([30, 10], 100)
    expect((a?.end ?? 0) - (a?.start ?? 0)).toBeCloseTo(FULL * 0.75)
    expect(b?.end).toBeCloseTo(FULL)
    expect(b?.start).toBeCloseTo(a?.end ?? 0)
  })

  it('reaches further out the stronger the engine and pulls out only the strongest', () => {
    const wedges = pieWedges([30, 15, 10], 100)
    expect(wedges[0]?.radius).toBe(100)
    expect(wedges[1]?.radius).toBeLessThan(100)
    expect(wedges[2]?.radius).toBeLessThan(wedges[1]?.radius ?? 0)
    expect(wedges.map(w => w.exploded)).toEqual([true, false, false])
  })

  it('draws a full disc for a single engine, never pulled out', () => {
    const [only] = pieWedges([20], 100)
    if (!only) throw new Error('expected one wedge')
    expect(only.exploded).toBe(false)
    expect(wedgePath({ x: 0, y: 0 }, only)).toContain('a100,100')
  })
})

describe('labelSpots', () => {
  const center = { x: 300, y: 150 }

  it('puts each label on its wedge side, outside the pie', () => {
    const wedges = pieWedges([30, 26, 19, 16, 12], 100)
    const spots = labelSpots(wedges, { center, fullRadius: 100, height: 300 })
    for (const [i, spot] of spots.entries()) {
      const onRight = Math.sin(wedges[i]?.mid ?? 0) >= 0
      expect(spot.side).toBe(onRight ? 'right' : 'left')
      expect(Math.abs(spot.x - center.x)).toBeGreaterThan(100)
    }
  })

  it('never stacks two labels on the same side closer than a label', () => {
    // Two thin neighbouring wedges would otherwise share almost the same height.
    const wedges = pieWedges([60, 2, 2, 2, 34], 100)
    const spots = labelSpots(wedges, { center, fullRadius: 100, height: 300 })
    for (const side of ['left', 'right'] as const) {
      const ys = spots
        .filter(s => s.side === side)
        .map(s => s.y)
        .sort((a, b) => a - b)
      for (let k = 1; k < ys.length; k++) {
        expect((ys[k] ?? 0) - (ys[k - 1] ?? 0)).toBeGreaterThanOrEqual(LABEL_HEIGHT - 0.01)
      }
    }
  })
})
