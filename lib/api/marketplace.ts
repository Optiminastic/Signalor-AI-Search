import { z } from 'zod'

import { apiGet, apiPost } from './client'

/**
 * Backlinks > Marketplace — sites we can place the brand on, priced in credits.
 * One row per domain (the cheapest listing); vendor names and costs never reach
 * the browser. Orders are paid from the brand owner's credit wallet.
 */

export const listingSchema = z.object({
  id: z.number(),
  domain: z.string(),
  niches: z.array(z.string()).default([]),
  authority: z.number().nullable().default(null),
  traffic: z.number().nullable().default(null),
  link_type: z.string(),
  link_type_label: z.string(),
  dofollow: z.boolean().default(true),
  country: z.string().default(''),
  turnaround_days: z.number().default(7),
  credits: z.number(),
  ai_cited: z.boolean().default(false),
})
export type Listing = z.infer<typeof listingSchema>

const browseSchema = z.object({
  results: z.array(listingSchema).default([]),
  total: z.number().default(0),
  page: z.number().default(1),
  page_size: z.number().default(25),
  niches: z.array(z.string()).default([]),
  balance: z.number().default(0),
})
export type MarketplacePage = z.infer<typeof browseSchema>

export type MarketplaceSort = 'authority' | 'traffic' | 'price_low' | 'price_high' | 'domain'

/** Rows per page a customer can choose; the backend serves at most 50. */
export const PAGE_SIZES = [25, 50] as const
export type MarketplacePageSize = (typeof PAGE_SIZES)[number]

export interface MarketplaceQuery {
  q?: string
  niche?: string
  link_type?: string
  min_authority?: number
  max_credits?: number
  dofollow?: boolean
  sort?: MarketplaceSort
  page?: number
  page_size?: MarketplacePageSize
}

const orderSchema = z.object({
  id: z.number(),
  domain: z.string(),
  link_type_label: z.string(),
  target_url: z.string(),
  anchor_text: z.string(),
  status: z.string(),
  status_label: z.string(),
  credits: z.number(),
  proof_url: z.string().default(''),
  problem: z.string().default(''),
  credits_returned: z.boolean().default(false),
  can_cancel: z.boolean().default(false),
  created_at: z.string().nullable().default(null),
  delivered_at: z.string().nullable().default(null),
})
export type MarketplaceOrder = z.infer<typeof orderSchema>

const ordersSchema = z.object({
  orders: z.array(orderSchema).default([]),
  balance: z.number().default(0),
})
export type MarketplaceOrders = z.infer<typeof ordersSchema>

export interface NewOrder {
  product_id: number
  target_url: string
  anchor_text: string
  notes?: string
}

const base = (slug: string): string => `/api/analyzer/runs/s/${slug}/backlinks/marketplace/`

function toParams(query: MarketplaceQuery): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '' && value !== null) params.set(key, String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

export async function getMarketplace(
  slug: string,
  query: MarketplaceQuery,
): Promise<MarketplacePage> {
  return browseSchema.parse(await apiGet<unknown>(`${base(slug)}${toParams(query)}`))
}

export async function getMarketplaceOrders(slug: string): Promise<MarketplaceOrders> {
  return ordersSchema.parse(await apiGet<unknown>(`${base(slug)}orders/`))
}

export async function placeMarketplaceOrder(
  slug: string,
  body: NewOrder,
): Promise<MarketplaceOrder> {
  return orderSchema.parse(await apiPost<unknown>(`${base(slug)}orders/`, body))
}

export async function cancelMarketplaceOrder(
  slug: string,
  orderId: number,
): Promise<MarketplaceOrder> {
  return orderSchema.parse(await apiPost<unknown>(`${base(slug)}orders/${orderId}/cancel/`))
}
