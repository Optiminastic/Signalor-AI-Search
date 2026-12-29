const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** "2026-12-25" as "25 Dec". */
export function shortDay(day: string): string {
  return DAY.format(new Date(`${day}T00:00:00Z`))
}

/** Axis numbers stay short: whole numbers as they are, anything else to one decimal. */
export function axisNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}
