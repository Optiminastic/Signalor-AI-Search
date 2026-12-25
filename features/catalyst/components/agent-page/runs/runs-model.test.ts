import { describe, expect, it } from 'vitest'

import { total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  manualCount,
  perRun,
  routineSplit,
  statusSplit,
  successRate,
  tasksAdded,
  totalSpend,
} from '@/features/catalyst/components/agent-page/runs/runs-model'
import type { AgentRun } from '@/lib/api/agent-mode-runs'

const run = (over: Partial<AgentRun>): AgentRun =>
  ({
    routineKey: 'weekly_review',
    routineTitle: 'Weekly review',
    trigger: 'schedule',
    status: 'succeeded',
    costUsd: 0,
    addedTaskIds: [],
    ...over,
  }) as AgentRun

/** Newest first, as the tab loads them. */
const RUNS = [
  run({ status: 'running', trigger: 'manual' }),
  run({ status: 'succeeded', addedTaskIds: [1, 2, 3], costUsd: 0.2 }),
  run({ status: 'failed', costUsd: 0.05 }),
  run({ status: 'stopped', routineKey: 'gap_scan', routineTitle: 'Gap scan', addedTaskIds: [4] }),
  run({ status: 'needs_review', routineKey: 'idle', routineTitle: 'Idle', costUsd: 0.25 }),
  run({ status: 'succeeded', addedTaskIds: [5], costUsd: 0.1 }),
]

describe('statusSplit', () => {
  it('counts the runs by where they stand and always lists every state', () => {
    const slices = statusSplit(RUNS)
    expect(Object.fromEntries(slices.map(s => [s.key, s.count]))).toEqual({
      success: 2,
      progress: 1,
      attention: 2,
      danger: 1,
    })
    expect(total(slices)).toBe(RUNS.length)
    expect(statusSplit([]).every(s => s.count === 0)).toBe(true)
  })
})

describe('successRate', () => {
  it('reads succeeded runs as a share of the finished ones, leaving out working runs', () => {
    expect(successRate(RUNS)).toEqual({ finished: 5, succeeded: 2, percent: 40 })
  })

  it('has no rate while nothing has finished', () => {
    expect(successRate([run({ status: 'queued' })])).toEqual({
      finished: 0,
      succeeded: 0,
      percent: null,
    })
    expect(successRate([]).percent).toBeNull()
  })
})

describe('totals', () => {
  it('adds up the tasks added, the spend and the runs started by hand', () => {
    expect(tasksAdded(RUNS)).toBe(5)
    expect(totalSpend(RUNS)).toBeCloseTo(0.6)
    expect(manualCount(RUNS)).toBe(1)
    expect(tasksAdded([])).toBe(0)
    expect(totalSpend([])).toBe(0)
  })

  it('lists one figure per run, oldest first', () => {
    expect(perRun(RUNS, r => r.addedTaskIds.length)).toEqual([1, 0, 1, 0, 3, 0])
  })
})

describe('routineSplit', () => {
  it('counts tasks added per routine, most first, without routines that added none', () => {
    const slices = routineSplit(RUNS)
    expect(slices.map(s => [s.key, s.label, s.count])).toEqual([
      ['weekly_review', 'Weekly review', 4],
      ['gap_scan', 'Gap scan', 1],
    ])
    expect(slices[0].color).not.toBe(slices[1].color)
  })

  it('is empty when no run added a task', () => {
    expect(routineSplit([run({}), run({ status: 'failed' })])).toEqual([])
    expect(routineSplit([])).toEqual([])
  })
})
