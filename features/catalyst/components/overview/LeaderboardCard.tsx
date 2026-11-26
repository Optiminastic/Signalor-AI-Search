import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'

/** Rows shown; the rest of a long field adds little at a glance. */
const SHOWN = 7
const TICKS = 18
const LOGO = 20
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
    <span className="w-[112px] truncate font-medium text-[var(--cat-ink)]">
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
    <li
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${entry.isBrand ? 'bg-[var(--cat-hover)]' : ''}`}
    >
      <span className="w-4 text-[12px] text-[var(--cat-ink-3)] tabular-nums">{rank}</span>
      <BrandFavicon domain={entry.domain} name={entry.name} color={entry.color} size={LOGO} />
      <Name entry={entry} />
      <span className="hidden flex-1 sm:block">
        <TickBar
          value={share(entry.value, top)}
          ticks={TICKS}
          showValue={false}
          color={entry.color}
        />
      </span>
      <span className="ml-auto font-semibold text-[var(--cat-ink)] tabular-nums sm:ml-0">
        {entry.value}%
      </span>
      <span className="w-[72px] text-right text-[12px] font-medium tabular-nums">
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
      className="flex flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5"
    >
      <div>
        <h2
          id="overview-leaderboard-heading"
          className="text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Leaderboard
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          Share of AI answers naming each brand, latest analysis
        </p>
      </div>
      <DataState
        isLoading={trend.isLoading}
        isError={trend.isError}
        isEmpty={trend.leaders.length === 0}
        emptyTitle="No ranking yet"
        emptyHint="Your ranking appears after your first analysis."
      >
        <ol className="flex flex-col gap-0.5">
          {trend.leaders.slice(0, SHOWN).map((entry, i) => (
            <LeaderRow key={entry.key} entry={entry} rank={i + 1} top={top} />
          ))}
        </ol>
      </DataState>
    </section>
  )
}
