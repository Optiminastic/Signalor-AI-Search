// Scales and label placement for the layered line charts (pixel units).

export const CHART_HEIGHT = 214
/** Values sit on the right; under the plot come the check dots, then the dates. */
export const PAD = { left: 6, right: 44, top: 10, bottom: 42 } as const
/** Least room between two date labels. */
const X_LABEL_GAP = 64
/** Keeps a lone first dot whole at the left edge. */
const LONE_DOT = 5

export interface Plot {
  width: number
  height: number
  /** Each point's day, ms, oldest first. */
  times: number[]
  /** Top gridline value. */
  max: number
}

/** Days sit by their real date, so a gap between runs shows as a gap. A lone day starts the plot. */
export function xAt(index: number, plot: Plot): number {
  const inner = Math.max(1, plot.width - PAD.left - PAD.right)
  const first = plot.times[0] ?? 0
  const span = (plot.times[plot.times.length - 1] ?? 0) - first
  if (plot.times.length <= 1 || span <= 0) return PAD.left + LONE_DOT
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
