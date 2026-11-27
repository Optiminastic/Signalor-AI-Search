/**
 * The Plan tab's details drawer facts and the Add Deliverable form rules.
 * Pure: no React.
 */
import { z } from 'zod'

import {
  forecast,
  lagGroup,
  PICKUP_LAG,
  type LagSummary,
} from '@/features/catalyst/plan/plan-forecast'
import type { Deliverable } from '@/features/catalyst/plan/plan-types'
import { shortDate } from '@/features/catalyst/plan/plan-view-model'

export const TITLE_MAX = 120

/** What Add Deliverable accepts; checked on submit with safeParse. */
export const newDeliverableSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Give it a title of at least 3 characters')
    .max(TITLE_MAX, `Keep the title under ${TITLE_MAX} characters`),
  pillar: z.enum(['technical', 'content', 'schema', 'off_page']),
  owner: z.enum(['agency', 'client_dev', 'client_content']),
})

export interface FormulaRow {
  label: string
  /** The symbol from the spec, shown small beside the label. */
  symbol?: string
  value: string
}

/** The drawer's forecast formula: the lags in force and the dates they give. */
export function forecastFormula(d: Deliverable, summary: LagSummary): FormulaRow[] {
  const f = forecast(d, summary.lags)
  const group = lagGroup(d.pillar)
  const lag =
    f.liveLagDays === null
      ? `${summary.lags[group]}d (${summary.isEstimate[group] ? 'default estimate' : 'median estimate'})`
      : `${f.liveLagDays}d (actual)`
  let impact = 'Not shared yet'
  if (d.impactPoints !== null)
    impact = `${d.impactPoints > 0 ? '+' : ''}${d.impactPoints} pts vis (verified)`
  else if (f.impact) impact = `${shortDate(f.impact.from)}–${shortDate(f.impact.to)}`
  return [
    { label: 'Client Execution Lag', symbol: 'L_exec', value: lag },
    {
      label: 'AI / SERP Pickup Lag',
      symbol: 'L_pickup',
      value: `${PICKUP_LAG.min}–${PICKUP_LAG.max}d`,
    },
    {
      label: 'Expected Live Date',
      value: f.live ? `${f.liveIsEstimate ? 'Est. ' : ''}${shortDate(f.live)}` : 'Not shared yet',
    },
    { label: 'Expected Impact Window', value: impact },
  ]
}
