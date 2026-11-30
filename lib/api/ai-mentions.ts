import { z } from 'zod'

import { apiGet, apiPatch, apiPost } from './client'

/** Signals > AI mentions: real questions asked of ChatGPT and Google AI Overviews (DataForSEO). */

const metricSchema = z.object({
  mentions: z.number().default(0),
  ai_search_volume: z.number().default(0),
})

const playerSchema = z.object({
  domain: z.string(),
  is_brand: z.boolean(),
  mentions: z.number(),
  ai_search_volume: z.number(),
  share: z.number().nullable(),
  platforms: z.record(z.string(), metricSchema).default({}),
})

const sourceSchema = z.object({
  domain: z.string(),
  url: z.string(),
  title: z.string().default(''),
})

const questionSchema = z.object({
  platform: z.string(),
  question: z.string(),
  ai_search_volume: z.number(),
  answer_excerpt: z.string().default(''),
  sources: z.array(sourceSchema).default([]),
  brand_cited: z.boolean().default(false),
  competitors_named: z.array(z.string()).default([]),
})

const pointSchema = z.object({
  date: z.string().nullable(),
  mentions: z.number(),
  ai_search_volume: z.number(),
  share: z.number().nullable(),
})

const latestSchema = pointSchema.extend({
  previous: pointSchema.nullable(),
  market: z.string(),
  brand_domain: z.string(),
  error: z.string().default(''),
  players: z.array(playerSchema).default([]),
  brand_questions: z.array(questionSchema).default([]),
  gap_questions: z.array(questionSchema).default([]),
})

const marketSchema = z.object({ code: z.string(), name: z.string() })

export const aiMentionsSchema = z.object({
  configured: z.boolean(),
  market: marketSchema,
  markets: z.array(marketSchema).default([]),
  chatgpt_market: z.string().default('United States'),
  last_attempt: z
    .object({ status: z.string(), error: z.string().default(''), created_at: z.string() })
    .nullable(),
  latest: latestSchema.nullable(),
  trend: z.array(pointSchema).default([]),
})

export type AiMentions = z.infer<typeof aiMentionsSchema>
export type AiMentionsLatest = z.infer<typeof latestSchema>
export type AiMentionPlayer = z.infer<typeof playerSchema>
export type AiMentionQuestion = z.infer<typeof questionSchema>

const base = (slug: string): string => `/api/signals/runs/s/${slug}/ai-mentions/`

/** GET runs/s/<slug>/ai-mentions/ - the latest snapshot, weekly trend and market. */
export async function getAiMentions(slug: string): Promise<AiMentions> {
  return aiMentionsSchema.parse(await apiGet<unknown>(base(slug)))
}

/** POST .../refresh/ - at most once a day per brand; throws ApiError with the reason otherwise. */
export async function refreshAiMentions(slug: string): Promise<void> {
  await apiPost<unknown>(`${base(slug)}refresh/`, {})
}

/** PATCH .../market/ - '' resets to the site's own country. */
export async function setAiMentionsMarket(slug: string, market: string): Promise<void> {
  await apiPatch<unknown>(`${base(slug)}market/`, { market })
}
