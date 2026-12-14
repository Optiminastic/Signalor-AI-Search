'use client'

import { useState } from 'react'

import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import {
  citationSummary,
  citedSources,
  type CitationSummary,
  type CitedSource,
  type SourceKind,
} from '@/features/catalyst/components/monitoring/citation-details'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { useCitationDetails } from '@/hooks/useCitationDetails'
import { ExternalLink } from '@/lib/icons'

const HELP =
  'Every link the AI engines put in their answers to your tracked prompts, latest run. "Your site" is your own domain, "Rivals" are the competitors we track, and everything else is a third-party site.'

const FIRST_ROWS = 8

const KIND: Record<SourceKind, { label: string; className: string }> = {
  yours: {
    label: 'Your site',
    className: 'border border-[var(--cat-src-brand)] text-[var(--cat-src-brand)]',
  },
  rival: { label: 'Rival', className: 'bg-[var(--cat-hover)] text-[var(--cat-ink)]' },
  other: { label: 'Third-party', className: 'text-[var(--cat-ink-3)]' },
}

function Stat({ label, value, pct }: { label: string; value: number; pct?: number }): JSX.Element {
  return (
    <div className="min-w-0 rounded-xl border border-[var(--cat-card-border)] px-3 py-2.5">
      <p className="text-[11.5px] text-[var(--cat-ink-3)]">{label}</p>
      <p className="mt-0.5 text-[18px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {value.toLocaleString('en-US')}
        {pct !== undefined && (
          <span className="ml-1 text-[12px] font-normal text-[var(--cat-ink-3)]">({pct}%)</span>
        )}
      </p>
    </div>
  )
}

function Stats({ s }: { s: CitationSummary }): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      <Stat label={`Citations · ${s.sites} sites`} value={s.total} />
      <Stat label="Your site" value={s.yours} pct={s.yoursPct} />
      <Stat label="Rivals' sites" value={s.rivals} pct={s.rivalsPct} />
      <Stat label="Third-party sites" value={s.other} pct={s.otherPct} />
    </div>
  )
}

function ExampleLink({ url }: { url: string }): JSX.Element {
  return (
    <>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex max-w-full items-center gap-1 text-[12.5px] text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)] hover:underline"
        >
          <span className="truncate">{url.replace(/^https?:\/\/(www\.)?/i, '')}</span>
          <ExternalLink size={12} className="shrink-0" aria-hidden />
        </a>
      ) : (
        <span className="text-[12px] text-[var(--cat-ink-3)]">–</span>
      )}
    </>
  )
}

function SourceRow({ row, rank }: { row: CitedSource; rank: number }): JSX.Element {
  const kind = KIND[row.kind]
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <td className="py-2.5 pr-2 text-[12px] text-[var(--cat-ink-3)] tabular-nums">{rank}</td>
      <td className="py-2.5 pr-3">
        <span className="flex min-w-0 items-center gap-2.5">
          <BrandFavicon domain={row.domain} name={row.domain} color="#a1a1aa" size={20} />
          <span className="truncate text-[13px] font-medium text-[var(--cat-ink)]">
            {row.domain}
          </span>
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${kind.className}`}
          >
            {kind.label}
          </span>
        </span>
      </td>
      <td className="py-2.5 pr-6 text-right text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.cited}
        <span className="ml-1 text-[11.5px] font-normal text-[var(--cat-ink-3)]">
          ({row.share}%)
        </span>
      </td>
      <td className="hidden max-w-[320px] py-2.5 pl-2 md:table-cell">
        <ExampleLink url={row.exampleUrl} />
      </td>
    </tr>
  )
}

function SourceTable({ rows }: { rows: CitedSource[] }): JSX.Element {
  const [all, setAll] = useState(false)
  const shown = all ? rows : rows.slice(0, FIRST_ROWS)
  return (
    <div className="flex flex-col gap-2">
      <table className="w-full table-fixed border-collapse text-left">
        <thead>
          <tr className="text-[11px] font-medium tracking-wide text-[var(--cat-ink-3)] uppercase">
            <th className="w-8 pb-2 font-medium">#</th>
            <th className="pb-2 font-medium">Source</th>
            <th className="w-28 pr-6 pb-2 text-right font-medium">Cited</th>
            <th className="hidden w-[42%] pb-2 pl-2 font-medium md:table-cell">Example page</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row, i) => (
            <SourceRow key={row.domain} row={row} rank={i + 1} />
          ))}
        </tbody>
      </table>
      {rows.length > FIRST_ROWS && (
        <button
          type="button"
          onClick={() => setAll(v => !v)}
          aria-expanded={all}
          className="self-start rounded-md px-2 py-1 text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
        >
          {all ? 'Show fewer' : `Show all ${rows.length} sources`}
        </button>
      )}
    </div>
  )
}

/** Market Intel: how many citations the AI answers carry, whose sites they point to, and examples. */
export function CitationDetailsCard(): JSX.Element {
  const { data, isLoading, isError } = useCitationDetails()
  const rows = data ? citedSources(data) : []
  return (
    <section
      aria-labelledby="citation-details-heading"
      className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <div>
        <h2
          id="citation-details-heading"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Citation details
          <InfoTip text={HELP} />
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          The sources AI answers cite for your prompts, latest run
        </p>
      </div>
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={!data || data.total_citations === 0}
        emptyTitle="No citations yet"
        emptyHint="Citations appear once the AI engines answer your tracked prompts with sources."
      >
        {data && <Stats s={citationSummary(data)} />}
        <SourceTable rows={rows} />
      </DataState>
    </section>
  )
}
