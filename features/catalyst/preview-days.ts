/** The days an unpaid account sees its whole results. Pure: no React. */

const DAY_MS = 86_400_000

/** Days left, counting a part of a day as a day. 0 when there is no preview or it is over. */
export function previewDaysLeft(endsAt: string | null | undefined, now: Date): number {
  const left = endsAt ? Date.parse(endsAt) - now.getTime() : 0
  return left > 0 ? Math.ceil(left / DAY_MS) : 0
}

/** "All your results are open for 3 more days." */
export function previewText(days: number): string {
  return days === 1
    ? 'Your results are open for less than a day.'
    : `All your results are open for ${days} more days.`
}
