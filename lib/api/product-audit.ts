import { z } from 'zod'

import { apiGet, apiPost } from './client'
import { googleShoppingSchema } from './google-shopping'

/** Shopping > Product pages: the latest audit of a store's product pages (any site). */

const issueSchema = z.object({
  code: z.string(),
  label: z.string(),
  fix: z.string(),
  deduction: z.number(),
})

const productPageSchema = z.object({
  url: z.string(),
  name: z.string(),
  score: z.number(),
  ready: z.boolean(),
  price: z.string().default(''),
  currency: z.string().default(''),
  availability: z.string().default(''),
  issues: z.array(issueSchema).default([]),
})

export const productAuditSchema = z.object({
  id: z.number(),
  status: z.enum(['queued', 'running', 'done', 'failed']),
  note: z.string().default(''),
  error: z.string().default(''),
  started_at: z.string().nullable().default(null),
  finished_at: z.string().nullable().default(null),
  product_count: z.number(),
  ready_count: z.number(),
  avg_score: z.number().nullable(),
  pages_failed: z.number().default(0),
  missing_schema: z.number().default(0),
  top_issues: z.array(issueSchema.extend({ count: z.number() })).default([]),
  duplicates: z.array(z.array(z.string())).default([]),
  pages: z.array(productPageSchema).default([]),
})
export type ProductAudit = z.infer<typeof productAuditSchema>
export type ProductPage = z.infer<typeof productPageSchema>
export type ProductIssue = z.infer<typeof issueSchema>

const productsResponseSchema = z.object({
  audit: productAuditSchema.nullable(),
  google_shopping: googleShoppingSchema.default({ configured: false, check: null }),
})
export type ProductsResponse = z.infer<typeof productsResponseSchema>

/** GET runs/s/<slug>/products/ - the latest audit (null before the first) and its Google Shopping check. */
export async function getProductAudit(slug: string): Promise<ProductsResponse> {
  return productsResponseSchema.parse(
    await apiGet<unknown>(`/api/signals/runs/s/${slug}/products/`),
  )
}

/** POST runs/s/<slug>/products/audit/ - start an audit in the background. */
export async function startProductAudit(slug: string): Promise<void> {
  await apiPost<unknown>(`/api/signals/runs/s/${slug}/products/audit/`, {})
}
