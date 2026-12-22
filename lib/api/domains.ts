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

/* ──────────────────────────────────────────────────────────── market citations */

export const marketCitationsSchema = z.object({
  domains: z.array(
    z.object({
      domain: z.string(),
      /** Citations of this domain in every AI answer to the brand's tracked prompts. */
      citations: z.number(),
      /** Of those, citations in answers that name the brand. */
      naming: z.number(),
      /** null while the backend is still classifying the domain. */
      category: z.string().nullable(),
    }),
  ),
  /** Every citation counted, across all domains. */
  total: z.number(),
  /** Domains still being classified in the background. */
  pending: z.number(),
})
export type MarketCitationsResponse = z.infer<typeof marketCitationsSchema>

/** GET runs/s/<slug>/cited-domains/ → every domain cited in the brand's AI answers. */
export async function getMarketCitations(slug: string): Promise<MarketCitationsResponse> {
  return marketCitationsSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/cited-domains/`),
  )
}
