'use client'

import {
  STATUS_FILTERS,
  type StatusFilter,
} from '@/features/catalyst/components/agent-page/tools/integrations-model'
import { Search } from '@/lib/icons'

interface IntegrationsToolbarProps {
  query: string
  onQuery: (query: string) => void
  status: StatusFilter
  onStatus: (status: StatusFilter) => void
  /** "4 of 17 connected". */
  summary: string
}

const SEGMENT =
  'h-7 rounded-md px-2.5 text-[12.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

type StatusSwitchProps = Pick<IntegrationsToolbarProps, 'status' | 'onStatus'>

/** All, connected, or not connected. */
function StatusSwitch({ status, onStatus }: StatusSwitchProps): JSX.Element {
  return (
    <div
      role="group"
      aria-label="Show"
      className="flex h-[34px] items-center gap-0.5 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-[3px]"
    >
      {STATUS_FILTERS.map(filter => (
        <button
          key={filter.id}
          type="button"
          aria-pressed={status === filter.id}
          onClick={() => onStatus(filter.id)}
          className={`${SEGMENT} ${status === filter.id ? 'bg-[var(--cat-hover)] text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'}`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  )
}

/** Above the table: search by name or use, and show connected or not-connected tools only. */
export function IntegrationsToolbar(props: IntegrationsToolbarProps): JSX.Element {
  const { query, onQuery, status, onStatus, summary } = props
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex h-[34px] min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 focus-within:ring-2 focus-within:ring-[#e04a3d]/40">
        <Search
          size={15}
          strokeWidth={2}
          aria-hidden
          className="shrink-0 text-[var(--cat-ink-3)]"
        />
        <span className="sr-only">Search integrations</span>
        <input
          type="search"
          value={query}
          onChange={event => onQuery(event.target.value)}
          placeholder="Search tools"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)]"
        />
      </label>
      <StatusSwitch status={status} onStatus={onStatus} />
      <span className="text-[12.5px] whitespace-nowrap text-[var(--cat-ink-3)]">{summary}</span>
    </div>
  )
}
