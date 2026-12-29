import type { UsageDetail } from '@/lib/api/account-settings'

export interface DailySeries {
  key: number
  name: string
  color: string
}

export interface DailyBar {
  date: string
  total: number
  parts: { series: DailySeries; answers: number }[]
}

export interface DailyAnswers {
  series: DailySeries[]
  bars: DailyBar[]
  /** Top gridline. */
  max: number
  total: number
}

const COLORS = [1, 2, 3, 4, 6].map(n => `var(--cat-engine-${n})`)
const OTHER_KEY = -1
const DAY_MS = 86_400_000

/** 7 -> 10, 163 -> 200: a top gridline whose half is a whole number. */
export function niceMax(value: number): number {
  if (value <= 10) return 10
  const unit = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 4, 5, 10].map(n => n * unit).find(n => n >= value) as number
}

/** Every date in the window, so days without an analysis show as gaps. */
function days(start: string, end: string): string[] {
  const out: string[] = []
  for (let t = Date.parse(start); t <= Date.parse(end); t += DAY_MS) {
    out.push(new Date(t).toISOString().slice(0, 10))
  }
  return out
}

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
export function dailyAnswers(detail: UsageDetail): DailyAnswers {
  const series = seriesOf(detail)
  const keys = new Set(series.map(s => s.key))
  const counts = new Map<string, number>()
  detail.daily.forEach(d => {
    const id = `${d.date}|${keys.has(d.brand_id) ? d.brand_id : OTHER_KEY}`
    counts.set(id, (counts.get(id) ?? 0) + d.answers)
  })
  const bars = days(detail.start, detail.end).map(date => {
    const parts = series
      .map(s => ({ series: s, answers: counts.get(`${date}|${s.key}`) ?? 0 }))
      .filter(p => p.answers > 0)
    return { date, parts, total: parts.reduce((sum, p) => sum + p.answers, 0) }
  })
  return {
    series,
    bars,
    max: niceMax(Math.max(0, ...bars.map(b => b.total))),
    total: bars.reduce((sum, b) => sum + b.total, 0),
  }
}
