import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { overviewColor } from '@/features/catalyst/constants'
import {
  citationSplit,
  topSources,
  type CitationSplit,
  type SourceRow,
} from '@/features/catalyst/overview-citations'
import type { CitationsView } from '@/hooks/useOverviewData'

/** Your site wears your brand's chart colour; everyone else is neutral. */
const YOU = overviewColor(0)
const COMPETITOR = '#a1a1aa'
const OTHER = 'var(--cat-hover)'
const NEUTRAL_TICK = '#a1a1aa'
const TICKS = 12
const LOGO = 16
const HELP =
  'The websites AI engines cite as sources when they answer your tracked prompts, as a share of all citations. Getting mentioned on the top sites is the fastest way into AI answers.'

const SPLIT = [
  { key: 'brand', label: 'Yours', color: YOU },
  { key: 'competitor', label: 'Competitors', color: COMPETITOR },
  { key: 'other', label: 'Other sites', color: OTHER },
] as const

/** Yours / competitors / others as one bar, with your share as the headline. */
function SplitBar({ split }: { split: CitationSplit }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        <span className="mr-1.5 text-[26px] leading-none font-semibold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {split.brand}%
        </span>
        of citations are your site
      </p>
      <div className="flex h-2 gap-[2px] overflow-hidden rounded-full">
        {SPLIT.map(s =>
          split[s.key] > 0 ? (
            <span
              key={s.key}
              className="h-full"
              style={{ width: `${split[s.key]}%`, background: s.color }}
            />
          ) : null,
        )}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--cat-ink-3)]">
        {SPLIT.map(s => (
          <li key={s.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-[2px]" style={{ background: s.color }} />
            {s.label} {split[s.key]}%
          </li>
        ))}
      </ul>
    </div>
  )
}

function SourceItem({ row, top }: { row: SourceRow; top: number }): JSX.Element {
  return (
    <li className="flex items-center gap-2.5 py-1.5 text-[13px]">
      <BrandFavicon
        domain={row.domain}
        name={row.domain}
        color={row.isBrand ? YOU : COMPETITOR}
        size={LOGO}
      />
      <span className="min-w-0 flex-1 truncate text-[var(--cat-ink)]" title={row.domain}>
        {row.domain}
        {row.isBrand && <span className="ml-1.5 text-[11px] text-[var(--cat-ink-3)]">You</span>}
        {row.isCompetitor && (
          <span className="ml-1.5 text-[11px] text-[var(--cat-ink-3)]">Competitor</span>
        )}
      </span>
      <span className="hidden shrink-0 @[300px]:block">
        <TickBar
          value={top > 0 ? Math.round((row.share / top) * 100) : 0}
          ticks={TICKS}
          showValue={false}
          color={row.isBrand ? YOU : NEUTRAL_TICK}
        />
      </span>
      <span className="w-[44px] shrink-0 text-right font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.share}%
      </span>
    </li>
  )
}

/** The sites AI cites most for your prompts, and how much of that is you. */
export function TopSourcesCard({ citations }: { citations: CitationsView }): JSX.Element {
  const rows = citations.data ? topSources(citations.data) : []
  const top = Math.max(0, ...rows.map(r => r.share))
  return (
    <section
      aria-labelledby="overview-sources-heading"
      className="@container flex min-w-0 flex-col gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <h2
        id="overview-sources-heading"
        className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--cat-ink)]"
      >
        Top cited sources
        <InfoTip text={HELP} />
      </h2>
      <DataState
        isLoading={citations.isLoading}
        isError={citations.isError}
        isEmpty={rows.length === 0}
        emptyTitle="No citations yet"
        emptyHint="Cited sources appear after your first analysis."
      >
        {citations.data && <SplitBar split={citationSplit(citations.data)} />}
        <ol className="flex flex-1 flex-col justify-between divide-y divide-[var(--cat-card-border)] border-t border-[var(--cat-card-border)]">
          {rows.map(row => (
            <SourceItem key={row.domain} row={row} top={top} />
          ))}
        </ol>
      </DataState>
    </section>
  )
}
