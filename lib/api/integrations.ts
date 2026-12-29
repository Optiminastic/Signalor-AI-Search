import { z } from 'zod'

import { ApiError, apiDelete, apiGet, apiPost } from './client'

/**
 * Integrations API — GA4 / Shopify / GSC connections live in the backend's
 * `apps.integrations`. The dashboard only needs to know which providers are
 * connected (to flip catalog cards and gate the Analytics tab).
 */

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim()
}

export const integrationStatusSchema = z.object({
  provider: z.string(),
  provider_display: z.string().optional().default(''),
  is_active: z.boolean().optional().default(false),
  /** Provider-specific detail — Slack keeps its channel here. */
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
})
export type IntegrationStatus = z.infer<typeof integrationStatusSchema>

/** GET /api/integrations/status/?email=&org_id= → the org's connected integrations. */
export async function getIntegrationStatus(
  email: string,
  orgId?: number,
): Promise<IntegrationStatus[]> {
  const data = await apiGet<unknown>('/api/integrations/status/', {
    params: { email: normalizeEmail(email), org_id: orgId ? String(orgId) : undefined },
  })
  return z.array(integrationStatusSchema).parse(data)
}

/* ─────────────────────────────────────────────────────── WordPress and WooCommerce */

/** What a brand types to connect a store or site by its own keys. */
export interface SiteCredentials {
  email: string
  /** The brand the site is for; without it the account's first brand is used. */
  orgId?: number
  siteUrl: string
  /** WordPress username, or the WooCommerce consumer key. */
  keyId: string
  /** WordPress application password, or the WooCommerce consumer secret. */
  secret: string
}

/**
 * POST /api/integrations/wordpress/connect/ → connect a self-hosted site with a
 * WordPress application password. The server checks it against the site first.
 */
export async function connectWordPress(input: SiteCredentials): Promise<void> {
  await apiPost<unknown>('/api/integrations/wordpress/connect/', {
    email: normalizeEmail(input.email),
    site_url: input.siteUrl.trim(),
    username: input.keyId.trim(),
    api_key: input.secret.trim(),
    ...(input.orgId ? { org_id: input.orgId } : {}),
  })
}

/** DELETE /api/integrations/wordpress/disconnect/?email=&org_id= */
export async function disconnectWordPress(email: string, orgId?: number): Promise<void> {
  await apiDelete<unknown>(`/api/integrations/wordpress/disconnect/${orgQuery(email, orgId)}`)
}

/**
 * POST /api/integrations/woocommerce/connect/ → connect a store with a read-only
 * REST API key. The server checks it against the store first.
 */
export async function connectWooCommerce(input: SiteCredentials): Promise<void> {
  await apiPost<unknown>('/api/integrations/woocommerce/connect/', {
    email: normalizeEmail(input.email),
    site_url: input.siteUrl.trim(),
    consumer_key: input.keyId.trim(),
    consumer_secret: input.secret.trim(),
    ...(input.orgId ? { org_id: input.orgId } : {}),
  })
}

/** DELETE /api/integrations/woocommerce/disconnect/?email=&org_id= */
export async function disconnectWooCommerce(email: string, orgId?: number): Promise<void> {
  await apiDelete<unknown>(`/api/integrations/woocommerce/disconnect/${orgQuery(email, orgId)}`)
}

/* ─────────────────────────────────────────────────────── Google Analytics (GA4) */

/** Query suffix scoping a disconnect to one brand. */
function orgQuery(email: string, orgId?: number): string {
  const base = `?email=${encodeURIComponent(normalizeEmail(email))}`
  return orgId ? `${base}&org_id=${orgId}` : base
}

/** GET /api/integrations/google-analytics/auth-url/?email=&org_id= → the Google
 *  OAuth URL. `org_id` decides which brand the resulting tokens are stored on. */
export async function getGAAuthUrl(email: string, orgId?: number): Promise<string> {
  const data = await apiGet<unknown>('/api/integrations/google-analytics/auth-url/', {
    params: { email: normalizeEmail(email), org_id: orgId ? String(orgId) : undefined },
  })
  return z.object({ auth_url: z.string() }).parse(data).auth_url
}

