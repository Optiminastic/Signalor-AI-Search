import type { SowActivity } from '@/features/catalyst/plan/master-sow'

/** A deliverable's SOW activity titles start with its id: "TECH-01 · Full Technical Site Health Audit". */
const ACTIVITY_PREFIX = /^([A-Z]+-\d{2}) · /

/** The editable SOW cells of one deliverable's activity. */
export interface SowLine {
  id: string
  /** No. of pages / monthly quantity. */
  qty: string
  /** Recommended prep and share SLA. */
  sla: string
}

export function indexActivities(
  activities: readonly SowActivity[],
): ReadonlyMap<string, SowActivity> {
  return new Map(activities.map(a => [a.id, a]))
}

/** The quantity and SLA behind a deliverable, or null when it is not one of the SOW activities. */
export function sowLineOf(
  title: string,
  activities: ReadonlyMap<string, SowActivity>,
): SowLine | null {
  const id = ACTIVITY_PREFIX.exec(title)?.[1]
  const activity = id ? activities.get(id) : undefined
  return activity ? { id: activity.id, qty: activity.qty, sla: activity.sla } : null
}
