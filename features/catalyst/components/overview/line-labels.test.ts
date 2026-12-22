import { describe, expect, it } from 'vitest'

import { spreadLabels } from '@/features/catalyst/components/overview/line-labels'

const BOUNDS = { top: 0, bottom: 300 }

describe('spreadLabels', () => {
  it('leaves labels that are far apart on their lines', () => {
    expect(spreadLabels([50, 150, 250], 20, BOUNDS)).toEqual([50, 150, 250])
  })

  it('pushes close labels apart, keeping their order and input positions', () => {
    const placed = spreadLabels([110, 100, 105], 20, BOUNDS)
    const [a, b, c] = placed as [number, number, number]
    expect(b).toBeLessThan(c)
    expect(c).toBeLessThan(a)
    expect(c - b).toBeGreaterThanOrEqual(20)
    expect(a - c).toBeGreaterThanOrEqual(20)
  })

  it('keeps every label inside the plot, pulling a crowded bottom back up', () => {
    const placed = spreadLabels([295, 298, 299], 20, BOUNDS)
    expect(Math.max(...placed)).toBeLessThanOrEqual(300)
    const sorted = [...placed].sort((x, y) => x - y)
    expect((sorted[1] ?? 0) - (sorted[0] ?? 0)).toBeGreaterThanOrEqual(20)
    expect((sorted[2] ?? 0) - (sorted[1] ?? 0)).toBeGreaterThanOrEqual(20)
  })

  it('handles no labels', () => {
    expect(spreadLabels([], 20, BOUNDS)).toEqual([])
  })
})
