import { z } from 'zod'

import {
  type AiVisits,
  KIND_LABEL,
  RESULT_LABEL,
  type ActionKind,
  type ResultLabel,
  type SignalAction,
  type StageKey,
  type WindowRow,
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

const aiVisitsSchema = z.object({
  total: z.number(),
  by_engine: z.array(z.object({ engine: z.string(), visits: z.number() })).default([]),
})

export const actionLedgerSchema = z.object({
  actions: z.array(ledgerActionSchema).default([]),
  sources: z.record(z.string(), z.boolean()).default({}),
  summary: z
    .object({ ai_visits: aiVisitsSchema.nullable().default(null) })
    .default({ ai_visits: null }),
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

export interface SignalLedger {
  actions: SignalAction[]
  /** Null when the brand has no tracker sending visits. */
  aiVisits: AiVisits | null
}

/** GET /api/signals/runs/s/<slug>/actions/ → the brand's actions, newest first, and AI visits. */
export async function getSignalActions(slug: string, days = 90): Promise<SignalLedger> {
  const ledger = actionLedgerSchema.parse(
    await apiGet<unknown>(`/api/signals/runs/s/${slug}/actions/?days=${days}`),
  )
  const ai = ledger.summary.ai_visits
  return {
    actions: ledger.actions.map(toSignalAction),
    aiVisits: ai ? { total: ai.total, byEngine: ai.by_engine } : null,
  }
}

/** The brand's tracker: its public site key, install snippet, and whether visits arrive. */
export const trackerSettingsSchema = z.object({
  site_key: z.string(),
  script_tag: z.string(),
  domains: z.array(z.string()).default([]),
  active: z.boolean().default(true),
  receiving: z.boolean().default(false),
  first_event_at: z.string().nullable().default(null),
  last_event_at: z.string().nullable().default(null),
  /** Secret, for the site's server only (SIGNALOR_SERVER_TOKEN). */
  server_token: z.string().default(''),
  server_collect_url: z.string().default(''),
  server_pageviews: z.boolean().default(false),
})
export type TrackerSettings = z.infer<typeof trackerSettingsSchema>

/** GET /api/signals/runs/s/<slug>/tracker/ (creates the tracker on first use). */
export async function getTrackerSettings(slug: string): Promise<TrackerSettings> {
  return trackerSettingsSchema.parse(await apiGet<unknown>(`/api/signals/runs/s/${slug}/tracker/`))
}

/** The GitHub Agent fix that installs the tracker and the AI-crawler middleware. */
export const TRACKING_FIX_CODE = 'signals_tracking_missing'

const salesSchema = z.object({
  currency: z.string(),
  days: z.number(),
  totals: z.object({
    visits: z.number(),
    carts: z.number(),
    checkouts: z.number(),
    orders: z.number(),
    revenue: z.number(),
    conversion_rate: z.number().nullable(),
    verified_orders: z.number().default(0),
    verified_revenue: z.number().default(0),
  }),
  funnel: z.array(
    z.object({ step: z.string(), visits: z.number(), rate: z.number().nullable().optional() }),
  ),
  by_source: z.array(
    z.object({
      source: z.string(),
      detail: z.string(),
      visits: z.number(),
      orders: z.number(),
      revenue: z.number(),
    }),
  ),
  top_actions: z.array(
    z.object({ action_id: z.string(), title: z.string(), orders: z.number(), revenue: z.number() }),
  ),
  other_currency_orders: z.number().default(0),
})
export type Sales = z.infer<typeof salesSchema>

/** GET /api/signals/runs/s/<slug>/sales/ - Shopping > Insights; null without a tracker. */
export async function getSales(slug: string, days = 30): Promise<Sales | null> {
  const data = await apiGet<unknown>(`/api/signals/runs/s/${slug}/sales/?days=${days}`)
  return z.object({ sales: salesSchema.nullable() }).parse(data).sales
}

const windowRowSchema = z.object({
  signal: z.string(),
  baseline: z.number().nullable(),
  after: z.record(z.string(), z.number().nullable()),
})

/** GET .../actions/<id>/windows/ - one action's before vs after, as daily averages. */
export async function getActionWindows(slug: string, actionId: string): Promise<WindowRow[]> {
  const data = await apiGet<unknown>(
    `/api/signals/runs/s/${slug}/actions/${encodeURIComponent(actionId)}/windows/`,
  )
  const rows = z.object({ windows: z.array(windowRowSchema) }).parse(data).windows
  return rows.map(r => ({
    signal: r.signal,
    baseline: r.baseline,
    after: {
      7: r.after['7'] ?? null,
      14: r.after['14'] ?? null,
      30: r.after['30'] ?? null,
      90: r.after['90'] ?? null,
    },
  }))
}
