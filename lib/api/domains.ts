import { z } from 'zod'

import { apiGet } from './client'

/* ───────────────────────────────────────────────────────────── domain analysis */

export const domainAnalysisSchema = z.object({
  domains: z.array(
    z.object({
      domain: z.string(),
      citations: z.number(),
      /** null while the backend is still classifying the domain. */
      category: z.string().nullable(),
    }),
  ),
  /** Domains still being classified in the background. */
  pending: z.number(),
})
export type DomainAnalysisResponse = z.infer<typeof domainAnalysisSchema>

/** GET runs/s/<slug>/domains/ → domains cited in answers that name the brand, with categories. */
export async function getDomainAnalysis(slug: string): Promise<DomainAnalysisResponse> {
  return domainAnalysisSchema.parse(await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/domains/`))
}
