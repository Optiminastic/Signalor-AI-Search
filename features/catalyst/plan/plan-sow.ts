/**
 * SOW & Governance: each pillar's contract quota per month or quarter, and how much
 * of it is delivered this period. Pure: no React.
 */
import type { Deliverable, Pillar } from '@/features/catalyst/plan/plan-types'

export type SowPillar = 'technical_schema' | 'content' | 'off_page' | 'reporting'
export type SowPeriod = 'month' | 'quarter'

export interface SowQuota {
  pillar: SowPillar
  title: string
  scope: string
  /** e.g. "1 Audit + 10 Fixes / Qtr" */
  quotaLabel: string
  quota: number
  period: SowPeriod
  /** Delivered this period before the plan's own deliverables are counted. */
  baseline: number
  agencyResponsibility: string
  clientResponsibility: string
  estGeoLift: string
}

export interface SowRow extends SowQuota {
  done: number
  /** 0-100, capped at 100. */
  percent: number
}

/** Which SOW line a deliverable counts toward. */
export function sowPillarOf(pillar: Pillar): SowPillar {
  if (pillar === 'content') return 'content'
  if (pillar === 'off_page') return 'off_page'
  return 'technical_schema'
}

/** Whether an ISO date falls in the same month (or quarter) as `now`, in UTC. */
export function inPeriod(iso: string, period: SowPeriod, now: Date): boolean {
  const at = new Date(iso)
  if (at.getUTCFullYear() !== now.getUTCFullYear()) return false
  if (period === 'month') return at.getUTCMonth() === now.getUTCMonth()
  return Math.floor(at.getUTCMonth() / 3) === Math.floor(now.getUTCMonth() / 3)
}

/** Progress per SOW line: the baseline plus this period's deliverables that went live. */
export function sowProgress(
  quotas: SowQuota[],
  deliverables: Deliverable[],
  now = new Date(),
): SowRow[] {
  return quotas.map(q => {
    const live = deliverables.filter(
      d => d.liveAt && sowPillarOf(d.pillar) === q.pillar && inPeriod(d.liveAt, q.period, now),
    ).length
    const done = q.baseline + live
    return {
      ...q,
      done,
      percent: q.quota > 0 ? Math.min(100, Math.round((done / q.quota) * 100)) : 0,
    }
  })
}
