/**
 * The next step for a cited site in the Overview's citation changes table.
 * Pure: no React. Null means the row gets no link (your own site).
 */
import type { ChangeRow } from '@/features/catalyst/overview-citation-changes'

export interface SourceAction {
  label: string
  /** Dashboard page under the brand, e.g. "backlinks". */
  page: string
  /** Query string with its leading "?". */
  query: string
}

/** A competitor: compare against it. Any other site: get mentioned there. */
export function sourceAction(
  row: Pick<ChangeRow, 'isBrand' | 'isCompetitor'>,
): SourceAction | null {
  if (row.isBrand) return null
  if (row.isCompetitor) return { label: 'Compare', page: 'visibility', query: '?tab=competitors' }
  return { label: 'Get listed', page: 'backlinks', query: '?tab=gaps' }
}
