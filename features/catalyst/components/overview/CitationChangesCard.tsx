'use client'

import { useState } from 'react'

import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { PointsChange } from '@/features/catalyst/components/overview/PointsChange'
import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { overviewColor } from '@/features/catalyst/constants'
import {
  rowsForTab,
  STABLE_WITHIN,
  tabCounts,
  type ChangeRow,
  type ChangeStatus,
  type ChangeTab,
} from '@/features/catalyst/overview-citation-changes'
import type { ChangesView } from '@/hooks/useOverviewData'

/** Rows shown per tab. */
const SHOWN = 8
const LOGO = 16
const HELP = `Every website AI cited when answering your prompts, compared with your analysis before. New: not cited last time. Stable: share moved less than ${STABLE_WITHIN} points.`
const TABS: { value: ChangeTab; label: string }[] = [
  { value: 'top', label: 'Top' },
  { value: 'new', label: 'New' },
  { value: 'increased', label: 'Increased' },
  { value: 'decreased', label: 'Decreased' },
  { value: 'stable', label: 'Stable' },
]
/** Status badges: a word plus a tint, never colour alone. */
const BADGE: Record<ChangeStatus, { label: string; className: string }> = {
  new: {
    label: 'New',
    className: 'bg-[#e8f0fe] text-[#2756b8] dark:bg-[#1e2a44] dark:text-[#8fb3ff]',
  },
  increased: {
    label: 'Increased',
    className: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  },
  decreased: {
    label: 'Decreased',
    className: 'bg-[#fdecea] text-[#c13b2f] dark:bg-[#2e1816] dark:text-[#f87171]',
  },
  stable: { label: 'Stable', className: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
}
const TH = 'px-3 py-2 text-left text-[11.5px] font-medium text-[var(--cat-ink-3)]'
const TD = 'px-3 py-2'

function SourceCell({ row }: { row: ChangeRow }): JSX.Element {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandFavicon
        domain={row.domain}
        name={row.domain}
        color={overviewColor(row.isBrand ? 0 : 1)}
        size={LOGO}
      />
      <span className="truncate text-[var(--cat-ink)]">{row.domain}</span>
      {row.isBrand && <span className="text-[11px] text-[var(--cat-ink-3)]">You</span>}
      {row.isCompetitor && <span className="text-[11px] text-[var(--cat-ink-3)]">Competitor</span>}
    </span>
  )
}

function Row({
  row,
  rank,
  hasPrevious,
}: {
  row: ChangeRow
  rank: number
  hasPrevious: boolean
}): JSX.Element {
  const badge = BADGE[row.status]
  return (
    <tr className="border-t border-[var(--cat-card-border)] text-[13px]">
      <td className={`${TD} w-10 text-[12px] text-[var(--cat-ink-3)] tabular-nums`}>{rank}</td>
      <td className={`${TD} max-w-0`}>
        <SourceCell row={row} />
      </td>
      <td className={`${TD} text-right text-[var(--cat-ink-2)] tabular-nums`}>{row.count}</td>
      <td className={`${TD} text-right font-semibold text-[var(--cat-ink)] tabular-nums`}>
        {row.share}%
      </td>
      <td className={`${TD} text-right text-[12px] font-medium tabular-nums`}>
        {row.change === null ? (
          <span className="text-[var(--cat-ink-3)]">-</span>
        ) : (
          <PointsChange value={row.share} previous={row.previousShare} />
        )}
      </td>
      <td className={`${TD} text-right`}>
        {hasPrevious && (
          <span
            className={`inline-flex rounded-md px-2 py-0.5 text-[11.5px] font-medium ${badge.className}`}
          >
            {badge.label}
          </span>
        )}
      </td>
    </tr>
  )
}

function ChangesTable({
  rows,
  hasPrevious,
}: {
  rows: ChangeRow[]
  hasPrevious: boolean
}): JSX.Element {
  return (
    <table className="w-full table-fixed">
      <thead>
        <tr>
          <th className={`${TH} w-10`}>#</th>
          <th className={TH}>Source</th>
          <th className={`${TH} w-[90px] text-right`}>Citations</th>
          <th className={`${TH} w-[80px] text-right`}>Share</th>
          <th className={`${TH} w-[100px] text-right`}>Change</th>
          <th className={`${TH} w-[110px] text-right`}>Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.slice(0, SHOWN).map((row, i) => (
          <Row key={row.domain} row={row} rank={i + 1} hasPrevious={hasPrevious} />
        ))}
      </tbody>
    </table>
  )
}

interface HeaderProps {
  hasPrevious: boolean
  options: { value: ChangeTab; label: string }[]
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
  const options = TABS.map(t => ({ value: t.value, label: `${t.label} ${counts[t.value]}` }))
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
          <ChangesTable rows={rows} hasPrevious={changes.hasPrevious} />
        </div>
        {rows.length > SHOWN && (
          <p className="text-[12px] text-[var(--cat-ink-3)]">
            Showing {SHOWN} of {rows.length} sources
          </p>
        )}
      </DataState>
    </section>
  )
}
