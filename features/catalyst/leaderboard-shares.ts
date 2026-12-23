/** Shares are kept in tenths of a percent, so a full split is 1000 of them. */
const TENTHS_IN_WHOLE = 1000

/**
 * Splits 100% between the values in proportion, to one decimal, so the shares add up to
 * exactly 100 (plain rounding gives 99.9 or 100.1). Leftover tenths go to the largest
 * fractions first, and to the higher-ranked brand when two tie. When nothing was
 * mentioned there is nothing to share, so every share is 0.
 */
export function sharesOfHundred(values: number[]): number[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  if (total <= 0) return values.map(() => 0)
  const exact = values.map(v => (v / total) * TENTHS_IN_WHOLE)
  const tenths = exact.map(Math.floor)
  const leftover = TENTHS_IN_WHOLE - tenths.reduce((sum, t) => sum + t, 0)
  const byLargestFraction = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
  for (const { index } of byLargestFraction.slice(0, leftover)) tenths[index] += 1
  return tenths.map(t => t / 10)
}