/* ──────────────────────────────────────────────── Google Search Console (GSC) */

/**
 * GET /api/integrations/google-search-console/auth-url/ → the Google OAuth URL.
 *
 * Unlike GA4, GSC's callback is server-side: Google redirects to the backend,
 * which exchanges the code and then sends the browser back to
 * `{frontend_base}{return_to}?gsc=connected|error`. Both are passed here so the
 * user lands back on the page they started from.
 */
export async function getGscAuthUrl(
  email: string,
  returnTo: string,
  orgId?: number,
): Promise<string> {
  const data = await apiGet<unknown>('/api/integrations/google-search-console/auth-url/', {
    params: {
      email: normalizeEmail(email),
      return_to: returnTo,
      frontend_base: typeof window === 'undefined' ? '' : window.location.origin,
      org_id: orgId ? String(orgId) : undefined,
    },
  })
  return z.object({ auth_url: z.string() }).parse(data).auth_url
}

/** DELETE /api/integrations/google-search-console/disconnect/?email=&org_id= */
export async function disconnectGsc(email: string, orgId?: number): Promise<void> {
  await apiDelete<unknown>(
    `/api/integrations/google-search-console/disconnect/${orgQuery(email, orgId)}`,
  )
}

interface ShopifyInstall {
  email: string
  shop: string
  /** The brand the store is for; without it the account's first brand is used. */
  orgId?: number
}

/** GET /api/integrations/shopify/auth-url/?email=&shop=&org_id= → the app install URL. */
export async function getShopifyAuthUrl({ email, shop, orgId }: ShopifyInstall): Promise<string> {
  const data = await apiGet<unknown>('/api/integrations/shopify/auth-url/', {
    params: {
      email: normalizeEmail(email),
      shop: shop.trim(),
      org_id: orgId ? String(orgId) : undefined,
    },
  })
  return z.object({ auth_url: z.string() }).parse(data).auth_url
}

/** DELETE /api/integrations/shopify/disconnect/?email= → unlink the store. */
export async function disconnectShopify(email: string, orgId?: number): Promise<void> {
  await apiDelete<unknown>(`/api/integrations/shopify/disconnect/${orgQuery(email, orgId)}`)
}

interface ShopifyCustomAppInput {
  email: string
  shopDomain: string
  accessToken: string
  /** The brand the store is for; without it the account's first brand is used. */
  orgId?: number
}

/** Bare *.myshopify.com domain from whatever the user pasted. */
export function normalizeShopDomain(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .toLowerCase()
}

/**
 * POST /api/integrations/shopify/connect/ → connect a store with a custom-app
 * Admin API access token. Validated against Shopify server-side; no OAuth app
 * registration needed, which is the practical path for local/self-hosted use.
 */
export async function connectShopifyCustomApp(input: ShopifyCustomAppInput): Promise<void> {
  await apiPost<unknown>('/api/integrations/shopify/connect/', {
    email: normalizeEmail(input.email),
    shop_domain: normalizeShopDomain(input.shopDomain),
    access_token: input.accessToken.trim(),
    ...(input.orgId ? { org_id: input.orgId } : {}),
  })
}

/**
 * POST /api/integrations/google-analytics/callback/ → exchange the OAuth code.
 *
 * The backend needs the signed `state` Google echoes back (it carries the org id
 * and is HMAC-verified), NOT the caller's email — it identifies the org from the
 * state, not the session. Passing email instead of state is a guaranteed 400.
 */
export async function sendGACallback(code: string, state: string): Promise<void> {
  await apiPost<unknown>('/api/integrations/google-analytics/callback/', { code, state })
}

/** DELETE /api/integrations/google-analytics/disconnect/?email=&org_id= → revoke + remove. */
export async function disconnectGA(email: string, orgId?: number): Promise<void> {
  await apiDelete<unknown>(
    `/api/integrations/google-analytics/disconnect/${orgQuery(email, orgId)}`,
  )
}

export const gaPropertySchema = z.object({
  property_id: z.string(),
  display_name: z.string(),
  account_name: z.string().optional().default(''),
})
export type GAProperty = z.infer<typeof gaPropertySchema>

