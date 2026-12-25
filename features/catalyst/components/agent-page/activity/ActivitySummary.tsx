import { localToday } from '@/features/catalyst/calendar/calendar-model'
import {
  busiestDay,
  categorySplit,
  dailyCounts,
  dayName,
  oldestDay,
  outcomeSplit,
  topSlice,
} from '@/features/catalyst/components/agent-page/activity/activity-model'
import {
  countOf,
  share,
  total,
  type DayCount,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { DayBars } from '@/features/catalyst/components/agent-page/charts/DayBars'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { BLUE, GREEN, NEG, PURPLE } from '@/features/catalyst/constants'
import type { ActivityEntry } from '@/lib/api/agent-mode-activity'
import { Activity, AlertTriangle, CalendarDays, CheckCircle2, Layers } from '@/lib/icons'

interface ActivitySummaryProps {
  /** The entries the log shows: everything loaded so far for the chosen category. */
  entries: ActivityEntry[]
  /** True when older activity exists that has not been loaded. */
  hasMore: boolean
  /** True when the log is narrowed to one kind of work. */
  filtered: boolean
}

const QUIET_NOTE = 'py-8 text-center text-[12.5px] text-[var(--cat-ink-3)]'

interface CountTilesProps {
  entries: ActivityEntry[]
  hasMore: boolean
  outcomes: Slice[]
  days: DayCount[]
}

/** How much the Agent did, how much of it went through, and how much did not. */
function CountTiles({ entries, hasMore, outcomes, days }: CountTilesProps): JSX.Element {
  const since = oldestDay(entries)
  const done = outcomes.find(slice => slice.key === 'succeeded')
  const failed = countOf(outcomes, 'failed')
  const blocked = countOf(outcomes, 'blocked')
  return (
    <>
      <StatTile
        {...{ label: 'Actions', value: String(entries.length), icon: Activity, color: BLUE }}
        note={hasMore || !since ? 'newest loaded, older ones exist' : `since ${dayName(since)}`}
        trend={days.map(day => day.count)}
      />
      <StatTile
        {...{ label: 'Went through', value: String(done?.count ?? 0), icon: CheckCircle2 }}
        color={GREEN}
        note={`${String(done ? share(done, outcomes) : 0)}% of these actions`}
      />
      <StatTile
        {...{ label: 'Did not go through', value: String(failed + blocked), icon: AlertTriangle }}
        color={NEG}
        note={
          failed + blocked === 0
            ? 'nothing failed or was stopped'
            : `${String(failed)} failed, ${String(blocked)} stopped`
        }
      />
    </>
  )
}

/** The kind of work the Agent did most; with one kind chosen, its busiest day instead. */
function BusiestTile({ kinds, days }: { kinds: Slice[] | null; days: DayCount[] }): JSX.Element {
  if (kinds) {
    const top = topSlice(kinds)
    return (
      <StatTile
        {...{ label: 'Busiest area', value: top?.label ?? '-', icon: Layers, color: PURPLE }}
        note={top ? `${String(top.count)} of ${String(total(kinds))} actions` : 'nothing yet'}
      />
    )
  }
  const top = busiestDay(days)
  return (
    <StatTile
      {...{ label: 'Busiest day', value: top ? dayName(top.day) : '-', icon: CalendarDays }}
      color={PURPLE}
      note={top ? `${String(top.count)} actions that day` : 'no recent day stands out'}
    />
  )
}

function DailyCard({ days }: { days: DayCount[] }): JSX.Element {
  const top = busiestDay(days)
  return (
    <ChartCard
      title="Activity per day"
      note={
        days.length > 0
          ? `Each of the last ${String(days.length)} days${top ? `, ${String(top.count)} on the busiest` : ''}`
          : 'By day'
      }
    >
      {days.length > 0 ? (
        <DayBars days={days} color={BLUE} />
      ) : (
        <p className={QUIET_NOTE}>
          The activity loaded so far covers too few days to chart. Show older activity to see more.
        </p>
      )}
    </ChartCard>
  )
}

interface SplitCardProps {
  title: string
  note: string
  slices: Slice[]
}

function SplitCard({ title, note, slices }: SplitCardProps): JSX.Element {
  return (
    <ChartCard title={title} note={note}>
      <SplitTicks slices={slices} />
      <div className="mt-4">
        <Legend slices={slices} />
      </div>
    </ChartCard>
  )
}

/**
 * The Activity tab at a glance, above the log: how much the Agent did, how it went,
 * when, and on what. Every figure is counted from the log entries loaded so far.
 */
export function ActivitySummary({ entries, hasMore, filtered }: ActivitySummaryProps): JSX.Element {
  const outcomes = outcomeSplit(entries)
  const kinds = categorySplit(entries)
  const days = dailyCounts({ entries, hasMore, today: localToday() })
  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        <CountTiles {...{ entries, hasMore, outcomes, days }} />
        <BusiestTile kinds={filtered ? null : kinds} days={days} />
      </div>
      <div className="grid gap-2 lg:grid-cols-2">
        <DailyCard days={days} />
        {filtered ? (
          <SplitCard
            title="How it went"
            note="The loaded actions by how they ended"
            slices={outcomes}
          />
        ) : (
          <SplitCard title="By kind of work" note="The loaded actions by area" slices={kinds} />
        )}
      </div>
    </div>
  )
}
