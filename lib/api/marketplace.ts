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
  /** Moz-style domain authority (DA), 0-100. */
  authority: z.number().nullable().default(null),
  /** Domain rating (DR), 0-100. */
  domain_rating: z.number().nullable().default(null),
  /** Percent; null when nobody has measured it. */
  spam_score: z.number().nullable().default(null),
  traffic: z.number().nullable().default(null),
  link_type: z.string(),
  link_type_label: z.string(),
  dofollow: z.boolean().default(true),
  /** The link's real tag: Follow, NoFollow, Sponsored or UGC. */
  link_rel_label: z.string().default(''),
  country: z.string().default(''),
  turnaround_days: z.number().default(7),
  credits: z.number(),
  ai_cited: z.boolean().default(false),
})
export type Listing = z.infer<typeof listingSchema>

const facetSchema = z.object({ value: z.string(), label: z.string(), count: z.number() })
/** One tick box in a filter group, with how many sites it would show. */
export type FacetOption = z.infer<typeof facetSchema>

const facetsSchema = z.object({
  niche: z.array(facetSchema).default([]),
  country: z.array(facetSchema).default([]),
  spam: z.array(facetSchema).default([]),
  link_type: z.array(facetSchema).default([]),
  cited: z.number().default(0),
})
export type MarketplaceFacets = z.infer<typeof facetsSchema>

const browseSchema = z.object({
  results: z.array(listingSchema).default([]),
  total: z.number().default(0),
  page: z.number().default(1),
  page_size: z.number().default(25),
  facets: facetsSchema.optional(),
  balance: z.number().default(0),
})
export type MarketplacePage = z.infer<typeof browseSchema>

export type MarketplaceSort = 'authority' | 'traffic' | 'price_low' | 'price_high' | 'domain'

/** Rows per page a customer can choose; the backend serves at most 50. */
export const PAGE_SIZES = [25, 50] as const
export type MarketplacePageSize = (typeof PAGE_SIZES)[number]

export interface MarketplaceQuery {
  q?: string
  /** Comma-separated; several values mean "any of these". */
  niche?: string
  country?: string
  spam?: string
  /** "1" = only sites AI cited for this brand's prompts. */
  cited?: string
  link_type?: string
  min_authority?: number
  sort?: MarketplaceSort
  page?: number
  page_size?: MarketplacePageSize
}

const siteSchema = z.object({
  site: listingSchema,
  evidence: z.object({
    answers: z.number(),
    prompts_total: z.number(),
    named_you: z.number(),
    prompts: z.array(
      z.object({
        id: z.number(),
        prompt: z.string(),
        answers: z.number(),
        named_you: z.number(),
        rivals: z.array(z.string()).default([]),
      }),
    ),
    pages: z.array(z.string()).default([]),
  }),
  similar: z.array(listingSchema).default([]),
  balance: z.number().default(0),
})
/** One site's page: its details, how AI used it for this brand, and similar sites. */
export type MarketplaceSite = z.infer<typeof siteSchema>
export type SiteEvidence = MarketplaceSite['evidence']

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

export async function getMarketplaceSite(slug: string, domain: string): Promise<MarketplaceSite> {
  const path = `${base(slug)}sites/${encodeURIComponent(domain)}/`
  return siteSchema.parse(await apiGet<unknown>(path))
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
