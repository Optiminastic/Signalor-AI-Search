/**
 * The Plan tab's forecast maths. Pure: no React.
 *
 *   Live (estimated) = Shared + the pillar's client execution lag
 *   Impact window    = Live (actual or estimated) + the AI pickup window
 *   Pickup window    = measured per brand from AI crawler hits and citations (GET pickup/),
 *                      else 14 to 21 days, labelled an estimate
 *   Lag per group    = median(live - shared) over delivered items, else a default
 */
import type { Deliverable, Pillar, PillarLags } from '@/features/catalyst/plan/plan-types'

const DAY_MS = 24 * 60 * 60 * 1000

/** AI / SERP pickup lag after going live, in days, until a brand's own is measured. */
export const PICKUP_LAG = { min: 14, max: 21 } as const

export type PickupConfidence = 'measured' | 'partial' | 'estimate'

/** The pickup window in force: measured from the brand's crawler data, or the default. */
export interface PickupWindow {
  min: number
  max: number
  confidence: PickupConfidence
  /** What it was measured from, e.g. "crawl wait 5d + citation lag 3d". */
  detail?: string
}

export const DEFAULT_PICKUP: PickupWindow = { ...PICKUP_LAG, confidence: 'estimate' }

/** Used until a brand has delivered items of its own to learn from. */
export const DEFAULT_LAGS: PillarLags = { techSchema: 16, content: 4, offPage: 12 }

/** Which lag a pillar runs on: technical and schema work share the client's dev team. */
export function lagGroup(pillar: Pillar): keyof PillarLags {
  if (pillar === 'content') return 'content'
  if (pillar === 'off_page') return 'offPage'
  return 'techSchema'
}

export function addDays(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * DAY_MS).toISOString()
}

/** Whole days from one ISO date to another. */
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / DAY_MS)
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const value = sorted.length % 2 ? sorted[mid] : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
  return Math.round(value ?? 0)
}

export interface LagSummary {
  lags: PillarLags
  /** True per group when it falls back to the default (no delivered items yet). */
  isEstimate: Record<keyof PillarLags, boolean>
  /** The AI pickup window: measured per brand, or the default estimate. */
  pickup: PickupWindow
}

/** Median client turnaround per group from delivered items, falling back to defaults. */
export function learnedLags(deliverables: Deliverable[]): LagSummary {
  const groups: (keyof PillarLags)[] = ['techSchema', 'content', 'offPage']
  const lags = { ...DEFAULT_LAGS }
  const isEstimate = { techSchema: true, content: true, offPage: true }
  for (const group of groups) {
    const done = deliverables.flatMap(d =>
      d.sharedAt && d.liveAt && lagGroup(d.pillar) === group
        ? [daysBetween(d.sharedAt, d.liveAt)]
        : [],
    )
    const value = median(done)
    if (value !== null) {
      lags[group] = value
      isEstimate[group] = false
    }
  }
  return { lags, isEstimate, pickup: DEFAULT_PICKUP }
}

export interface Forecast {
  /** Actual live date, or the estimate from the lag; null until shared. */
  live: string | null
  liveIsEstimate: boolean
  /** Days from shared to live, when actually live. */
  liveLagDays: number | null
  /** The window impact should show in; null until shared. */
  impact: { from: string; to: string } | null
}

/** The three-date forecast for one deliverable, given the lags and pickup window in force. */
export function forecast(
  d: Deliverable,
  lags: PillarLags,
  pickup: PickupWindow = DEFAULT_PICKUP,
): Forecast {
  if (!d.sharedAt) return { live: null, liveIsEstimate: true, liveLagDays: null, impact: null }
  const live = d.liveAt ?? addDays(d.sharedAt, lags[lagGroup(d.pillar)])
  return {
    live,
    liveIsEstimate: d.liveAt === null,
    liveLagDays: d.liveAt ? daysBetween(d.sharedAt, d.liveAt) : null,
    impact: { from: addDays(live, pickup.min), to: addDays(live, pickup.max) },
  }
}