/**
 * GET /api/integrations/google-analytics/properties/?email= → the GA4 properties
 * this Google account can read.
 *
 * Connecting stores tokens but does not pick a property, and every downstream
 * call needs one: `fetch_ga4_data` raises "No GA4 property selected" and the sync
 * endpoint 400s without it. So this is a required step, not an optional one.
 */
export async function getGAProperties(email: string, orgId?: number): Promise<GAProperty[]> {
  const data = await apiGet<unknown>('/api/integrations/google-analytics/properties/', {
    params: { email: normalizeEmail(email), org_id: orgId ? String(orgId) : undefined },
  })
  return z.object({ properties: z.array(gaPropertySchema) }).parse(data).properties
}

/** POST /api/integrations/google-analytics/select-property/ → bind a property to the org. */
export async function selectGAProperty(options: {
  email: string
  propertyId: string
  propertyName?: string
  /** The brand the property is for; without it the account's first brand is used. */
  orgId?: number
}): Promise<void> {
  await apiPost<unknown>('/api/integrations/google-analytics/select-property/', {
    email: normalizeEmail(options.email),
    property_id: options.propertyId,
    property_name: options.propertyName ?? '',
    ...(options.orgId ? { org_id: options.orgId } : {}),
  })
}

/** POST /api/integrations/google-analytics/sync/?email= → kick off a background GA4 pull. */
export async function syncGA(email: string, orgId?: number): Promise<void> {
  await apiPost<unknown>(`/api/integrations/google-analytics/sync/${orgQuery(email, orgId)}`, {})
}

export const gaCountrySchema = z.object({
  country: z.string(),
  country_id: z.string(),
  sessions: z.number(),
})
export type GACountry = z.infer<typeof gaCountrySchema>

export const gaTopPageSchema = z.object({
  path: z.string().default(''),
  sessions: z.number().default(0),
  bounce_rate: z.number().default(0),
  avg_duration: z.number().default(0),
})
export type GaTopPage = z.infer<typeof gaTopPageSchema>

export const gaTrafficSourceSchema = z.object({
  source: z.string().default(''),
  medium: z.string().default(''),
  sessions: z.number().default(0),
})
export type GaTrafficSource = z.infer<typeof gaTrafficSourceSchema>

export const gaTrendPointSchema = z.object({
  date: z.string(),
  sessions: z.number().default(0),
  organic_sessions: z.number().default(0),
})
export type GaTrendPoint = z.infer<typeof gaTrendPointSchema>

export const gaDataSchema = z.object({
  sessions: z.number().default(0),
  organic_sessions: z.number().default(0),
  bounce_rate: z.number().default(0),
  avg_session_duration: z.number().default(0),
  top_pages: z.array(gaTopPageSchema).default([]),
  traffic_sources: z.array(gaTrafficSourceSchema).default([]),
  daily_trend: z.array(gaTrendPointSchema).default([]),
  countries: z.array(gaCountrySchema).default([]),
  sync_status: z.string().default('pending'),
  date_start: z.string().optional(),
  date_end: z.string().optional(),
})
export type GAData = z.infer<typeof gaDataSchema>

const gaAiPagesSchema = z.object({
  date_start: z.string().optional(),
  date_end: z.string().optional(),
  pages: z
    .array(
      z.object({
        path: z.string(),
        sessions: z.number(),
        engines: z.array(z.object({ engine: z.string(), sessions: z.number() })).default([]),
      }),
    )
    .default([]),
})
export type GAAiPages = z.infer<typeof gaAiPagesSchema>

/**
 * GET /api/integrations/google-analytics/ai-pages/?email=&org_id=&days= → the pages AI
 * assistants sent visitors to. Null when GA isn't connected (a normal state).
 */
