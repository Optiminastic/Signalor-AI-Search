import { z } from 'zod'

import { apiPost } from './client'

/** Shopping > Product pages > Google Shopping: each audited product's listing (DataForSEO Merchant). */

const sellerSchema = z.object({
  name: z.string(),
  domain: z.string().default(''),
  total_price: z.string().default(''),
  shipping: z.string().default(''),
  currency: z.string().default(''),
  availability: z.string().default(''),
})

const competitorSchema = z.object({
  title: z.string(),
  seller: z.string().default(''),
  domain: z.string().default(''),
  price: z.string().default(''),
  currency: z.string().default(''),
})

export const listingSchema = z.object({
  state: z.enum(['searching', 'submitting', 'sellers', 'done', 'failed', 'expired', 'skipped']),
  found: z.boolean().nullable(),
  rank: z.number().nullable(),
  price: z.string().default(''),
  currency: z.string().default(''),
  price_mismatch: z.boolean().default(false),
  rating: z.number().nullable(),
  reviews_count: z.number().nullable(),
  shopping_url: z.string().default(''),
  sellers: z.array(sellerSchema).default([]),
  cheapest_other: z.string().default(''),
  is_cheapest: z.boolean().nullable(),
  competitors: z.array(competitorSchema).default([]),
  error: z.string().default(''),
})

const checkSchema = z.object({
  status: z.enum(['running', 'done', 'failed']),
  market: z.string(),
  products_checked: z.number(),
  found_count: z.number(),
  undercut_count: z.number(),
  error: z.string().default(''),
  created_at: z.string(),
  finished_at: z.string().nullable(),
  listings: z.record(z.string(), listingSchema).default({}),
})

export const googleShoppingSchema = z.object({
  configured: z.boolean(),
  check: checkSchema.nullable(),
})

export type GoogleShopping = z.infer<typeof googleShoppingSchema>
export type ShoppingCheck = z.infer<typeof checkSchema>
export type ShoppingListing = z.infer<typeof listingSchema>
export type ShoppingSeller = z.infer<typeof sellerSchema>

/** POST runs/s/<slug>/products/google-shopping/ - once a day; throws ApiError with the reason otherwise. */
export async function startGoogleShopping(slug: string): Promise<void> {
  await apiPost<unknown>(`/api/signals/runs/s/${slug}/products/google-shopping/`, {})
}
