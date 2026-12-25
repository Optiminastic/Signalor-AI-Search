import { share, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { IndexingReason, IndexingReport } from '@/lib/api/agent-mode-indexing'

/**
 * The numbers behind the Indexing tab's charts: the pages Google has and has not
 * indexed, the reasons it gave, and the change since the check before.
 * Pure, so the counts are unit tested.
 */

const MUTED = 'var(--cat-ink-3)'
/** One colour per reason, most common first; reasons past the palette share the muted one. */
const REASON_COLORS = [YELLOW, PURPLE, BLUE, NEG]

type Counts = Pick<IndexingReport, 'indexed' | 'notIndexed'>

/** The checked pages as two slices: on Google, and not. */
export function indexSplit(report: Counts): Slice[] {
  return [
    { key: 'indexed', label: 'On Google', count: report.indexed, color: GREEN },
    { key: 'not_indexed', label: 'Not on Google', count: report.notIndexed, color: YELLOW },
  ]
}

/** The share of checked pages that are on Google, as a whole percent. */
export function indexedShare(report: Counts): number {
  const slices = indexSplit(report)
  return share(slices[0], slices)
}

/** The pages that are not on Google, by Google's reason, most common first. */
export function reasonSplit(reasons: IndexingReason[]): Slice[] {
  return [...reasons]
    .sort((a, b) => b.count - a.count)
    .map((reason, index) => ({
      key: reason.key,
      label: reason.label,
      count: reason.count,
      color: REASON_COLORS[index] ?? MUTED,
    }))
}

/** How many of the pages that are not on Google the owner can fix on their own site. */
export function fixableCount(reasons: IndexingReason[]): number {
  return reasons.reduce((sum, reason) => sum + (reason.fixable ? reason.count : 0), 0)
}

export interface ChangeFigure {
  value: string
  note: string
  /** True when fewer pages are on Google than at the check before. */
  fell: boolean
}

/** The change in pages on Google since the check before, as a figure and a few words. */
export function changeFigure(change: number | null): ChangeFigure {
  if (change === null) return { value: '-', note: 'first check', fell: false }
  if (change === 0) return { value: '0', note: 'no change since last week', fell: false }
  const value = `${change > 0 ? '+' : ''}${String(change)}`
  return { value, note: 'since last week', fell: change < 0 }
}
