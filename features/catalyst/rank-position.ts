/**
 * A position in an AI answer. #1 is the best there is, so anything below it (the 0 the
 * backend sends for "never named", or a stray fraction) means "no position", not a
 * better-than-first one. Averaging such zeros in is what produced "#0.9".
 */
export function rankedPosition(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value) || value < 1) return null
  return value
}
