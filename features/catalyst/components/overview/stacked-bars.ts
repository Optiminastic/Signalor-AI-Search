/**
 * Geometry for the Overview's stacked bar chart (px, the chart is drawn at its
 * real width). Pure: no React.
 */

export const PAD_LEFT = 40
export const PAD_RIGHT = 8
export const PAD_TOP = 12
export const PAD_BOTTOM = 30
const BAR_SHARE = 0.82 // bar width as a share of its slot (gaps under a quarter of a bar)
const MIN_BAR = 10
const MAX_BAR = 72

export interface Frame {
  width: number
  height: number
  /** Value at the top gridline. */
  max: number
  /** How many bars. */
  count: number
}

export interface Segment {
  key: string
  y: number
  height: number
}

export function plotHeight(frame: Frame): number {
  return frame.height - PAD_TOP - PAD_BOTTOM
}

/** Width of one bar's slot. */
export function slotWidth(frame: Frame): number {
  return (frame.width - PAD_LEFT - PAD_RIGHT) / Math.max(1, frame.count)
}

export function barWidth(frame: Frame): number {
  return Math.max(MIN_BAR, Math.min(MAX_BAR, slotWidth(frame) * BAR_SHARE))
}

/** Horizontal centre of bar `index`. */
export function barCenter(index: number, frame: Frame): number {
  return PAD_LEFT + slotWidth(frame) * (index + 0.5)
}

/** Vertical position of a value (0 sits on the baseline). */
export function yOfValue(value: number, frame: Frame): number {
  const clamped = Math.max(0, Math.min(frame.max, value))
  return PAD_TOP + (1 - clamped / frame.max) * plotHeight(frame)
}

/** One bar's segments, stacked bottom-up in the given order (first series at the bottom). */
export function stackSegments(values: { key: string; value: number }[], frame: Frame): Segment[] {
  const segments: Segment[] = []
  let below = 0
  for (const { key, value } of values) {
    const top = yOfValue(below + value, frame)
    const bottom = yOfValue(below, frame)
    segments.push({ key, y: top, height: Math.max(0, bottom - top) })
    below += value
  }
  return segments
}

/** Five gridline values, evenly spaced from 0 to `max`. */
export function gridValues(max: number): number[] {
  return [0, 1, 2, 3, 4].map(i => (max * i) / 4)
}

/** Which bar a horizontal position (px from the chart's left edge) falls in. */
export function barAt(x: number, frame: Frame): number {
  const index = Math.floor((x - PAD_LEFT) / slotWidth(frame))
  return Math.max(0, Math.min(frame.count - 1, index))
}

/** Show at most ~8 axis labels so they never crowd. */
export function labelStep(count: number): number {
  return count <= 8 ? 1 : Math.ceil(count / 8)
}
