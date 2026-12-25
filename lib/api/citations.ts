import { z } from 'zod'

import { apiGet } from './client'

export const citationsSchema = z.object({
  total_citations: z.number(),
  brand_citations: z.number(),
  competitor_citations: z.number(),
  total_domains: z.number().optional(), // every cited site; `domains` is only the top 40
  domains: z
    .array(
      z.object({
        domain: z.string(),
        total: z.number(),
        coverage: z.number().optional(), // % of the run's AI answers citing the site
        is_brand: z.boolean().optional().default(false),
        is_competitor: z.boolean().optional().default(false),
        sample_url: z.string().optional().default(''),
      }),
    )
    .optional()
    .default([]),
  /** Every site cited in the analysis before this one; null when there is none. */
  previous: z
    .object({
      total_citations: z.number(),
      domains: z.array(z.object({ domain: z.string(), total: z.number() })),
    })
    .nullish(),
})
export type Citations = z.infer<typeof citationsSchema>

/** GET runs/s/<slug>/citations/ → citation totals (brand vs competitor) + top domains. */
export async function getCitations(slug: string): Promise<Citations> {
  return citationsSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/citations/`))
}
