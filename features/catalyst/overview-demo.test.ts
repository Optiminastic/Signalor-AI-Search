import { describe, expect, it } from 'vitest'

import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'

const NOW = new Date('2026-11-26T12:00:00Z')

describe('overview sample data', () => {
  it('gives five ready KPIs, each with a previous value', () => {
    const kpis = demoKpis()
    expect(kpis.map(k => k.key)).toEqual(['visibility', 'sov', 'citations', 'sentiment', 'traffic'])
    expect(kpis.every(k => k.state === 'ready' && k.value !== null && k.previous !== null)).toBe(
      true,
    )
  })

  it('has weekly analyses ending today', () => {
    const dates = demoDates(NOW)
    expect(dates).toHaveLength(12)
    expect(dates.at(-1)).toBe(NOW.toISOString())
  })

  it('follows the range: the last N analyses for every brand, brand first', () => {
    const trend = demoTrend(4, NOW)
    expect(trend.labels).toHaveLength(4)
    expect(trend.series[0]?.isBrand).toBe(true)
    expect(trend.series.every(s => s.points.length === 4)).toBe(true)
    expect(demoTrend(99, NOW).labels).toHaveLength(12)
  })

  it('fits the axis over the tallest stacked bar', () => {
    const trend = demoTrend(12, NOW)
    const tallest = Math.max(
      ...trend.labels.map((_, i) => trend.series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0)),
    )
    expect(trend.yMax).toBeGreaterThanOrEqual(tallest)
  })
})
