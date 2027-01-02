import { formatTaskDate } from '@/features/catalyst/tasks-data'
import type { TaskDetail } from '@/hooks/useTaskDetail'

export interface Neighbours {
  /** Place in the list, from 1; 0 when the action is not in it. */
  position: number
  total: number
  previous: number | null
  next: number | null
}

/** The actions before and after this one, in the order the Actions list has them. */
export function neighboursOf(ids: readonly number[], id: number): Neighbours {
  const at = ids.indexOf(id)
  if (at === -1) return { position: 0, total: ids.length, previous: null, next: null }
  return {
    position: at + 1,
    total: ids.length,
    previous: ids[at - 1] ?? null,
    next: ids[at + 1] ?? null,
  }
}

/** "/services/ad-testing" from a full address: the part that tells two pages apart. */
export function pagePath(url: string): string {
  try {
    const { pathname, search } = new URL(url)
    return `${pathname}${search}`
  } catch {
    return url
  }
}

/** The pages whose address holds the search text. */
export function findPages(pages: readonly string[], query: string): string[] {
  const text = query.trim().toLowerCase()
  return text ? pages.filter(url => url.toLowerCase().includes(text)) : [...pages]
}

const FORMULA_START = /^[=+\-@\t\r]/

/** One safe CSV cell: quoted, and never read as a formula by a spreadsheet. */
export function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

/** The selected pages with the problem found on them, one row each. */
export function pagesCsv(pages: readonly string[], problem: string): string {
  const rows = pages.map(url => [url, problem].map(csvCell).join(','))
  return ['"Page URL","Problem"', ...rows].join('\r\n')
}

export interface ActivityEntry {
  /** "Dec 17, 2026", or '' when the record has no date. */
  date: string
  text: string
}

/** What has happened to this action so far, oldest first. Only recorded events. */
export function activityOf(task: TaskDetail): ActivityEntry[] {
  const dated: [string, string][] = [
    [task.createdAt, 'Found by the analysis.'],
    [task.startedAt, 'Work started.'],
    [task.completedAt, 'Marked complete.'],
    [task.verifiedAt, 'Checked on the live site and confirmed fixed.'],
  ]
  const entries = dated
    .filter(([at]) => Boolean(at))
    .map(([at, text]) => ({ date: formatTaskDate(at), text }))
  // A passed check is the dated line above; a failed one is kept without a date.
  if (task.verificationMessage && !task.verifiedAt) {
    entries.push({ date: '', text: `Last check: ${task.verificationMessage}` })
  }
  return entries
}

const PAGE_COUNT_LINE = /^Found on \d+ pages?\.\s*/i

/** What the check saw, without the reason and the page count the page shows elsewhere. */
export function findingDetail(task: Pick<TaskDetail, 'description' | 'why'>): string {
  const { description, why } = task
  const rest =
    why && description.startsWith(why)
      ? description.slice(why.length).replace(/^[\s.:-]+/, '')
      : description
  return rest.replace(PAGE_COUNT_LINE, '').trim()
}

/** The written guide, which was made for a page list under it; here the list is above. */
export function guideText(guide: string): string {
  return guide.replaceAll(' listed below', ' listed above')
}

/** The measured gain, or null until a verified fix has been measured. */
export function liftLabel(task: TaskDetail): string | null {
  if (task.measuredLift === null) return null
  const sign = task.measuredLift > 0 ? '+' : ''
  return `${sign}${task.measuredLift} pts`
}
