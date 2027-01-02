'use client'

import { useState } from 'react'

import {
  filterRows,
  kindCounts,
  searchRows,
  statusCounts,
  type KindFilter,
  type StatusFilter,
} from '@/features/catalyst/components/cited-urls/cited-urls'
import { CitedUrlsPages } from '@/features/catalyst/components/cited-urls/CitedUrlsPages'
import { CitedUrlsSearch } from '@/features/catalyst/components/cited-urls/CitedUrlsSearch'
import { CitedUrlsSummary } from '@/features/catalyst/components/cited-urls/CitedUrlsSummary'
import { StartHere } from '@/features/catalyst/components/cited-urls/StartHere'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { CitedUrlsSkeleton } from '@/features/catalyst/components/skeletons/CitedUrlsSkeleton'
import { useCitedUrls } from '@/hooks/useCitedUrls'
import type { CitedUrl, CitedUrls } from '@/lib/api/cited-urls'

interface HeaderProps {
  data: CitedUrls | undefined
  days: number
  onDays: (days: number) => void
}

interface FiltersProps {
  /** The pages the counts are over: those matching the search. */
  rows: CitedUrl[]
  compared: boolean
  kind: KindFilter
  status: StatusFilter
  onKind: (kind: KindFilter) => void
  onStatus: (status: StatusFilter) => void
}

const HELP =
  'Every page the AI engines linked to when answering your tracked prompts, compared with the period before. New: not cited before. Lost: cited before, not now.'
const n = (value: number): string => value.toLocaleString('en-US')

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
            ? `${n(s.urls)} pages on ${n(s.domains)} sites cited ${n(s.citations)} times in AI responses to your prompts`
            : 'Pages AI engines cite when answering your prompts'}
        </p>
      </div>
      <Segmented options={PERIODS} value={days} onChange={onDays} label="Period" />
    </div>
  )
}

function Filters({ rows, compared, kind, status, onKind, onStatus }: FiltersProps): JSX.Element {
  const kinds = kindCounts(rows)
  const statuses = statusCounts(filterRows(rows, kind, 'all'))
  return (
    <>
      <Segmented
        options={KINDS.map(k => ({ ...k, count: kinds[k.value] }))}
        value={kind}
        onChange={onKind}
        label="Whose pages"
      />
      {compared && (
        <Segmented
          options={STATUSES.map(s => ({ ...s, count: statuses[s.value] }))}
          value={status}
          onChange={onStatus}
          label="Change"
        />
      )}
    </>
  )
}

/** The summary, search, filters and table for one period's data. */
function Results({ data }: { data: CitedUrls }): JSX.Element {
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState<KindFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const found = searchRows(data.urls, query)
  return (
    <>
      <CitedUrlsSummary summary={data.summary} />
      <StartHere data={data} />
      <div className="flex flex-wrap items-center gap-2">
        <Filters
          rows={found}
          compared={data.compared}
          kind={kind}
          status={status}
          onKind={setKind}
          onStatus={setStatus}
        />
        <CitedUrlsSearch value={query} onChange={setQuery} />
      </div>
      {data.total_rows > data.urls.length && (
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          Listing the {n(data.urls.length)} most cited of {n(data.total_rows)} pages; the search and
          filters cover these.
        </p>
      )}
      {/* The key starts a new search or filter on page 1. */}
      <CitedUrlsPages
        key={`${kind}|${status}|${query}`}
        rows={filterRows(found, kind, status)}
        compared={data.compared}
      />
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
        skeleton={<CitedUrlsSkeleton />}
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
