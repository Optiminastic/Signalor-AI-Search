/**
 * What the Smart Forecast table shows: which rows a filter keeps, and the labels in
 * each step of the three-date timeline. Pure: no React.
 */
import type { Forecast } from '@/features/catalyst/plan/plan-forecast'
import type { Deliverable, Pillar } from '@/features/catalyst/plan/plan-types'

export type PlanFilter = 'all' | Pillar | 'awaiting_client'

export const PLAN_FILTERS: { value: PlanFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'technical', label: 'Technical' },
  { value: 'content', label: 'Content' },
  { value: 'schema', label: 'Schema' },
  { value: 'off_page', label: 'Off-Page' },
  { value: 'awaiting_client', label: 'Awaiting Client' },
]

export function filterDeliverables(list: Deliverable[], filter: PlanFilter): Deliverable[] {
  if (filter === 'all') return list
  if (filter === 'awaiting_client') return list.filter(d => d.status === 'awaiting_client')
  return list.filter(d => d.pillar === filter)
}

/** Dates in UTC so a day never shifts with the viewer's time zone. */
const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

export function shortDate(iso: string): string {
  return DAY.format(new Date(iso))
}

/** done: it happened; estimate: forecast only; none: nothing to forecast yet. */
export type StepState = 'done' | 'estimate' | 'none'

export interface TimelineStep {
  label: 'Shared' | 'Live' | 'Impact'
  value: string
  state: StepState
  /** A measured result worth highlighting (actual live lag, verified impact). */
  emphasis?: 'positive' | 'negative'
}

function impactStep(d: Deliverable, f: Forecast): TimelineStep {
  if (d.impactPoints !== null) {
    const sign = d.impactPoints > 0 ? '+' : ''
    return {
      label: 'Impact',
      value: `${sign}${d.impactPoints} pts vis`,
      state: 'done',
      emphasis: d.impactPoints >= 0 ? 'positive' : 'negative',
    }
  }
  if (!f.impact) return { label: 'Impact', value: '-', state: 'none' }
  return {
    label: 'Impact',
    value: `${shortDate(f.impact.from)}–${shortDate(f.impact.to)}`,
    state: 'none',
  }
}

function liveStep(f: Forecast): TimelineStep {
  if (!f.live) return { label: 'Live', value: '-', state: 'none' }
  if (f.liveIsEstimate)
    return { label: 'Live', value: `Est. ${shortDate(f.live)}`, state: 'estimate' }
  return {
    label: 'Live',
    value: `${shortDate(f.live)} (${f.liveLagDays}d)`,
    state: 'done',
    emphasis: 'positive',
  }
}

/** The three steps of a deliverable's timeline: shared, live and impact. */
export function timelineSteps(
  d: Deliverable,
  f: Forecast,
): [TimelineStep, TimelineStep, TimelineStep] {
  const shared: TimelineStep = d.sharedAt
    ? { label: 'Shared', value: shortDate(d.sharedAt), state: 'done' }
    : { label: 'Shared', value: 'Not shared', state: 'none' }
  return [shared, liveStep(f), impactStep(d, f)]
}
