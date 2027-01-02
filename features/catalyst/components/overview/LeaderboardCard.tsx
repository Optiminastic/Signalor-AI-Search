import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { DataState } from '@/features/catalyst/components/DataState'
import { InfoTip } from '@/features/catalyst/components/overview/InfoTip'
import { ManageCompetitorsLink } from '@/features/catalyst/components/overview/ManageCompetitorsLink'
import { LeaderboardSkeleton } from '@/features/catalyst/components/overview/skeletons/LeaderboardSkeleton'
import { rankLeaders, type RankedLeader } from '@/features/catalyst/leaderboard-rank'
import { sharesOfHundred } from '@/features/catalyst/leaderboard-shares'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'
import type { CompetitorTrend } from '@/hooks/useCompetitorTrend'
import { useReveal } from '@/hooks/useReveal'

/** The Leaderboard's anchor: the Share of voice KPI scrolls here. */
export const LEADERBOARD_ID = 'overview-leaderboard'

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
  'Ranked by AI visibility: the share of tracked AI responses (ChatGPT, Gemini, Claude and others) that name this brand, highest first. Brands with the same visibility share a rank. Share of voice never changes the order.'
const SOV_HELP =
  'Share of voice: this brand’s part of all brand mentions. You and every competitor you track together make 100%, including any not listed here.'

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
        SOV
        <InfoTip text={SOV_HELP} align="end" />
      </span>
    </div>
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

interface LeaderRowProps {
  ranked: RankedLeader
  /** The leader's visibility, which sets the meter scale. */
  top: number
  /** This brand's part of 100, out of every tracked brand (also those not listed). */
  percent: number
}

function LeaderRow({ ranked, top, percent }: LeaderRowProps): JSX.Element {
  const { entry, rank, why } = ranked
  return (
    <li title={why} className="flex items-center gap-2.5 px-2.5 py-2 text-[13px]">
      <span className="sr-only">{why}</span>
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
      <span
        className={`${COL.change} text-[12.5px] font-medium text-[var(--cat-ink-2)] tabular-nums`}
      >
        {percent}%
      </span>
    </li>
  )
}

/** The card's title, subtitle and the link to edit competitors. */
function LeaderboardHeading({ manageable }: { manageable: boolean }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2
          id="overview-leaderboard-heading"
          className="text-[15px] font-semibold text-[var(--cat-ink)]"
        >
          Competitors leaderboard
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--cat-ink-3)]">
          Who AI names most often, in your latest analysis
        </p>
      </div>
      {manageable && <ManageCompetitorsLink />}
    </div>
  )
}

interface LeaderboardCardProps {
  trend: CompetitorTrend
  /** False on the public site, where the card shows sample data and there is no brand to load. */
  manageable?: boolean
}

interface SharedLeader {
  ranked: RankedLeader
  percent: number
}

/** Each brand with its share of voice, split over the whole field so it matches the KPI. */
function withShares(all: RankedLeader[]): SharedLeader[] {
  const percents = sharesOfHundred(all.map(r => r.entry.named ?? r.entry.value))
  return all.map((ranked, i) => ({ ranked, percent: percents[i] ?? 0 }))
}

/** The top rows; your own brand takes the last one when it ranks lower. */
function visibleRows(all: SharedLeader[]): SharedLeader[] {
  const own = all.findIndex(row => row.ranked.entry.isBrand)
  const you = all[own]
  return you && own >= SHOWN ? [...all.slice(0, SHOWN - 1), you] : all.slice(0, SHOWN)
}

/** Everyone in the latest analysis, ranked by visibility, with each one's share of voice. */
export function LeaderboardCard({ trend, manageable = true }: LeaderboardCardProps): JSX.Element {
  // Ranked by visibility alone; share of voice is worked out from the same rows.
  const shown = visibleRows(withShares(rankLeaders(trend.leaders)))
  const top = shown[0]?.ranked.entry.value ?? 0
  const reveal = useReveal<HTMLElement>('leaderboard', !trend.isLoading && shown.length > 0)
  return (
    <section
      {...reveal}
      id={LEADERBOARD_ID}
      aria-labelledby="overview-leaderboard-heading"
      className="@container flex min-w-0 scroll-mt-24 flex-col gap-4 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 transition-shadow duration-500 target:ring-2 target:ring-[var(--primary)]"
    >
      <LeaderboardHeading manageable={manageable} />
      <DataState
        isLoading={trend.isLoading}
        skeleton={<LeaderboardSkeleton />}
        isError={trend.isError}
        isEmpty={trend.leaders.length === 0}
        emptyTitle="No ranking yet"
        emptyHint="Your ranking appears after your first analysis."
      >
        <ColumnHeadings />
        <ol className="flex flex-col gap-0.5 pt-1">
          {shown.map(({ ranked, percent }) => (
            <LeaderRow key={ranked.entry.key} ranked={ranked} top={top} percent={percent} />
          ))}
        </ol>
      </DataState>
    </section>
  )
}
