const DAY_MS = 86_400_000

/** Whole days from today until a date; 0 for today or the past. */
export function daysUntil(iso: string, now: Date = new Date()): number {
  const target = new Date(iso)
  const startOf = (d: Date): number => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())
  return Math.max(0, Math.round((startOf(target) - startOf(now)) / DAY_MS))
}

/** "today", "tomorrow", "in 9 days". */
export function inDays(iso: string, now: Date = new Date()): string {
  const days = daysUntil(iso, now)
  if (days === 0) return 'today'
  return days === 1 ? 'tomorrow' : `in ${days} days`
}

/** "1 brand", "3 brands". */
export function countOf(n: number, noun: string, plural = `${noun}s`): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? noun : plural}`
}
