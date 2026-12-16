'use client'

import { useState } from 'react'

import {
  filterRows,
  kindCounts,
  statusCounts,
  type KindFilter,
  type StatusFilter,
} from '@/features/catalyst/components/cited-urls/cited-urls'
import { CitedUrlsSummary } from '@/features/catalyst/components/cited-urls/CitedUrlsSummary'
import { CitedUrlsTable } from '@/features/catalyst/components/cited-urls/CitedUrlsTable'
import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { useCitedUrls } from '@/hooks/useCitedUrls'
import type { CitedUrls } from '@/lib/api/cited-urls'

interface HeaderProps {
  data: CitedUrls | undefined
  days: number
  onDays: (days: number) => void
}

interface FiltersProps {
  data: CitedUrls
  kind: KindFilter
  status: StatusFilter
  onKind: (kind: KindFilter) => void
  onStatus: (status: StatusFilter) => void
}

const HELP =
  'Every page the AI engines linked to when answering your tracked prompts, compared with the period before. New: not cited before. Lost: cited before, not now.'
const n = (value: number): string => value.toLocaleString('en-US')

/** Rows shown before "Show all". */
const FIRST_ROWS = 25
const PERIODS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]
const KINDS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'owned', label: 'Your site' },
  { value: 'competitor', label: 'Competitors' },
  { value: 'third_party', label: 'Other sites' },
]
const STATUSES: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Any change' },
  { value: 'new', label: 'New' },
  { value: 'increased', label: 'Increased' },
  { value: 'decreased', label: 'Decreased' },
  { value: 'lost', label: 'Lost' },
]

function Header({ data, days, onDays }: HeaderProps): JSX.Element {
  const s = data?.summary
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2
          id="cited-urls-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Cited URLs
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          {s
            ? `${n(s.urls)} pages on ${n(s.domains)} sites cited ${n(s.citations)} times in AI answers to your prompts`
            : 'Pages AI engines cite when answering your prompts'}
        </p>
      </div>
      <Segmented options={PERIODS} value={days} onChange={onDays} label="Period" />
    </div>
  )
}

function Filters({ data, kind, status, onKind, onStatus }: FiltersProps): JSX.Element {
  const kinds = kindCounts(data.urls)
  const statuses = statusCounts(filterRows(data.urls, kind, 'all'))
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Segmented
        options={KINDS.map(k => ({ ...k, count: kinds[k.value] }))}
        value={kind}
        onChange={onKind}
        label="Whose pages"
      />
      {data.compared && (
        <Segmented
          options={STATUSES.map(s => ({ ...s, count: statuses[s.value] }))}
          value={status}
          onChange={onStatus}
          label="Change"
        />
      )}
    </div>
  )
}

/** The summary, filters and table for one period's data. */
function Results({ data }: { data: CitedUrls }): JSX.Element {
  const [kind, setKind] = useState<KindFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [showAll, setShowAll] = useState(false)
  const rows = filterRows(data.urls, kind, status)
  return (
    <>
      <CitedUrlsSummary summary={data.summary} />
      <Filters data={data} kind={kind} status={status} onKind={setKind} onStatus={setStatus} />
      {data.total_rows > data.urls.length && (
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Listing the {n(data.urls.length)} most cited of {n(data.total_rows)} pages; the filters
          count these.
        </p>
      )}
      <div className="overflow-x-auto">
        <CitedUrlsTable
          rows={showAll ? rows : rows.slice(0, FIRST_ROWS)}
          compared={data.compared}
        />
      </div>
      {rows.length === 0 && (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">No pages match these filters.</p>
      )}
      {rows.length > FIRST_ROWS && (
        <button
          type="button"
          className={`${CONTROL_CHIP} self-center`}
          onClick={() => setShowAll(v => !v)}
        >
          {showAll ? `Show top ${FIRST_ROWS}` : `Show all ${rows.length}`}
        </button>
      )}
    </>
  )
}

/** Signals > Visibility > Cited URLs: every page AI cites for the brand's prompts. */
export function CitedUrlsView(): JSX.Element {
  const [days, setDays] = useState(30)
  const { data, isLoading, isError } = useCitedUrls(days)
  return (
    <section
      aria-labelledby="cited-urls-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header data={data} days={days} onDays={setDays} />
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={!data || data.urls.length === 0}
        emptyTitle="No cited pages yet"
        emptyHint="Pages appear once the AI engines answer your tracked prompts and link to their sources."
      >
        {data && <Results data={data} />}
      </DataState>
    </section>
  )
}
