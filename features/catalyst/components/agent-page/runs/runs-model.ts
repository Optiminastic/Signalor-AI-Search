import { RUN_STATUS, isActive, type RunTone } from '@/features/catalyst/agent-runs'
import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { BLUE, GREEN, NEG, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { AgentRun } from '@/lib/api/agent-mode-runs'

/**
 * The numbers behind the Runs tab's summary: how the loaded runs ended, how often
 * they succeeded, what they added to the calendar and what they cost. Every figure
 * is counted from the runs the tab has loaded (the latest ones).
 * Pure, so the counts are unit tested.
 */

const PERCENT = 100

/** Furthest along first; the run pills' own tones, so the chart and the rows agree. */
const TONES: { tone: RunTone; label: string; color: string }[] = [
  { tone: 'success', label: 'Done', color: GREEN },
  { tone: 'progress', label: 'Working', color: BLUE },
  { tone: 'attention', label: 'Stopped or needs review', color: YELLOW },
  { tone: 'danger', label: 'Failed', color: NEG },
]

/** The runs by how they stand. Every state is listed, so the legend never jumps. */
export function statusSplit(runs: AgentRun[]): Slice[] {
  const counts = new Map<RunTone, number>()
  for (const run of runs) {
    const { tone } = RUN_STATUS[run.status]
    counts.set(tone, (counts.get(tone) ?? 0) + 1)
  }
  return TONES.map(({ tone, label, color }) => ({
    key: tone,
    label,
    color,
    count: counts.get(tone) ?? 0,
  }))
}

export interface SuccessRate {
  /** Runs that are no longer working. */
  finished: number
  succeeded: number
  /** Succeeded as a whole percent of finished; null while nothing has finished. */
  percent: number | null
}

/** How many of the finished runs succeeded. Runs still working are not counted. */
export function successRate(runs: AgentRun[]): SuccessRate {
  const finished = runs.filter(run => !isActive(run.status))
  const succeeded = finished.filter(run => run.status === 'succeeded').length
  const percent = finished.length > 0 ? Math.round((succeeded / finished.length) * PERCENT) : null
  return { finished: finished.length, succeeded, percent }
}

/** How many tasks the runs added to the calendar. */
export function tasksAdded(runs: AgentRun[]): number {
  return runs.reduce((sum, run) => sum + run.addedTaskIds.length, 0)
}

/** What the runs cost in total, in US dollars. */
export function totalSpend(runs: AgentRun[]): number {
  return runs.reduce((sum, run) => sum + run.costUsd, 0)
}

/** How many of the runs the owner started by hand; the rest ran on schedule. */
export function manualCount(runs: AgentRun[]): number {
  return runs.filter(run => run.trigger === 'manual').length
}

/** One figure per run, oldest first (the runs load newest first), for a trend line. */
export function perRun(runs: AgentRun[], pick: (run: AgentRun) => number): number[] {
  return runs.map(pick).reverse()
}

/** Routines take these colours in turn, in the order they first appear. */
const ROUTINE_COLORS = [BLUE, PURPLE, GREEN, YELLOW]

/**
 * The tasks added, by the routine that added them, most first. Routines that
 * added nothing are left out, so this is empty when no run added a task.
 */
export function routineSplit(runs: AgentRun[]): Slice[] {
  const slices = new Map<string, Slice>()
  for (const run of runs) {
    const known = slices.get(run.routineKey)
    const color = known?.color ?? ROUTINE_COLORS[slices.size % ROUTINE_COLORS.length]
    slices.set(run.routineKey, {
      key: run.routineKey,
      label: run.routineTitle || run.routineKey,
      color,
      count: (known?.count ?? 0) + run.addedTaskIds.length,
    })
  }
  return [...slices.values()].filter(slice => slice.count > 0).sort((a, b) => b.count - a.count)
}
