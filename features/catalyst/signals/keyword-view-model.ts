/** Signals > Keywords: how a tracked keyword's Google position reads on the page. Pure: no React. */

export interface KeywordRow {
  keyword: string
  position: number | null
  previousPosition: number | null
  /** Places gained since the last check (positive = moved up), null when unknown. */
  change: number | null
  url: string
  title: string
  checkedAt: string | null
  /** A row the server masked for an unpaid account: its values are placeholders. */
  locked: boolean
}

export type ChangeTone = 'up' | 'down' | 'flat'

export interface ChangeLabel {
  text: string
  tone: ChangeTone
}

/** A keyword is re-checked when its newest check is over a week old. */
const STALE_AFTER_MS = 7 * 24 * 60 * 60 * 1000
const RESULTS_READ = 20

export function positionLabel(row: KeywordRow): string {
  if (row.locked) return '-'
  if (row.position !== null) return `#${row.position}`
  return row.checkedAt === null ? 'Checking...' : `Not in top ${RESULTS_READ}`
}

export function changeLabel(row: KeywordRow): ChangeLabel {
  const { change } = row
  if (row.locked || change === null) return { text: '-', tone: 'flat' }
  if (change > 0) return { text: `Up ${change}`, tone: 'up' }
  if (change < 0) return { text: `Down ${Math.abs(change)}`, tone: 'down' }
  return { text: 'No change', tone: 'flat' }
}

function isStale(row: KeywordRow, now: Date): boolean {
  if (row.locked) return false
  if (row.checkedAt === null) return true
  return now.getTime() - new Date(row.checkedAt).getTime() > STALE_AFTER_MS
}

/** True when any real keyword was never checked or its check is over a week old. */
export function needsCheck(rows: KeywordRow[], now: Date): boolean {
  return rows.some(row => isStale(row, now))
}
