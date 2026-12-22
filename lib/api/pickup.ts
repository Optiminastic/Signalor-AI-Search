import { z } from 'zod'

import { apiGet } from './client'

/** Plan > AI pickup forecast: measured from the brand's AI crawler hits and citations. */

const partSchema = z.object({
  median: z.number().nullable(),
  p75: z.number().nullable(),
  samples: z.number(),
  source: z.string(),
})

const groupSchema = z.object({
  recrawl_days: z.number().nullable(),
  last_hit: z.string().nullable(),
  hits_30d: z.number(),
  bots: z.array(z.string()).default([]),
})

export const pickupSchema = z.object({
  telemetry: z.boolean(),
  window_days: z.number(),
  forecast: z.object({
    min_days: z.number(),
    max_days: z.number(),
    confidence: z.enum(['measured', 'partial', 'estimate']),
  }),
  parts: z.object({ crawl_wait: partSchema, citation_lag: partSchema }),
  citations_without_crawl: z.number().default(0),
  bots: z.object({ answer: groupSchema, training: groupSchema }),
  paths: z
    .array(
      z.object({
        path: z.string(),
        last_answer_crawl: z.string().nullable(),
        last_training_crawl: z.string().nullable(),
      }),
    )
    .default([]),
})

export type Pickup = z.infer<typeof pickupSchema>
export type PickupPart = z.infer<typeof partSchema>
export type PickupBotGroup = z.infer<typeof groupSchema>

/** GET runs/s/<slug>/pickup/ - the measured pickup window (an estimate until there's data). */
export async function getPickup(slug: string): Promise<Pickup> {
  return pickupSchema.parse(await apiGet<unknown>(`/api/signals/runs/s/${slug}/pickup/`))
}
