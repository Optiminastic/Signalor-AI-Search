import { z } from 'zod'

import { apiGet, apiPost } from './client'

/** Shopping > Reviews: Google and Trustpilot ratings and reviews (DataForSEO Business Data). */

const reviewSchema = z.object({
  source: z.enum(['google', 'trustpilot']),
  rating: z.number().nullable(),
  title: z.string().default(''),
  text: z.string().default(''),
  author: z.string().default(''),
  posted_at: z.string().nullable(),
  replied: z.boolean(),
  reply_excerpt: z.string().default(''),
  url: z.string().default(''),
  verified: z.boolean().nullable().default(null),
  needs_reply: z.boolean(),
})

const snapshotSchema = z.object({
  status: z.string(),
  rating: z.number().nullable(),
  rating_change: z.number().nullable(),
  total_reviews: z.number().nullable(),
  fetched: z.number(),
  breakdown: z.record(z.string(), z.number()).default({}),
  reply_rate: z.number().nullable(),
  recent_avg: z.number().nullable(),
  highlights: z
    .array(z.object({ feature: z.string(), assessment: z.string(), count: z.number() }))
    .default([]),
  error: z.string().default(''),
  finished_at: z.string().nullable(),
})

const sourceSchema = z.object({
  kind: z.enum(['google', 'trustpilot']),
  name: z.string().default(''),
  url: z.string().default(''),
  latest: snapshotSchema.nullable(),
  last_attempt: z.object({ status: z.string(), error: z.string().default('') }).nullable(),
  trend: z
    .array(
      z.object({
        date: z.string().nullable(),
        rating: z.number().nullable(),
        total_reviews: z.number().nullable(),
      }),
    )
    .default([]),
})

const productRatingSchema = z.object({
  url: z.string(),
  name: z.string().default(''),
  rating: z.number().nullable(),
  reviews_count: z.number().nullable(),
})

export const reviewsSchema = z.object({
  configured: z.boolean(),
  last_refresh: z
    .object({ status: z.string(), notes: z.array(z.string()).default([]), created_at: z.string() })
    .nullable(),
  sources: z.array(sourceSchema).default([]),
  needs_reply: z.array(reviewSchema).default([]),
  recent: z.array(reviewSchema).default([]),
  product_ratings: z.array(productRatingSchema).default([]),
})

export type Reviews = z.infer<typeof reviewsSchema>
export type ReviewItem = z.infer<typeof reviewSchema>
export type ReviewSourceData = z.infer<typeof sourceSchema>
export type ReviewSnapshotData = z.infer<typeof snapshotSchema>
export type ProductRating = z.infer<typeof productRatingSchema>
export type ReviewSourceKind = ReviewSourceData['kind']

const base = (slug: string): string => `/api/signals/runs/s/${slug}/reviews/`

/** GET runs/s/<slug>/reviews/ - ratings per source, reviews needing a reply, recent reviews, product ratings. */
export async function getReviews(slug: string): Promise<Reviews> {
  return reviewsSchema.parse(await apiGet<unknown>(base(slug)))
}

/** POST .../refresh/ - once a day per brand; throws ApiError with the reason otherwise. */
export async function refreshReviews(slug: string): Promise<void> {
  await apiPost<unknown>(`${base(slug)}refresh/`, {})
}
