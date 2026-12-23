import { z } from 'zod'

/**
 * Dashboard cards: what the Agent read from a dashboard area, ready to show under
 * its reply. Built by be/apps/growth_agent/services/context/cards.py.
 */

const tileSchema = z.object({
  label: z.string(),
  value: z.number(),
  unit: z.string().catch(''),
  change: z.number().nullable().catch(null),
})

const rowSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  /** 0 to 100: shown as a tick meter. */
  pct: z.number().optional(),
  value: z.string().optional(),
  badge: z.string().optional(),
  /** A path under the brand's dashboard, e.g. `prompt-tracker?prompt=42`. */
  link: z.string().optional(),
  highlight: z.boolean().optional(),
})

const cardBase = { area: z.string(), title: z.string(), page: z.string().catch('') }

export const dashboardCardSchema = z.discriminatedUnion('kind', [
  z.object({ ...cardBase, kind: z.literal('metrics'), tiles: z.array(tileSchema).min(1) }),
  z.object({
    ...cardBase,
    kind: z.literal('list'),
    rows: z.array(rowSchema).min(1),
    more: z.number().catch(0),
  }),
])

export type DashboardCard = z.infer<typeof dashboardCardSchema>
export type DashboardTile = z.infer<typeof tileSchema>
export type DashboardRow = z.infer<typeof rowSchema>
export type MetricsCard = Extract<DashboardCard, { kind: 'metrics' }>
export type ListCard = Extract<DashboardCard, { kind: 'list' }>
