/** Calendar days are plain YYYY-MM-DD strings; build them in local time so no day shifts. */

// One fixed locale so server and browser render the same text (no hydration mismatch).
const LOCALE = 'en-US'

function parse(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toIso(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

export function addDays(iso: string, days: number): string {
  const date = parse(iso)
  date.setDate(date.getDate() + days)
  return toIso(date)
}

export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function dayLabel(iso: string): { weekday: string; date: string } {
  const date = parse(iso)
  return {
    weekday: date.toLocaleDateString(LOCALE, { weekday: 'short' }),
    date: date.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' }),
  }
}

/** "Dec 7 – 13, 2026"; across months "Dec 29 – Jan 4, 2027". */
export function weekRange(start: string): string {
  const from = parse(start)
  const to = parse(addDays(start, 6))
  const month = (d: Date): string => d.toLocaleDateString(LOCALE, { month: 'short' })
  const tail =
    from.getMonth() === to.getMonth() ? `${to.getDate()}` : `${month(to)} ${to.getDate()}`
  return `${month(from)} ${from.getDate()} – ${tail}, ${to.getFullYear()}`
}

/** Monday of the week that holds `iso`. */
export function weekStart(iso: string): string {
  const day = parse(iso).getDay() // 0 = Sunday
  return addDays(iso, day === 0 ? -6 : 1 - day)
}

/** First day of the month that holds `iso`, moved by `months`. */
export function monthStart(iso: string, months = 0): string {
  const date = parse(iso)
  return toIso(new Date(date.getFullYear(), date.getMonth() + months, 1))
}

/** The six Monday-first weeks a month view shows for the month that holds `iso`. */
export function monthGridStart(iso: string): string {
  return weekStart(monthStart(iso))
}

/** "December 2026". */
export function monthTitle(iso: string): string {
  return parse(iso).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
}

export function sameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7)
}

/** "Wednesday, December 9". */
export function longDay(iso: string): string {
  return parse(iso).toLocaleDateString(LOCALE, { weekday: 'long', month: 'long', day: 'numeric' })
}
