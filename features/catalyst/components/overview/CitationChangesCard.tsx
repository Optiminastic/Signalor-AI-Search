'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import {
  CHANGES_SHOWN,
  CitationChangesTable,
} from '@/features/catalyst/components/overview/CitationChangesTable'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import {
  rowsForTab,
  STABLE_WITHIN,
  tabCounts,
  type ChangeTab,
} from '@/features/catalyst/overview-citation-changes'
import type { ChangesView } from '@/hooks/useOverviewData'

const HELP = `Every website AI cited when answering your prompts, compared with your analysis before. New: not cited last time. Stable: share moved less than ${STABLE_WITHIN} points.`
const TABS: { value: ChangeTab; label: string }[] = [
  { value: 'top', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'increased', label: 'Increased' },
  { value: 'decreased', label: 'Decreased' },
  { value: 'stable', label: 'Stable' },
]

interface HeaderProps {
  hasPrevious: boolean
  options: { value: ChangeTab; label: string; count: number }[]
  tab: ChangeTab
  onTab: (tab: ChangeTab) => void
}

/** Title, what the table compares, and the tabs. */
function Header({ hasPrevious, options, tab, onTab }: HeaderProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2
          id="overview-changes-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Citation changes
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          {hasPrevious
            ? 'Sources AI cites for your prompts, compared with your analysis before'
            : 'Sources AI cites for your prompts. Changes appear after your next analysis.'}
        </p>
      </div>
      {hasPrevious && (
        <Segmented options={options} value={tab} onChange={onTab} label="Show sources" />
      )}
    </div>
  )
}

/** Every cited source compared with the analysis before, filtered by what changed. */
export function CitationChangesCard({ changes }: { changes: ChangesView }): JSX.Element {
  const [tab, setTab] = useState<ChangeTab>('top')
  const counts = tabCounts(changes.rows)
  const rows = rowsForTab(changes.rows, tab)
  const options = TABS.map(t => ({ ...t, count: counts[t.value] }))
  return (
    <section
      aria-labelledby="overview-changes-heading"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header hasPrevious={changes.hasPrevious} options={options} tab={tab} onTab={setTab} />
      <DataState
        isLoading={changes.isLoading}
        isError={changes.isError}
        isEmpty={rows.length === 0}
        emptyTitle={changes.rows.length === 0 ? 'No citations yet' : 'Nothing here this time'}
        emptyHint={
          changes.rows.length === 0
            ? 'Cited sources appear after your first analysis.'
            : 'No sources fall in this group compared with your analysis before.'
        }
      >
        <div className="overflow-x-auto">
          <CitationChangesTable rows={rows} hasPrevious={changes.hasPrevious} />
        </div>
        {rows.length > CHANGES_SHOWN && (
          <p className="text-[12px] text-[var(--cat-ink-3)]">
            Showing {CHANGES_SHOWN} of {rows.length} sources
          </p>
        )}
      </DataState>
    </section>
  )
}
