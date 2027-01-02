export interface DailySeries {
  key: number | string
  name: string
  color: string
}

export interface DailyBar {
  date: string
  total: number
  parts: { series: DailySeries; value: number }[]
}

export interface DailyChart {
  series: DailySeries[]
  bars: DailyBar[]
  /** Top gridline. */
  max: number
  total: number
}

const DAY_MS = 86_400_000

/** 7 -> 10, 163 -> 200: a top gridline whose half is a whole number. */
export function niceMax(value: number): number {
  if (value <= 10) return 10
  const unit = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 4, 5, 10].map(n => n * unit).find(n => n >= value) as number
}

/** Every date from start to end, so days with nothing show as gaps. */
export function daysBetween(start: string, end: string): string[] {
  const out: string[] = []
  for (let t = Date.parse(start); t <= Date.parse(end); t += DAY_MS) {
    out.push(new Date(t).toISOString().slice(0, 10))
  }
  return out
}
