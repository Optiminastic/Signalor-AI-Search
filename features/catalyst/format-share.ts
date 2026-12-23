/** 44 → "44%", 0.4 → "<1%", 0 → "0%". */
export function formatShare(value: number): string {
  if (value > 0 && value < 1) return '<1%'
  return `${Math.round(value)}%`
}
