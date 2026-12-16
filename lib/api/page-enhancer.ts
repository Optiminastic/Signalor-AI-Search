import { z } from 'zod'

import { apiGet, apiPost } from './client'

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/`

const brandPageSchema = z.object({
  url: z.string(),
  path: z.string().default(''),
  title: z.string().default(''),
  score: z.number().nullable().default(null),
})
export type BrandPage = z.infer<typeof brandPageSchema>

export const EDIT_STATUSES = [
  'queued',
  'applying',
  'applied',
  'failed',
  'unknown',
  'undoing',
  'undone',
] as const
export type EditStatus = (typeof EDIT_STATUSES)[number]

export const pageEditSchema = z.object({
  id: z.number(),
  suggestion_id: z.number(),
  original_text: z.string(),
  new_text: z.string(),
  status: z.enum(EDIT_STATUSES),
  live_ok: z.boolean().nullable().default(null),
  error: z.string().default(''),
  applied_at: z.string().nullable().default(null),
  undone_at: z.string().nullable().default(null),
  created_at: z.string(),
})
export type PageEdit = z.infer<typeof pageEditSchema>

const suggestionSchema = z.object({
  id: z.number(),
  tag: z.string().default('p'),
  current: z.string(),
  proposed: z.string(),
  reason: z.string().default(''),
})
export type Suggestion = z.infer<typeof suggestionSchema>

const summarySchema = z.object({
  id: z.number(),
  url: z.string(),
  title: z.string().default(''),
  status: z.enum(['working', 'ready', 'failed']),
  error: z.string().default(''),
  suggestion_count: z.number().default(0),
  applied_count: z.number().default(0),
  created_at: z.string(),
})
export type EnhancementSummary = z.infer<typeof summarySchema>

const detailSchema = summarySchema.extend({
  suggestions: z.array(suggestionSchema).default([]),
  check_passed: z.boolean().nullable().default(null),
  check_issues: z.array(z.string()).default([]),
  edits: z.array(pageEditSchema).default([]),
})
export type Enhancement = z.infer<typeof detailSchema>

export async function getBrandPages(slug: string): Promise<BrandPage[]> {
  const data = z
    .object({ pages: z.array(brandPageSchema).default([]) })
    .parse(await apiGet<unknown>(`${base(slug)}sections/pages/`))
  return data.pages
}

export async function getEnhancements(slug: string): Promise<EnhancementSummary[]> {
  const data = z
    .object({ enhancements: z.array(summarySchema).default([]) })
    .parse(await apiGet<unknown>(`${base(slug)}enhancer/`))
  return data.enhancements
}

export async function getEnhancement(slug: string, id: number): Promise<Enhancement> {
  return detailSchema.parse(await apiGet<unknown>(`${base(slug)}enhancer/${id}/`))
}

export async function startEnhancement(slug: string, url: string): Promise<Enhancement> {
  return detailSchema.parse(await apiPost<unknown>(`${base(slug)}enhancer/`, { url }))
}

export interface ApplyRequest {
  suggestion_id: number
  text: string
}

export async function applySuggestion(
  slug: string,
  id: number,
  body: ApplyRequest,
): Promise<PageEdit> {
  return pageEditSchema.parse(await apiPost<unknown>(`${base(slug)}enhancer/${id}/edits/`, body))
}

export async function undoEdit(slug: string, editId: number): Promise<PageEdit> {
  return pageEditSchema.parse(await apiPost<unknown>(`${base(slug)}enhancer/edits/${editId}/undo/`))
}

export async function checkEdit(slug: string, editId: number): Promise<PageEdit> {
  return pageEditSchema.parse(
    await apiPost<unknown>(`${base(slug)}enhancer/edits/${editId}/check/`),
  )
}
