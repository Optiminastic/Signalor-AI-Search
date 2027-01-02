import type { UsageDetail } from '@/lib/api/account-settings'

import { daysBetween, niceMax, type DailyChart, type DailySeries } from './daily-chart'

const COLORS = [1, 2, 3, 4, 6].map(n => `var(--cat-engine-${n})`)
const OTHER_KEY = -1

/** Brands in a fixed order; past five colours, the quieter ones join "Other brands". */
function seriesOf(detail: UsageDetail): DailySeries[] {
  const totals = new Map<number, number>()
  detail.daily.forEach(d => totals.set(d.brand_id, (totals.get(d.brand_id) ?? 0) + d.answers))
  const withAnswers = detail.brands.filter(b => totals.has(b.id))
  const own = withAnswers.length <= COLORS.length ? COLORS.length : COLORS.length - 1
  const shown = [...withAnswers]
    .sort((a, b) => (totals.get(b.id) ?? 0) - (totals.get(a.id) ?? 0))
    .slice(0, own)
    .sort((a, b) => a.id - b.id)
  const series = shown.map((b, i) => ({ key: b.id, name: b.name, color: COLORS[i] as string }))
  if (withAnswers.length > shown.length) {
    series.push({ key: OTHER_KEY, name: 'Other brands', color: 'var(--cat-ink-3)' })
  }
  return series
}

/** The daily chart: one bar per day, split by brand. */
export function dailyAnswers(detail: UsageDetail): DailyChart {
  const series = seriesOf(detail)
  const keys = new Set<number | string>(series.map(s => s.key))
  const counts = new Map<string, number>()
  detail.daily.forEach(d => {
    const id = `${d.date}|${keys.has(d.brand_id) ? d.brand_id : OTHER_KEY}`
    counts.set(id, (counts.get(id) ?? 0) + d.answers)
  })
  const bars = daysBetween(detail.start, detail.end).map(date => {
    const parts = series
      .map(s => ({ series: s, value: counts.get(`${date}|${s.key}`) ?? 0 }))
      .filter(p => p.value > 0)
    return { date, parts, total: parts.reduce((sum, p) => sum + p.value, 0) }
  })
  return {
    series,
    bars,
    max: niceMax(Math.max(0, ...bars.map(b => b.total))),
    total: bars.reduce((sum, b) => sum + b.total, 0),
  }
}
