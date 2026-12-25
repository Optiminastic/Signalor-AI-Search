'use client'

import { Activity, CircleCheck, ListChecks, Plug } from 'lucide-react'

import { awaitingCount } from '@/features/catalyst/agent-approvals'
import { localToday, planRangeLabel } from '@/features/catalyst/calendar/calendar-model'
import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  share,
  total,
  type DayCount,
  type Slice,
} from '@/features/catalyst/components/agent-page/charts/chart-model'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import { TrendArea } from '@/features/catalyst/components/agent-page/charts/TrendArea'
import {
  activityByDay,
  coveredDays,
  statusSplit,
  typeSplit,
} from '@/features/catalyst/components/agent-page/overview/overview-model'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import { useAgentActivity } from '@/hooks/useAgentActivity'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useAgentStatus } from '@/hooks/useAgentStatus'
import { usePlanCalendar } from '@/hooks/usePlanCalendar'

interface OverviewPanelProps {
  orgSlug: string
}

const DAYS = 14
const CARD = 'rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] p-4'
const CARD_TITLE = 'text-[13px] font-medium text-[var(--cat-ink-2)]'
const CARD_NOTE = 'mt-0.5 text-[11.5px] text-[var(--cat-ink-3)]'

interface StatsProps {
  orgSlug: string
  status: Slice[]
  days: DayCount[]
}

/** The four headline figures, each in its own colour, each opening what is behind it. */
function Stats({ orgSlug, status, days }: StatsProps): JSX.Element {
  const { setTab, setToolsOpen, closePanel } = useAgentUi()
  const waiting = awaitingCount(useAgentApprovals(orgSlug).pending)
  const connected = useAgentStatus(orgSlug)?.connected.length ?? 0
  const done = status.find(slice => slice.key === 'success')
  const did = days.reduce((sum, day) => sum + day.count, 0)
  const openTools = (): void => {
    closePanel()
    setToolsOpen(true)
  }
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      <StatTile
        {...{ label: 'Waiting for you', value: String(waiting), icon: CircleCheck, color: YELLOW }}
        note={waiting === 1 ? 'draft to approve' : 'drafts to approve'}
        onOpen={() => setTab('approvals')}
      />
      <StatTile
        {...{ label: 'Done this month', value: String(done?.count ?? 0), icon: ListChecks }}
        color={GREEN}
        note={`${String(done ? share(done, status) : 0)}% of the plan`}
      />
      <StatTile
        {...{ label: 'Agent activity', value: String(did), icon: Activity, color: BLUE }}
        note={`in the last ${days.length === 1 ? 'day' : `${String(days.length)} days`}`}
        trend={days.map(day => day.count)}
        onOpen={() => setTab('activity')}
      />
      <StatTile
        {...{ label: 'Tools connected', value: String(connected), icon: Plug, color: PURPLE }}
        note={connected === 0 ? 'connect one to send' : 'ready to use'}
        onOpen={openTools}
      />
    </div>
  )
}

/** This month's work split by kind, as a ring with its key. */
function WorkCard({ types, range }: { types: Slice[]; range: string }): JSX.Element {
  return (
    <section className={CARD}>
      <h3 className={CARD_TITLE}>Work this month</h3>
      <p className={CARD_NOTE}>{range || 'By kind of work'}</p>
      {types.length === 0 ? (
        <p className="py-8 text-center text-[12.5px] text-[var(--cat-ink-3)]">
          No plan yet. The Agent builds one after the first analysis.
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Donut slices={types} value={String(total(types))} caption="tasks" />
          <div className="min-w-40 flex-1">
            <Legend slices={types} />
          </div>
        </div>
      )}
    </section>
  )
}

function ActivityCard({ days }: { days: DayCount[] }): JSX.Element {
  const busiest = days.reduce((top, day) => (day.count > top.count ? day : top), days[0])
  return (
    <section className={CARD}>
      <h3 className={CARD_TITLE}>What the Agent did</h3>
      <p className={CARD_NOTE}>
        Each day of the last {days.length}
        {busiest && busiest.count > 0 ? `, ${String(busiest.count)} on its busiest day` : ''}
      </p>
      <div className="mt-4">
        <TrendArea days={days} color={BLUE} />
      </div>
    </section>
  )
}

/** Where every task of the month stands: one coloured tick meter and its key. */
function ProgressCard({ status }: { status: Slice[] }): JSX.Element {
  const done = status.find(slice => slice.key === 'success')
  return (
    <section className={CARD}>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className={CARD_TITLE}>Plan progress</h3>
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          <span className="text-[22px] font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
            {done ? share(done, status) : 0}%
          </span>{' '}
          done
        </p>
      </div>
      <div className="mt-3">
        <SplitTicks slices={status} />
      </div>
      <div className="mt-4">
        <Legend slices={status} columns={2} />
      </div>
    </section>
  )
}

/**
 * The Workspace at a glance: what waits for the owner, how the month's plan is going,
 * what kind of work it holds and how busy the Agent has been. Each figure is counted
 * from the brand's own plan, approvals and activity.
 */
export function OverviewPanel({ orgSlug }: OverviewPanelProps): JSX.Element {
  const plan = usePlanCalendar(orgSlug).plan
  const tasks = plan?.tasks ?? []
  const status = statusSplit(tasks)
  const log = useAgentActivity(orgSlug)
  const today = localToday()
  // On a busy brand the newest page of the log may not reach back the whole window.
  const shown = coveredDays({ entries: log.entries, hasMore: log.hasMore, today, most: DAYS })
  const days = activityByDay(log.entries, today, shown)
  const range = plan ? planRangeLabel(plan.startsOn, plan.endsOn) : ''
  return (
    <div className="flex flex-col gap-2">
      <Stats {...{ orgSlug, status, days }} />
      <div className="grid gap-2 lg:grid-cols-2">
        <WorkCard types={typeSplit(tasks)} range={range} />
        <ActivityCard days={days} />
      </div>
      <ProgressCard status={status} />
    </div>
  )
}
