import { z } from 'zod'

import { apiGet } from './client'

const kpiSchema = z.object({
  value: z.number().nullable(),
  previous: z.number().nullable(),
  change: z.number().nullable(),
})

export const overviewKpisSchema = z.object({
  ai_visibility: kpiSchema,
  share_of_voice: kpiSchema,
  citation_share: kpiSchema,
  sentiment: kpiSchema,
  ai_traffic: z.object({
    state: z.enum(['connect', 'empty', 'ready']),
    value: z.number().nullable(),
  }),
})
export type OverviewKpis = z.infer<typeof overviewKpisSchema>

/**
 * GET runs/s/<slug>/kpis/?days=&engines= - the Overview KPIs from the live
 * prompt-tracking data, each compared with the same prompts over the previous
 * period of equal length (signalor-be services/prompt_kpis.py).
 */
export async function getOverviewKpis(
  slug: string,
  days: number,
  engines?: string[],
): Promise<OverviewKpis> {
  const params = new URLSearchParams({ days: String(days) })
  if (engines?.length) params.set('engines', engines.join(','))
  return overviewKpisSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/kpis/?${params}`),
  )
}
