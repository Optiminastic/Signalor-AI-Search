import { z } from 'zod'

import { apiGet } from './client'

/**
 * CodoSEO's crawl from a Site Audit analysis, for Website > Site audit (ranking-be
 * `GET /api/analyzer/runs/s/<slug>/site-audit/codoseo/`). `codoseo` is null when the run
 * did not use the Site Audit, or CodoSEO did not finish.
 */

const severitySchema = z.enum(['critical', 'warning', 'notice'])
export type CodoseoSeverity = z.infer<typeof severitySchema>

const checkSchema = z.object({
  title: z.string().nullable().optional().default(null),
  severity: severitySchema.catch('notice'),
  category: z.string().nullable().optional().default(null),
  /** Readable name of the check (ranking-be adds it; never the raw id). */
  label: z.string().optional().default(''),
  /** The finding code of the action raised for this check; null when it is not one. */
  finding_code: z.string().nullable().optional().default(null),
  /** The brand's action for this check, to open it from the Website tab. */
  action_id: z.number().nullable().optional().default(null),
})
export type CodoseoCheck = z.infer<typeof checkSchema>

const pageSchema = z.object({
  url: z.string(),
  status: z.number().nullable().optional().default(null),
  error: z.string().nullable().optional().default(null),
  indexability: z.string().nullable().optional().default(null),
  content_type: z.string().nullable().optional().default(null),
  depth: z.number().nullable().optional().default(null),
  in_sitemap: z.boolean().nullable().optional().default(null),
  response_ms: z.number().nullable().optional().default(null),
  size_bytes: z.number().nullable().optional().default(null),
  inlinks: z.number().nullable().optional().default(null),
  redirect_target: z.string().nullable().optional().default(null),
  title: z.string().nullable().optional().default(null),
  meta_description: z.string().nullable().optional().default(null),
  h1: z.array(z.string()).nullable().optional().default([]),
  canonical: z.string().nullable().optional().default(null),
  word_count: z.number().nullable().optional().default(null),
  issues: z.array(z.string()).optional().default([]),
})
export type CodoseoPage = z.infer<typeof pageSchema>

export const codoseoCrawlSchema = z.object({
  report: z.object({
    health_score: z.number().nullable().optional().default(null),
    checks_passed: z.number().nullable().optional().default(null),
    checks_total: z.number().nullable().optional().default(null),
  }),
  checks: z.record(z.string(), checkSchema),
  pages: z.array(pageSchema),
})
export type CodoseoCrawl = z.infer<typeof codoseoCrawlSchema>

const responseSchema = z.object({ codoseo: codoseoCrawlSchema.nullable() })

/** The run's CodoSEO crawl, or null when there is none. */
export async function getSiteAuditCodoseo(slug: string): Promise<CodoseoCrawl | null> {
  const data = responseSchema.parse(
    await apiGet<unknown>(`/api/analyzer/runs/s/${slug}/site-audit/codoseo/`),
  )
  return data.codoseo
}
