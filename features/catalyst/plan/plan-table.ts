/**
 * The Plan table's selection and paging. Pure: no React.
 */
import type { Deliverable } from '@/features/catalyst/plan/plan-types'

export const PAGE_SIZE = 10

/** Toggle one id in a selection. */
export function toggleId(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

/** Select every visible row, or clear them when all are already selected. */
export function toggleAll(selected: ReadonlySet<string>, visible: Deliverable[]): Set<string> {
  const allOn = visible.length > 0 && visible.every(d => selected.has(d.id))
  const next = new Set(selected)
  for (const d of visible) {
    if (allOn) next.delete(d.id)
    else next.add(d.id)
  }
  return next
}

/** What the bulk bar can do with the selection: share the unshared, verify the waiting. */
export function bulkCounts(
  selected: ReadonlySet<string>,
  list: Deliverable[],
): { share: number; verify: number } {
  const picked = list.filter(d => selected.has(d.id))
  return {
    share: picked.filter(d => d.status === 'ready_to_share').length,
    verify: picked.filter(d => d.status === 'awaiting_client').length,
  }
}

/** Number of pages for a list (at least one). */
export function pageCount(total: number, size = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(total / size))
}

/** The rows on a page (1-based), clamping a page past the end to the last one. */
export function pageRows<T>(rows: T[], page: number, size = PAGE_SIZE): T[] {
  const last = pageCount(rows.length, size)
  const at = Math.min(Math.max(1, page), last)
  return rows.slice((at - 1) * size, at * size)
}
