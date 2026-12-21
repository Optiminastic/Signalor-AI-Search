import { z } from 'zod'

import { apiGet } from './client'

/**
 * GEO Optimizer's AI readiness from a Site Audit analysis, for Website > Crawlers
 * (ranking-be `GET /api/analyzer/runs/s/<slug>/site-audit/geo/`). `geo` is null when the
 * run did not use the Site Audit, or GEO Optimizer did not finish.
 */

const partSchema = z.object({
  key: z.string(),
  points: z.number(),
  max: z.number(),
})

const botSchema = z.object({
  bot: z.string(),
  status: z.number().nullable().optional().default(null),
  blocked: z.boolean(),
  challenge: z.boolean(),
})
export type AiBot = z.infer<typeof botSchema>

/** Points taken off for negative signals (0 or less), so the parts add up to the score. */
const penaltySchema = z.object({
  points: z.number(),
  reasons: z.array(z.string()),
})

const botList = z.array(z.string()).optional().default([])

export const aiReadinessSchema = z.object({
  score: z.number().nullable().optional().default(null),
  band: z.string().nullable().optional().default(null),
  url: z.string().nullable().optional().default(null),
  parts: z.array(partSchema),
  penalty: penaltySchema.optional().default({ points: 0, reasons: [] }),
  bots: z.array(botSchema),
  robots: z.object({
    found: z.boolean(),
    bots_allowed: botList,
    bots_blocked: botList,
    bots_partial: botList,
    bots_missing: botList,
  }),
  llms_txt: z.object({
    found: z.boolean().nullable().optional().default(null),
    sections_count: z.number().nullable().optional().default(null),
    links_count: z.number().nullable().optional().default(null),
    word_count: z.number().nullable().optional().default(null),
    validation_warnings: z.array(z.string()).nullable().optional().default([]),
  }),
  recommendations: z.array(z.string()),
})
export type AiReadiness = z.infer<typeof aiReadinessSchema>

const responseSchema = z.object({ geo: aiReadinessSchema.nullable() })

/** The run's AI readiness, or null when there is none. */
export async function getSiteAuditGeo(slug: string): Promise<AiReadiness | null> {
  const data = responseSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/site-audit/geo/`),
  )
  return data.geo
}
