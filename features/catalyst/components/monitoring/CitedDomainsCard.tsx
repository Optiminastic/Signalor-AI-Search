'use client'

import { useState } from 'react'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { DataState } from '@/features/catalyst/components/DataState'
import { Draw } from '@/features/catalyst/components/Draw'
import { ClassifyingChip } from '@/features/catalyst/components/overview/DomainAnalysisCard'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { SkeletonTable } from '@/features/catalyst/components/skeletons/SkeletonTable'
import { DOMAIN_CATEGORIES } from '@/features/catalyst/domain-categories'
import type { MarketCitationRow, MarketCitations } from '@/features/catalyst/market-citations'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useMarketCitations } from '@/hooks/useMarketCitations'

const HELP =
  'Every site the AI engines cite when answering your tracked prompts, whether or not the answer names you. "Naming you" counts the citations in answers that mention you.'

/** Rows shown before "Show all". */
const FIRST_ROWS = 20
const LOGO = 20
const SHARE_TICKS = 16

function TypeChip({ row }: { row: MarketCitationRow }): JSX.Element {
  if (row.category === null) {
    return <span className="text-[12px] text-[var(--cat-ink-3)]">Classifying…</span>
  }
  const type = DOMAIN_CATEGORIES[row.category]
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] leading-tight text-[var(--cat-ink-2)]">
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-[2px]"
        style={{ background: type.color }}
      />
      {type.label}
    </span>
  )
}

function Row({ row }: { row: MarketCitationRow }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <td className="py-2.5 pr-3">
        <span className="flex min-w-0 items-center gap-2.5">
          <BrandFavicon domain={row.domain} name={row.domain} color="#a1a1aa" size={LOGO} />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium text-[var(--cat-ink)]">
              {row.domain}
            </span>
            {/* Narrow cards have no Type column: the type sits under the domain. */}
            <span className="@lg:hidden">
              <TypeChip row={row} />
            </span>
          </span>
        </span>
      </td>
      <td className="hidden py-2.5 pr-3 @lg:table-cell">
        <TypeChip row={row} />
      </td>
      <td className="py-2.5 pr-3 text-right text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.citations}
      </td>
      <td className="py-2.5 pr-3 text-right text-[13px] text-[var(--cat-ink-2)] tabular-nums">
        {row.naming}
      </td>
      <td className="hidden py-2.5 @2xl:table-cell">
        <span className="flex items-center gap-2">
          <span className="hidden @4xl:block">
            <TickBar value={row.share} ticks={SHARE_TICKS} showValue={false} />
          </span>
          <span className="text-[12px] text-[var(--cat-ink-2)] tabular-nums">{row.share}%</span>
        </span>
      </td>
    </tr>
  )
}

const HEAD = 'pb-2 text-[11.5px] font-medium text-[var(--cat-ink-3)]'

function CitationsTable({ rows }: { rows: MarketCitationRow[] }): JSX.Element {
  return (
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr>
          <th scope="col" className={`${HEAD} text-left @2xl:w-[34%]`}>
            Domain
          </th>
          <th scope="col" className={`${HEAD} hidden w-[28%] text-left @lg:table-cell`}>
            Type
          </th>
          <th scope="col" className={`${HEAD} w-[76px] pr-3 text-right`}>
            Citations
          </th>
          <th scope="col" className={`${HEAD} w-[76px] pr-3 text-right`}>
            Naming you
          </th>
          <th scope="col" className={`${HEAD} hidden text-left @2xl:table-cell`}>
            Share
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <Row key={row.domain} row={row} />
        ))}
      </tbody>
    </table>
  )
}

function Header({ data }: { data: MarketCitations }): JSX.Element {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div>
        <h2
          id="market-cited-domains-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Citations by domain
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          {data.rows.length} sites cited {data.total} times in AI answers to your prompts
        </p>
      </div>
      {data.pending > 0 && <ClassifyingChip count={data.pending} />}
    </div>
  )
}

/** Signals > Visibility > Trends: every domain cited in the brand's AI answers, most cited first. */
export function CitedDomainsCard(): JSX.Element {
  const { slug } = useActiveProject()
  const { data, isLoading, isError } = useMarketCitations(slug)
  const [showAll, setShowAll] = useState(false)
  const rows = showAll ? data.rows : data.rows.slice(0, FIRST_ROWS)
  return (
    <section
      aria-labelledby="market-cited-domains-heading"
      className="@container flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <Header data={data} />
      <DataState
        isLoading={isLoading}
        skeleton={<SkeletonTable rows={10} columns={['w-28', 'w-16', 'w-12']} logo />}
        isError={isError}
        isEmpty={data.rows.length === 0}
        emptyTitle="No cited sites yet"
        emptyHint="Sites appear once the AI engines answer your tracked prompts and cite their sources."
      >
        <Draw name="cited-domains">
          <CitationsTable rows={rows} />
        </Draw>
        {data.rows.length > FIRST_ROWS && (
          <button
            type="button"
            className={`${CONTROL_CHIP} self-center`}
            onClick={() => setShowAll(v => !v)}
          >
            {showAll ? `Show top ${FIRST_ROWS}` : `Show all ${data.rows.length}`}
          </button>
        )}
      </DataState>
    </section>
  )
}
