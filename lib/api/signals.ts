import { z } from 'zod'

import {
  KIND_LABEL,
  RESULT_LABEL,
  type ActionKind,
  type ResultLabel,
  type SignalAction,
  type StageKey,
} from '@/features/catalyst/signals/signals-types'

import { apiGet } from './client'

/**
 * Signals - the action ledger (ranking-be apps.signals, epic Feature 2): every
 * action taken for the brand, from every source, newest first.
 */

const STAGE_KEYS = ['live', 'crawled', 'indexed', 'cited'] as const
const nullableNumber = z.number().nullable().default(null)

const ledgerActionSchema = z.object({
  id: z.string(),
  source: z.string(),
  // Plain strings, narrowed below: a kind or result added on the server must not
  // break the whole list.
  kind: z.string(),
  title: z.string(),
  target_url: z.string().default(''),
  placed_on: z.string().nullable().default(null),
  evidence_url: z.string().nullable().default(null),
  actor: z.enum(['signalor', 'client']),
  status: z.string().default(''),
  at: z.string(),
  stages: z
    .array(
      z.object({
        key: z.enum(STAGE_KEYS),
        at: z.string().nullable().default(null),
        detail: z.string().nullable().default(null),
      }),
    )
    .default([]),
  traffic: z
    .object({
      clicks: nullableNumber,
      visits: nullableNumber,
      carts: nullableNumber,
      orders: nullableNumber,
      revenue: nullableNumber,
    })
    .default({ clicks: null, visits: null, carts: null, orders: null, revenue: null }),
  result: z.string(),
  why: z.string().default(''),
  citations: z
    .array(z.object({ prompt: z.string(), engine: z.string(), at: z.string() }))
    .default([]),
})

export const actionLedgerSchema = z.object({
  actions: z.array(ledgerActionSchema).default([]),
  sources: z.record(z.string(), z.boolean()).default({}),
  days: z.number().default(90),
})
export type ActionLedger = z.infer<typeof actionLedgerSchema>
type LedgerAction = z.infer<typeof ledgerActionSchema>

const isKind = (k: string): k is ActionKind => k in KIND_LABEL
const isResult = (r: string): r is ResultLabel => r in RESULT_LABEL

/** The server's action in the screens' shape. Unknown kinds read as content, unknown results as unknown. */
export function toSignalAction(a: LedgerAction): SignalAction {
  return {
    id: a.id,
    kind: isKind(a.kind) ? a.kind : 'content',
    title: a.title,
    targetUrl: a.target_url,
    placedOn: a.placed_on ?? undefined,
    actor: a.actor,
    at: a.at,
    stages: a.stages.map(s => ({
      key: s.key as StageKey,
      at: s.at,
      detail: s.detail ?? undefined,
    })),
    traffic: a.traffic,
    result: isResult(a.result) ? a.result : 'unknown',
    why: a.why,
    windows: [],
    citations: a.citations,
  }
}

/** GET /api/signals/runs/s/<slug>/actions/ → the brand's actions, newest first. */
export async function getSignalActions(slug: string, days = 90): Promise<SignalAction[]> {
  const ledger = actionLedgerSchema.parse(
    await apiGet<unknown>(`/api/signals/runs/s/${slug}/actions/?days=${days}`),
  )
  return ledger.actions.map(toSignalAction)
}
