/** Shared geometry for the 0-100% multi-line chart and its hover readout (viewBox units). */

export const PAD_L = 30
export const PAD_R = 8
export const PAD_T = 8
export const PAD_B = 20

/** Chart size in viewBox units, and the value at the top gridline (100 for a 0-100% chart). */
export interface Size {
  width: number
  height: number
  max: number
}

function plotH(height: number): number {
  return height - PAD_T - PAD_B
}

/** 0 maps to the bottom gridline, so a zero series sits flat on the baseline. */
export function yOf(value: number, height: number, max = 100): number {
  return PAD_T + (1 - Math.max(0, Math.min(max, value)) / max) * plotH(height)
}

/** Five gridlines, evenly spaced from 0 to `max`. */
export function ticksFor(max: number): number[] {
  return [0, 1, 2, 3, 4].map(i => (max * i) / 4)
}

export function xOf(index: number, count: number, width: number): number {
  const plotW = width - PAD_L - PAD_R
  if (count <= 1) return PAD_L + plotW / 2
  return PAD_L + (index / (count - 1)) * plotW
}

/** The data index nearest to a horizontal position given as a 0-1 fraction of the chart width. */
export function indexAtFraction(fraction: number, count: number, width: number): number {
  if (count <= 1) return 0
  const plotW = width - PAD_L - PAD_R
  const position = (fraction * width - PAD_L) / plotW
  return Math.max(0, Math.min(count - 1, Math.round(position * (count - 1))))
}
