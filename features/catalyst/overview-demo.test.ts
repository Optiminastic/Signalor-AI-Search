import { describe, expect, it } from 'vitest'

import { demoDates, demoKpis, demoTrend } from '@/features/catalyst/overview-demo'

const NOW = new Date('2026-11-26T12:00:00Z')

describe('overview sample data', () => {
  it('gives six ready KPIs, the five measured ones with a previous value', () => {
    const kpis = demoKpis()
    expect(kpis.map(k => k.key)).toEqual([
      'visibility',
      'sov',
      'citations',
      'sentiment',
      'readiness',
      'traffic',
    ])
    expect(kpis.every(k => k.state === 'ready' && k.value !== null)).toBe(true)
    expect(kpis.filter(k => k.key !== 'readiness').every(k => k.previous !== null)).toBe(true)
  })

  it('has weekly analyses ending today', () => {
    const dates = demoDates(NOW)
    expect(dates).toHaveLength(12)
    expect(dates.at(-1)).toBe(NOW.toISOString())
  })

  it('draws 7 bars for 7 days, 10 for 14 days and 20 for a month, brand first', () => {
    expect(demoTrend(7, NOW).labels).toHaveLength(7)
    expect(demoTrend(14, NOW).labels).toHaveLength(10)
    const month = demoTrend(30, NOW)
    expect(month.labels).toHaveLength(20)
    expect(month.series[0]?.isBrand).toBe(true)
    expect(month.series.every(s => s.points.length === 20)).toBe(true)
  })

  it('fits the axis over the tallest stacked bar', () => {
    const trend = demoTrend(30, NOW)
    const tallest = Math.max(
      ...trend.labels.map((_, i) => trend.series.reduce((sum, s) => sum + (s.points[i] ?? 0), 0)),
    )
    expect(trend.yMax).toBeGreaterThanOrEqual(tallest)
  })
})
