/**
 * What the Outcomes tab shows, computed from actions. Pure: no React.
 * Unknown (null) values are skipped, never counted as zero.
 */
import {
  BACKLINK_KINDS,
  type ActionKind,
  type ResultLabel,
  type SignalAction,
  type StageKey,
  type Traffic,
} from '@/features/catalyst/signals/signals-types'

/** A total, plus whether any action contributed a measured value. */
export interface Total {
  value: number
  measured: boolean
}

function sum(actions: SignalAction[], key: keyof Traffic): Total {
  const values = actions.map(a => a.traffic[key]).filter((v): v is number => v !== null)
  return { value: values.reduce((a, b) => a + b, 0), measured: values.length > 0 }
}

export interface OutcomeSummary {
  actions: number
  clicks: Total
  visits: Total
}

export function summarize(actions: SignalAction[]): OutcomeSummary {
  return {
    actions: actions.length,
    clicks: sum(actions, 'clicks'),
    visits: sum(actions, 'visits'),
  }
}

const reached = (a: SignalAction, key: StageKey): boolean =>
  a.stages.some(s => s.key === key && s.at !== null)

export interface ProgressStep {
  label: string
  value: number
}

/** How many actions reached each stage, ending with those that sent visits. */
export function actionProgress(actions: SignalAction[]): ProgressStep[] {
  return [
    { label: 'Taken', value: actions.length },
    { label: 'Live', value: actions.filter(a => reached(a, 'live')).length },
    { label: 'Crawled', value: actions.filter(a => reached(a, 'crawled')).length },
    { label: 'Cited', value: actions.filter(a => reached(a, 'cited')).length },
    { label: 'Sent visits', value: actions.filter(a => (a.traffic.visits ?? 0) > 0).length },
  ]
}

export type KindFilter = ActionKind | 'all'
export type ResultFilter = ResultLabel | 'all'

export function filterActions(
  actions: SignalAction[],
  filters: { kind: KindFilter; result: ResultFilter },
): SignalAction[] {
  return actions.filter(
    a =>
      (filters.kind === 'all' || a.kind === filters.kind) &&
      (filters.result === 'all' || a.result === filters.result),
  )
}

/** Actions that placed a link to the brand elsewhere, newest first. */
export function backlinkRows(actions: SignalAction[]): SignalAction[] {
  return actions
    .filter(a => BACKLINK_KINDS.includes(a.kind))
    .sort((a, b) => b.at.localeCompare(a.at))
}

const GBP = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
})
const COUNT = new Intl.NumberFormat('en-GB')

/** "-" for unknown, otherwise a grouped number or £ amount. */
export function formatValue(value: number | null, money = false): string {
  if (value === null) return '-'
  return money ? GBP.format(value) : COUNT.format(value)
}

/** "Nov 4", read in UTC so it never shifts a day. */
export function shortDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}
