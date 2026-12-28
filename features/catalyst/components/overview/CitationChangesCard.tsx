'use client'

import { useState } from 'react'

import { Pager } from '@/features/catalyst/components/backlinks/Pager'
import { Bone } from '@/features/catalyst/components/Bone'
import { DataState } from '@/features/catalyst/components/DataState'
import {
  CHANGES_SHOWN,
  CitationChangesTable,
} from '@/features/catalyst/components/overview/CitationChangesTable'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { ChangesSkeleton } from '@/features/catalyst/components/overview/skeletons/ChangesSkeleton'
import {
  rowsForTab,
  type ChangeRow,
  STABLE_WITHIN,
  tabCounts,
  type ChangeTab,
} from '@/features/catalyst/overview-citation-changes'
import type { ChangesView } from '@/hooks/useOverviewData'
import { useReveal } from '@/hooks/useReveal'

const HELP = `Every website AI cited when answering your prompts, compared with your analysis before. New: not cited last time. Stable: share moved less than ${STABLE_WITHIN} points.`
const TABS: { value: ChangeTab; label: string }[] = [
  { value: 'top', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'increased', label: 'Increased' },
  { value: 'decreased', label: 'Decreased' },
  { value: 'stable', label: 'Stable' },
]

interface HeaderProps {
  isLoading: boolean
  hasPrevious: boolean
  options: { value: ChangeTab; label: string; count: number }[]
  tab: ChangeTab
  onTab: (tab: ChangeTab) => void
}

/** Only says there is nothing to compare with once that is known. */
function subtitle(isLoading: boolean, hasPrevious: boolean): string {
  if (isLoading) return 'Sources AI cites for your prompts'
  return hasPrevious
    ? 'Sources AI cites for your prompts, compared with your analysis before'
    : 'Sources AI cites for your prompts. Changes appear after your next analysis.'
}

/** Title, what the table compares, and the tabs. */
function Header({ isLoading, hasPrevious, options, tab, onTab }: HeaderProps): JSX.Element {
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
          {subtitle(isLoading, hasPrevious)}
        </p>
      </div>
      {isLoading && <Bone className="h-9 w-[420px] max-w-full shrink rounded-lg" />}
      {hasPrevious && (
        <Segmented options={options} value={tab} onChange={onTab} label="Show sources" />
      )}
    </div>
  )
}

/** The empty state's words: before any citations, or for a tab with none. */
function emptyCopy(anyCited: boolean): { emptyTitle: string; emptyHint: string } {
  return anyCited
    ? {
        emptyTitle: 'Nothing here this time',
        emptyHint: 'No sources fall in this group compared with your analysis before.',
      }
    : {
        emptyTitle: 'No citations yet',
        emptyHint: 'Cited sources appear after your first analysis.',
      }
}

interface PageFooterProps {
  from: number
  shown: number
  total: number
  page: number
  onPage: (page: number) => void
}

/** "Showing 1–10 of 40 sources" and Previous / Next; nothing when one page holds them all. */
function PageFooter({ from, shown, total, page, onPage }: PageFooterProps): JSX.Element | null {
  if (total <= CHANGES_SHOWN) return null
  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
      <p className="pt-3 text-[12px] text-[var(--cat-ink-3)]">
        Showing {from + 1}–{from + shown} of {total} sources
      </p>
      <Pager page={page} pageSize={CHANGES_SHOWN} total={total} onPage={onPage} />
    </div>
  )
}

interface ChangesPageProps {
  rows: ChangeRow[]
  hasPrevious: boolean
  page: number
  onPage: (page: number) => void
}

/** One page of the table, then where it is in the list and Previous / Next. */
function ChangesPage({ rows, hasPrevious, page, onPage }: ChangesPageProps): JSX.Element {
  const from = (page - 1) * CHANGES_SHOWN
  const pageRows = rows.slice(from, from + CHANGES_SHOWN)
  return (
    <>
      <div className="@container">
        <CitationChangesTable rows={pageRows} hasPrevious={hasPrevious} rankFrom={from + 1} />
      </div>
      <PageFooter
        from={from}
        shown={pageRows.length}
        total={rows.length}
        page={page}
        onPage={onPage}
      />
    </>
  )
}

/** Every cited source compared with the analysis before, filtered by what changed. */
export function CitationChangesCard({ changes }: { changes: ChangesView }): JSX.Element {
  const [tab, setTab] = useState<ChangeTab>('top')
  const [page, setPage] = useState(1)
  const reveal = useReveal<HTMLElement>('changes', !changes.isLoading && changes.rows.length > 0)
  const counts = tabCounts(changes.rows)
  const rows = rowsForTab(changes.rows, tab)
  const options = TABS.map(t => ({ ...t, count: counts[t.value] }))
  const onTab = (t: ChangeTab): void => {
    setTab(t)
    setPage(1)
  }
  return (
    <section
      {...reveal}
      aria-labelledby="overview-changes-heading"
      className="flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header
        isLoading={changes.isLoading}
        hasPrevious={changes.hasPrevious}
        options={options}
        tab={tab}
        onTab={onTab}
      />
      <DataState
        isLoading={changes.isLoading}
        skeleton={<ChangesSkeleton />}
        isError={changes.isError}
        isEmpty={rows.length === 0}
        {...emptyCopy(changes.rows.length > 0)}
      >
        <ChangesPage rows={rows} hasPrevious={changes.hasPrevious} page={page} onPage={setPage} />
      </DataState>
    </section>
  )
}
