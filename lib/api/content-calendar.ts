import { z } from 'zod'

import { apiGet, apiPost } from './client'
import { PLATFORMS, type Platform } from './content-studio'

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/content/calendar/`

export const calendarItemSchema = z.object({
  key: z.string(),
  kind: z.enum(['planned', 'scheduled', 'published']),
  /** ISO time of a send; null for a planned day. */
  at: z.string().nullable().default(null),
  /** YYYY-MM-DD. */
  day: z.string(),
  draft_id: z.number(),
  publication_id: z.number().nullable().default(null),
  title: z.string().default(''),
  status: z.string().default(''),
  platform: z.union([z.enum(PLATFORMS), z.literal('')]).default(''),
  url: z.string().default(''),
  edit_url: z.string().default(''),
})
export type ArticleCalendarItem = z.infer<typeof calendarItemSchema>

export async function getArticleCalendar(
  slug: string,
  range: { start: string; days: number },
): Promise<ArticleCalendarItem[]> {
  const query = new URLSearchParams({ start: range.start, days: String(range.days) })
  const data = z
    .object({ items: z.array(calendarItemSchema).default([]) })
    .parse(await apiGet<unknown>(`${base(slug)}articles/?${query.toString()}`))
  return data.items
}

export interface ScheduleItem {
  article_id: number
  publish_at: string
}

const resultSchema = z.object({
  article_id: z.number(),
  ok: z.boolean(),
  detail: z.string().default(''),
})
export type ScheduleResult = z.infer<typeof resultSchema>

export async function scheduleArticles(
  slug: string,
  body: { platform: Platform; items: ScheduleItem[] },
): Promise<ScheduleResult[]> {
  const data = z
    .object({ results: z.array(resultSchema) })
    .parse(await apiPost<unknown>(`${base(slug)}schedule/`, body))
  return data.results
}