export async function getGAAiPages(
  email: string,
  { days, orgId }: { days?: number; orgId?: number } = {},
): Promise<GAAiPages | null> {
  try {
    const data = await apiGet<unknown>('/api/integrations/google-analytics/ai-pages/', {
      params: {
        email: normalizeEmail(email),
        ...(days ? { days: String(days) } : {}),
        ...(orgId ? { org_id: String(orgId) } : {}),
      },
    })
    return gaAiPagesSchema.parse(data)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

/**
 * GET /api/integrations/google-analytics/data/?email=&days= → GA4 data.
 *
 * `days` omitted → the cached (~30d) snapshot (fast). `days` set → a live fetch
 * for that window. Returns null when GA isn't connected or has never synced (404s,
 * normal states, not errors worth surfacing).
 */
export async function getGAData(
  email: string,
  { days, orgId }: { days?: number; orgId?: number } = {},
): Promise<GAData | null> {
  try {
    const data = await apiGet<unknown>('/api/integrations/google-analytics/data/', {
      params: {
        email: normalizeEmail(email),
        ...(days ? { days: String(days) } : {}),
        // The selected brand: without it the backend used the account's first brand.
        ...(orgId ? { org_id: String(orgId) } : {}),
      },
    })
    return gaDataSchema.parse(data)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}

/* ─────────────────────────────────────────────────── google search console */

export const gscSiteSchema = z.object({
  site_url: z.string(),
  permission_level: z.string().optional().default(''),
})
export type GscSite = z.infer<typeof gscSiteSchema>

/**
 * GET /api/integrations/google-search-console/sites/?email= → the verified
 * Search Console properties this account can read.
 *
 * Like GA4's property step, connecting stores tokens but binds no property; sync
 * and data both 400/404 until a site is selected. So this step is required.
 */
export async function getGscSites(email: string, orgId?: number): Promise<GscSite[]> {
  const data = await apiGet<unknown>('/api/integrations/google-search-console/sites/', {
    params: { email: normalizeEmail(email), org_id: orgId ? String(orgId) : undefined },
  })
  return z.object({ sites: z.array(gscSiteSchema) }).parse(data).sites
}

/** POST /api/integrations/google-search-console/select-site/ → bind a property. */
export async function selectGscSite(options: {
  email: string
  siteUrl: string
  /** The brand the property is for; without it the account's first brand is used. */
  orgId?: number
}): Promise<void> {
  await apiPost<unknown>('/api/integrations/google-search-console/select-site/', {
    email: normalizeEmail(options.email),
    site_url: options.siteUrl,
    ...(options.orgId ? { org_id: options.orgId } : {}),
  })
}

/** POST /api/integrations/google-search-console/sync/?email= → kick off a pull. */
export async function syncGsc(email: string, orgId?: number): Promise<void> {
  await apiPost<unknown>(
    `/api/integrations/google-search-console/sync/${orgQuery(email, orgId)}`,
    {},
  )
}

const gscRowSchema = z
  .object({
    query: z.string().optional(),
    page: z.string().optional(),
    country: z.string().optional(),
    date: z.string().optional(),
    clicks: z.number().default(0),
    impressions: z.number().default(0),
    ctr: z.number().default(0),
    position: z.number().default(0),
  })
  .passthrough()
export type GscRow = z.infer<typeof gscRowSchema>

export const gscDataSchema = z.object({
  clicks: z.number().default(0),
  impressions: z.number().default(0),
  ctr: z.number().default(0), // 0..1
  position: z.number().default(0), // average position
  top_queries: z.array(gscRowSchema).default([]),
  top_pages: z.array(gscRowSchema).default([]),
  countries: z.array(gscRowSchema).default([]),
  daily_trend: z.array(gscRowSchema).default([]),
  sync_status: z.string().default('pending'),
  date_start: z.string().optional(),
  date_end: z.string().optional(),
})
export type GscData = z.infer<typeof gscDataSchema>

/**
 * GET /api/integrations/google-search-console/data/?email=&days= → GSC data.
 *
 * `days` omitted → the cached (~28d) snapshot; `days` set → a live fetch for that
 * window. Null when not connected or never synced (both 404s, normal states).
 */
export async function getGscData(
  email: string,
  { days, orgId }: { days?: number; orgId?: number } = {},
): Promise<GscData | null> {
  try {
    const data = await apiGet<unknown>('/api/integrations/google-search-console/data/', {
      params: {
        email: normalizeEmail(email),
        ...(days ? { days: String(days) } : {}),
        ...(orgId ? { org_id: String(orgId) } : {}),
      },
    })
    return gscDataSchema.parse(data)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}
