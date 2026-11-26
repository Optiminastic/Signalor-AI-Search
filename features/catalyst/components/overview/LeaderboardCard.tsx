import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

/** Rows shown; the rest of a long field adds little at a glance. */
const SHOWN = 7
const TICKS = 18
const LOGO = 20
/** Column widths shared by the heading row and every brand row, so they line up. */
const COL = {
  rank: 'w-4 shrink-0',
  logo: 'w-5 shrink-0',
  // The name takes the room that's left and truncates, so a row never outgrows its card.
  name: 'min-w-0 flex-1',
  value: 'w-[56px] shrink-0 text-right',
  change: 'w-[64px] shrink-0 text-right',
  // The meter shows only when the card itself is wide enough (container query).
  meter: 'hidden shrink-0 @[420px]:block',
} as const
const VISIBILITY_HELP =
  'AI visibility: the share of AI answers (ChatGPT, Gemini, Claude and others) that name this brand, in your latest analysis.'
const CHANGE_HELP =
  'How much AI visibility moved since the analysis before, in percentage points. +1.8 pts means 19.4% became 21.2%.'

/** The column names above the rows: what each number is. */
function ColumnHeadings(): JSX.Element {
  return (
    <div className="flex items-center gap-2.5 border-b border-[var(--cat-card-border)] px-2.5 pb-2 text-[11.5px] font-medium text-[var(--cat-ink-3)]">
      <span className={COL.rank}>#</span>
      <span className={COL.logo} />
      <span className={`${COL.name} truncate`}>Brand</span>
      <span className={`${COL.meter} w-[88px]`} />
      <span className={`${COL.value} inline-flex items-center justify-end gap-1`}>
        Visibility
        <InfoTip text={VISIBILITY_HELP} align="end" />
      </span>
      <span className={`${COL.change} inline-flex items-center justify-end gap-1`}>
        Change
        <InfoTip text={CHANGE_HELP} align="end" />
      </span>
    </div>
  )
}
const UP = 'text-[#15803d] dark:text-[#4ade80]'
const DOWN = 'text-[#c13b2f] dark:text-[#f87171]'

function Change({ entry }: { entry: LeaderEntry }): JSX.Element {
  if (entry.previous === null) return <span className="text-[var(--cat-ink-3)]">new</span>
  const diff = Math.round((entry.value - entry.previous) * 10) / 10
  if (diff === 0) return <span className="text-[var(--cat-ink-3)]">no change</span>
  return (
    <span className={diff > 0 ? UP : DOWN}>
      {diff > 0 ? '+' : '-'}
      {Math.abs(diff)} pts
    </span>
  )
}

/** How close a brand is to the leader, as a 0-100 meter value. */
function share(value: number, top: number): number {
  return top > 0 ? Math.round((value / top) * 100) : 0
}

function Name({ entry }: { entry: LeaderEntry }): JSX.Element {
  return (
    <span className={`${COL.name} truncate font-medium text-[var(--cat-ink)]`}>
      {entry.name}
      {entry.isBrand && (
        <span className="ml-1.5 text-[11px] font-normal text-[var(--cat-ink-3)]">You</span>
      )}
    </span>
  )
}

function LeaderRow({
  entry,
  rank,
  top,
}: {
  entry: LeaderEntry
  rank: number
  top: number
}): JSX.Element {
  return (
    <li className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]">
      <span className={`${COL.rank} text-[12px] text-[var(--cat-ink-3)] tabular-nums`}>{rank}</span>
      <BrandFavicon domain={entry.domain} name={entry.name} color={entry.color} size={LOGO} />
      <Name entry={entry} />
      <span className={COL.meter}>
        <TickBar
          value={share(entry.value, top)}
          ticks={TICKS}
          showValue={false}
          color={entry.color}
        />
      </span>
      <span className={`${COL.value} font-semibold text-[var(--cat-ink)] tabular-nums`}>
        {entry.value}%
      </span>
      <span className={`${COL.change} text-[12px] font-medium tabular-nums`}>
        <Change entry={entry} />
      </span>
    </li>
  )
}

/** Everyone in the latest analysis, ranked by visibility, with the change since the one before. */
export function LeaderboardCard({ trend }: { trend: CompetitorTrend }): JSX.Element {
  const top = trend.leaders[0]?.value ?? 0
  return (
    <section
      aria-labelledby="overview-leaderboard-heading"
      className="@container flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <div>
        <h2
          id="overview-leaderboard-heading"
          className="text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Leaderboard
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          Who AI names most often, in your latest analysis
        </p>
      </div>
      <DataState
        isLoading={trend.isLoading}
        isError={trend.isError}
        isEmpty={trend.leaders.length === 0}
        emptyTitle="No ranking yet"
        emptyHint="Your ranking appears after your first analysis."
      >
        <ColumnHeadings />
        <ol className="flex flex-col gap-0.5 pt-1">
          {trend.leaders.slice(0, SHOWN).map((entry, i) => (
            <LeaderRow key={entry.key} entry={entry} rank={i + 1} top={top} />
          ))}
        </ol>
      </DataState>
    </section>
  )
}
