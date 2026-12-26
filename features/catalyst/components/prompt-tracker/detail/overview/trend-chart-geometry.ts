// Scales and label placement for the prompt Overview line charts (pixel units).

export const CHART_HEIGHT = 230
export const PAD = { left: 34, right: 124, top: 12, bottom: 30 } as const
/** Least room between two date labels, and between two end labels. */
const X_LABEL_GAP = 64
export const END_LABEL_GAP = 16

export interface Plot {
  width: number
  height: number
  /** Each point's day, ms, oldest first. */
  times: number[]
  /** Top gridline value. */
  max: number
}

/** Days sit by their real date, so a gap between runs shows as a gap. */
export function xAt(index: number, plot: Plot): number {
  const inner = Math.max(1, plot.width - PAD.left - PAD.right)
  const first = plot.times[0] ?? 0
  const span = (plot.times[plot.times.length - 1] ?? 0) - first
  if (plot.times.length <= 1 || span <= 0) return PAD.left + inner / 2
  return PAD.left + (((plot.times[index] ?? first) - first) / span) * inner
}

export function yAt(value: number, plot: Plot): number {
  const inner = plot.height - PAD.top - PAD.bottom
  return PAD.top + (1 - Math.min(value, plot.max) / (plot.max || 1)) * inner
}

/** The point closest to a pointer's x. */
export function nearestIndex(px: number, plot: Plot): number {
  let best = 0
  plot.times.forEach((_, i) => {
    if (Math.abs(xAt(i, plot) - px) < Math.abs(xAt(best, plot) - px)) best = i
  })
  return best
}

/** Date labels that fit: the last always, then every earlier one with room. */
export function xLabelIndexes(plot: Plot): number[] {
  const kept: number[] = []
  for (let i = plot.times.length - 1; i >= 0; i -= 1) {
    const prev = kept[kept.length - 1]
    if (prev === undefined || xAt(prev, plot) - xAt(i, plot) >= X_LABEL_GAP) kept.push(i)
  }
  return kept.reverse()
}

/** Moves end labels apart so none overlap, keeping their order and staying in the plot. */
export function spreadLabels(ys: number[], plot: Plot): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y)
  const top = PAD.top
  const bottom = plot.height - PAD.bottom
  for (let k = 0; k < order.length; k += 1) {
    const prev = order[k - 1]
    const cur = order[k]
    if (cur) cur.y = Math.max(cur.y, prev ? prev.y + END_LABEL_GAP : top)
  }
  for (let k = order.length - 1; k >= 0; k -= 1) {
    const next = order[k + 1]
    const cur = order[k]
    if (cur) cur.y = Math.min(cur.y, next ? next.y - END_LABEL_GAP : bottom)
  }
  const out = [...ys]
  order.forEach(({ y, i }) => {
    out[i] = y
  })
  return out
}

const SHORT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const LONG = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** "16 Oct" */
export function shortDate(time: number): string {
  return SHORT.format(new Date(time))
}

/** "16 Oct 2026" */
export function longDate(time: number): string {
  return LONG.format(new Date(time))
}
