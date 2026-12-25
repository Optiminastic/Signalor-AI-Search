'use client'

import { useQuery } from '@tanstack/react-query'

import { useActiveProject } from '@/hooks/useActiveProject'
import { getIntegrationStatus, type IntegrationStatus } from '@/lib/api/integrations'

/** Backend provider id → the catalog card slug it connects. */
const PROVIDER_SLUG: Record<string, string> = {
  ga4: 'google-analytics',
  google_analytics: 'google-analytics',
  gsc: 'search-console',
  search_console: 'search-console',
  // The value the backend actually stores (Integration.Provider.GOOGLE_SEARCH_CONSOLE).
  // Without this the card never flips to connected after a successful OAuth.
  google_search_console: 'search-console',
  shopify: 'shopify',
  wordpress: 'wordpress',
  woocommerce: 'woocommerce',
  // No `slack` mapping: Slack has no catalog card, so nothing reads it. Its
  // connection state comes from useSlackConnection, which needs the channel
  // metadata this hook discards.
  zapier: 'zapier',
}

function slugFor(provider: string): string {
  return PROVIDER_SLUG[provider.toLowerCase()] ?? provider.toLowerCase()
}

/** The metadata key that names what each integration is bound to, most specific first. */
const BOUND_TO: Record<string, string[]> = {
  'google-analytics': ['property_name', 'property_id'],
  'search-console': ['site_url'],
  shopify: ['shop_domain', 'shop'],
  wordpress: ['site_name', 'site_url'],
  woocommerce: ['site_name', 'site_url'],
}
/** Connected is not enough for these: until one is chosen, every read fails. */
const NEEDS_A_CHOICE: Record<string, string> = {
  'google-analytics': 'property_id',
  'search-console': 'site_url',
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/** What a connected integration reads from ("acme.com", "Acme GA4"), or "" when unknown. */
export function boundTo(slug: string, metadata: IntegrationStatus['metadata']): string {
  for (const key of BOUND_TO[slug] ?? []) {
    const value = text(metadata[key])
    if (value) return value
  }
  return ''
}

/** True when it is signed in but nothing is chosen yet (no GA4 property, no Search Console site). */
export function needsChoice(slug: string, metadata: IntegrationStatus['metadata']): boolean {
  const key = NEEDS_A_CHOICE[slug]
  return key !== undefined && !text(metadata[key])
}

export interface ConnectedDetail {
  /** What it reads from, for showing beside "Connected". */
  boundTo: string
  /** Signed in, but a property still has to be chosen before any data can be read. */
  needsChoice: boolean
}

interface UseIntegrationsResult {
  connected: Set<string>
  /** Per connected slug: what it is bound to, and whether a choice is still owed. */
  details: Map<string, ConnectedDetail>
  isLoading: boolean
  isError: boolean
}

/**
 * The set of catalog slugs connected for the CURRENTLY SELECTED brand.
 *
 * Both the request and the cache key are scoped by org id. Without it the
 * backend falls back to the account's first brand, so every brand showed the
 * same GA/GSC state and switching brands never refetched.
 */
export function useIntegrations(): UseIntegrationsResult {
  const { email, activeOrg } = useActiveProject()
  const orgId = activeOrg?.id

  const query = useQuery({
    queryKey: ['catalyst', 'integrations', email ?? '', orgId ?? 0],
    enabled: Boolean(email && orgId),
    queryFn: async (): Promise<[string, ConnectedDetail][]> => {
      const rows = await getIntegrationStatus(email as string, orgId)
      return rows
        .filter(r => r.is_active)
        .map(r => {
          const slug = slugFor(r.provider)
          const detail = {
            boundTo: boundTo(slug, r.metadata),
            needsChoice: needsChoice(slug, r.metadata),
          }
          return [slug, detail]
        })
    },
  })
  const rows = query.data ?? []

  return {
    connected: new Set(rows.map(([slug]) => slug)),
    details: new Map(rows),
    isLoading: query.isLoading,
    isError: query.isError,
  }
}
