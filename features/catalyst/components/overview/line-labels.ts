/**
 * Placement for the logo labels the line view pins on each line. Pure: no React.
 */

/**
 * Vertical label positions as close to their targets as possible, at least `gap`
 * apart and inside [top, bottom]. Returned in the same order as `targets`; labels
 * keep their relative order, so a higher line keeps the higher label.
 */
export function spreadLabels(
  targets: number[],
  gap: number,
  bounds: { top: number; bottom: number },
): number[] {
  const order = targets.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y)
  const placed = order.map(o => Math.max(bounds.top, Math.min(bounds.bottom, o.y)))
  // Push down past any label above that is too close...
  for (let k = 1; k < placed.length; k++) {
    placed[k] = Math.max(placed[k] ?? 0, (placed[k - 1] ?? 0) + gap)
  }
  // ...then pull back up from the bottom edge if that pushed labels off the plot.
  for (let k = placed.length - 1; k >= 0; k--) {
    const limit = k === placed.length - 1 ? bounds.bottom : (placed[k + 1] ?? 0) - gap
    placed[k] = Math.max(bounds.top, Math.min(placed[k] ?? 0, limit))
  }
  const result = new Array<number>(targets.length)
  order.forEach((o, k) => {
    result[o.i] = placed[k] ?? o.y
  })
  return result
}
