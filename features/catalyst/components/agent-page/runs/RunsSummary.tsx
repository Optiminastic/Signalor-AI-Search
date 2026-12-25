import { formatCost } from '@/features/catalyst/agent-runs'
import { total, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { ChartCard } from '@/features/catalyst/components/agent-page/charts/ChartCard'
import { Donut } from '@/features/catalyst/components/agent-page/charts/Donut'
import { Legend } from '@/features/catalyst/components/agent-page/charts/Legend'
import { SplitTicks } from '@/features/catalyst/components/agent-page/charts/SplitTicks'
import { StatTile } from '@/features/catalyst/components/agent-page/charts/StatTile'
import {
  manualCount,
  perRun,
  routineSplit,
  statusSplit,
  successRate,
  tasksAdded,
  totalSpend,
} from '@/features/catalyst/components/agent-page/runs/runs-model'
import { BLUE, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { AgentRun } from '@/lib/api/agent-mode-runs'
import { CheckCircle2, ListChecks, Play, Zap } from '@/lib/icons'

interface RunsSummaryProps {
  /** The runs the tab has loaded: the latest ones, newest first. Never empty. */
  runs: AgentRun[]
}

const QUIET_NOTE = 'py-8 text-center text-[12.5px] text-[var(--cat-ink-3)]'

function plural(count: number, word: string): string {
  return `${String(count)} ${word}${count === 1 ? '' : 's'}`
}

/** How many runs there were and how many of the finished ones succeeded. */
function RunTiles({ runs }: RunsSummaryProps): JSX.Element {
  const manual = manualCount(runs)
  const rate = successRate(runs)
  return (
    <>
      <StatTile
        {...{ label: 'Latest runs', value: String(runs.length), icon: Play, color: PURPLE }}
        note={`${String(runs.length - manual)} scheduled, ${String(manual)} started by you`}
      />
      <StatTile
        {...{ label: 'Success rate', icon: CheckCircle2, color: GREEN }}
        value={rate.percent === null ? '-' : `${String(rate.percent)}%`}
        note={
          rate.finished === 0
            ? 'no run has finished yet'
            : `${String(rate.succeeded)} of ${plural(rate.finished, 'finished run')}`
        }
      />
    </>
  )
}

/** What the runs produced and what they cost, each with its run-by-run trend. */
function OutputTiles({ runs }: RunsSummaryProps): JSX.Element {
  const added = tasksAdded(runs)
  const spend = totalSpend(runs)
  return (
    <>
      <StatTile
        {...{ label: 'Tasks added', value: String(added), icon: ListChecks, color: BLUE }}
        note={`to your calendar by ${plural(runs.length, 'run')}`}
        trend={perRun(runs, run => run.addedTaskIds.length)}
      />
      <StatTile
        {...{ label: 'Spend', value: formatCost(spend), icon: Zap, color: YELLOW }}
        note={`${formatCost(spend / runs.length)} a run on average`}
        trend={perRun(runs, run => run.costUsd)}
      />
    </>
  )
}

function StatusCard({ status }: { status: Slice[] }): JSX.Element {
  return (
    <ChartCard title="How the runs went" note="The latest runs by where they stand">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <Donut slices={status} value={String(total(status))} caption="runs" />
        <div className="min-w-40 flex-1">
          <Legend slices={status} />
        </div>
      </div>
    </ChartCard>
  )
}

function RoutineCard({ routines }: { routines: Slice[] }): JSX.Element {
  return (
    <ChartCard title="Tasks added by routine" note="Which routine put the work on your calendar">
      {routines.length === 0 ? (
        <p className={QUIET_NOTE}>These runs found nothing new to add to your calendar.</p>
      ) : (
        <>
          <SplitTicks slices={routines} />
          <div className="mt-4">
            <Legend slices={routines} />
          </div>
        </>
      )}
    </ChartCard>
  )
}

/**
 * The Runs tab at a glance, above the routines: how many runs there were, how they
 * went, what they added and what they cost. Every figure is counted from the loaded runs.
 */
export function RunsSummary({ runs }: RunsSummaryProps): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        <RunTiles runs={runs} />
        <OutputTiles runs={runs} />
      </div>
      <div className="grid gap-2 lg:grid-cols-2">
        <StatusCard status={statusSplit(runs)} />
        <RoutineCard routines={routineSplit(runs)} />
      </div>
    </div>
  )
}
