import { z } from 'zod'

import type { KeywordRow } from '@/features/catalyst/signals/keyword-view-model'

import { apiDelete, apiGet, apiPost } from './client'

/** Signals > Keywords: where the brand ranks on Google for each keyword it tracks. */

const rowSchema = z.object({
  keyword: z.string(),
  position: z.number().nullable(),
  previous_position: z.number().nullable(),
  change: z.number().nullable(),
  url: z.string().default(''),
  title: z.string().default(''),
  checked_at: z.string().nullable(),
  // The server sets it on rows it masked for an unpaid account.
  locked: z.boolean().default(false),
})

const summarySchema = z.object({
  tracked: z.number(),
  top10: z.number(),
  improved: z.number(),
  declined: z.number(),
})

const payloadSchema = z.object({ keywords: z.array(rowSchema), summary: summarySchema })

export type KeywordSummary = z.infer<typeof summarySchema>

export interface Keywords {
  keywords: KeywordRow[]
  summary: KeywordSummary
}

function toKeywords(raw: unknown): Keywords {
  const data = payloadSchema.parse(raw)
  return {
    summary: data.summary,
    keywords: data.keywords.map(row => ({
      keyword: row.keyword,
      position: row.position,
      previousPosition: row.previous_position,
      change: row.change,
      url: row.url,
      title: row.title,
      checkedAt: row.locked ? null : row.checked_at,
      locked: row.locked,
    })),
  }
}

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/keywords/`

/** GET runs/s/<slug>/keywords/ - every tracked keyword with its position and change. */
export async function getKeywords(slug: string): Promise<Keywords> {
  return toKeywords(await apiGet<unknown>(base(slug)))
}

/** POST - start tracking a keyword; throws ApiError when blank or at the limit. */
export async function addKeyword(slug: string, keyword: string): Promise<Keywords> {
  return toKeywords(await apiPost<unknown>(base(slug), { keyword }))
}

/** DELETE - stop tracking a keyword and drop its history. */
export async function removeKeyword(slug: string, keyword: string): Promise<Keywords> {
  return toKeywords(await apiDelete<unknown>(base(slug), { keyword }))
}

/** POST .../refresh/ - check Google now (the server skips it within an hour of the last check). */
export async function refreshKeywords(slug: string): Promise<Keywords> {
  return toKeywords(await apiPost<unknown>(`${base(slug)}refresh/`, {}))
}
