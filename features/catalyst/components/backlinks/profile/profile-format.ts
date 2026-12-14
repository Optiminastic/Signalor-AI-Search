/** Formatting and export helpers for the Backlinks > Profile tab (pure, unit-tested). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 1234 -> "1,234". */
export function formatCount(n: number): string {
  return n.toLocaleString('en-US')
}

/** Bar labels: 950 -> "950", 7400 -> "7.4K", 1_250_000 -> "1.3M". */
export function compactCount(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${trim(n / 1_000_000)}M`
  if (Math.abs(n) >= 1_000) return `${trim(n / 1_000)}K`
  return String(n)
}

function trim(n: number): string {
  return n >= 100 ? String(Math.round(n)) : n.toFixed(1).replace(/\.0$/, '')
}

/** "2026-11" -> "Nov". */
export function monthLabel(month: string): string {
  const m = Number(month.slice(5, 7))
  return MONTHS[m - 1] ?? month
}

/** "2026-11" -> "Nov 2026". */
export function monthYear(month: string): string {
  return `${monthLabel(month)} ${month.slice(0, 4)}`
}

/** "2026-10-05" -> "Oct 5, 2026"; null -> "—". */
export function shortDate(iso: string | null): string {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[(m ?? 1) - 1]} ${d}, ${y}`
}

/** A DataForSEO page URL without its scheme, for display. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

/** RFC 4180 CSV: quotes every cell, doubles inner quotes. */
export function toCsv(header: string[], rows: (string | number | boolean | null)[][]): string {
  const cell = (v: string | number | boolean | null): string =>
    `"${String(v ?? '').replace(/"/g, '""')}"`
  return [header, ...rows].map(r => r.map(cell).join(',')).join('\r\n')
}

/** Download a CSV in the browser. */
export function downloadCsv(filename: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
