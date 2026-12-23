import { z } from 'zod'

import { apiGet } from './client'

const kpiSchema = z.object({
  value: z.number().nullable(),
  previous: z.number().nullable(),
  change: z.number().nullable(),
})

/** One brand on the visibility leaderboard: the brand itself or a tracked competitor. */
const leaderSchema = z.object({
  name: z.string(),
  url: z.string(),
  is_you: z.boolean(),
  visibility: z.number().nullable(),
  /** The counts behind `visibility` (older backends do not send them). */
  naming: z.number().optional(),
  answers: z.number().optional(),
})
export type VisibilityLeader = z.infer<typeof leaderSchema>

export const overviewKpisSchema = z.object({
  ai_visibility: kpiSchema,
  /** Answers in the period: all, those naming the brand, and those also citing its site. */
  answers: z
    .object({
      current: z.number(),
      naming: z.number().optional(),
      naming_cited: z.number().optional(),
    })
    .optional(),
  share_of_voice: kpiSchema,
  /** The brand's mentions / all brand mentions (it plus tracked competitors): the Leaderboard's SOV. */
  competitive_share_of_voice: kpiSchema.optional(),
  citation_share: kpiSchema,
  sentiment: kpiSchema,
  ai_traffic: z.object({
    state: z.enum(['connect', 'empty', 'ready']),
    value: z.number().nullable(),
  }),
  // The brand and each competitor by visibility over the same answers as the KPIs,
  // so the Overview leaderboard, Competitors and Trends all show one number.
  leaderboard: z.array(leaderSchema).default([]),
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
