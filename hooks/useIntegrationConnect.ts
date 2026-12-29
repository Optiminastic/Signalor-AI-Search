'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { ApiError } from '@/lib/api/client'
import {
  disconnectGA,
  disconnectGsc,
  disconnectShopify,
  disconnectWooCommerce,
  disconnectWordPress,
  getGAAuthUrl,
  getGscAuthUrl,
} from '@/lib/api/integrations'
import { useSession } from '@/lib/auth-client'

/** Pull the backend's `{error: "..."}` message out of a failed request. */
function backendMessage(err: unknown): string {
  if (err instanceof ApiError && err.data && typeof err.data === 'object') {
    const body = err.data as { error?: unknown; detail?: unknown }
    const msg = body.error ?? body.detail
    if (typeof msg === 'string' && msg) return msg
  }
  return ''
}

/**
 * Catalog slugs that can be connected from this page.
 *
 * Google Analytics and Search Console connect via OAuth here. Shopify, WordPress
 * and WooCommerce connect in a dialog in the view, and disconnect through this
 * hook. The rest have no self-serve flow, so they show no button.
 */
const CONNECTABLE = new Set([
  'google-analytics',
  'search-console',
  'shopify',
  'wordpress',
  'woocommerce',
])

/** These connect in a dialog of their own (a store domain, or the site's own keys). */
const CONNECTS_IN_A_DIALOG = new Set(['shopify', 'wordpress', 'woocommerce'])

/** True when Connect opens a dialog in the view rather than a sign-in from this hook. */
export function connectsInDialog(slug: string): boolean {
  return CONNECTS_IN_A_DIALOG.has(slug)
}

export function isConnectable(slug: string): boolean {
  return CONNECTABLE.has(slug)
}

interface DisconnectTarget {
  slug: string
  email: string
  orgId?: number
}

const DISCONNECTORS: Record<string, (email: string, orgId?: number) => Promise<void>> = {
  shopify: disconnectShopify,
  wordpress: disconnectWordPress,
  woocommerce: disconnectWooCommerce,
  'search-console': disconnectGsc,
  'google-analytics': disconnectGA,
}

async function disconnect({ slug, email, orgId }: DisconnectTarget): Promise<void> {
  await DISCONNECTORS[slug]?.(email, orgId)
}

interface UseIntegrationConnectResult {
  toggle: (slug: string, next: boolean) => Promise<void>
  /** Slug currently mid-request, or '' — drives the per-card spinner. */
  busySlug: string
  error: string
}

export function useIntegrationConnect(): UseIntegrationConnectResult {
  const { data: session } = useSession()
  const email = session?.user?.email
  // Connect and disconnect must target the brand on screen, not the account's
  // first brand — otherwise connecting GA on brand B writes the token to brand A.
  const { activeOrg } = useActiveProject()
  const orgId = activeOrg?.id
  const brandPath = useBrandPath()
  // Where the Google OAuth round-trips come back to. Brand-scoped, so the user
  // returns to the same brand's Integrations page they left from.
  const integrationsPath = brandPath('integrations')
  const queryClient = useQueryClient()
  const [busySlug, setBusySlug] = useState('')
  const [error, setError] = useState('')

  const toggle = async (slug: string, next: boolean): Promise<void> => {
    if (!email || !isConnectable(slug)) return
    setBusySlug(slug)
    setError('')
    try {
      if (next) {
        // Dialog connects are handled by the view; the Google OAuth hand-offs run
        // here (their callbacks finish and return to the app).
        if (connectsInDialog(slug)) return
        if (slug === 'search-console') {
          // GSC's callback is server-side, so it needs somewhere to land. Return
          // to THIS page rather than the old standalone property route: the
          // backend appends `?gsc=connected`, which opens the picker over the
          // Integrations grid instead of on a bare page outside the shell.
          window.location.href = await getGscAuthUrl(email, integrationsPath, orgId)
          return
        }
        window.location.href = await getGAAuthUrl(email, orgId)
        return
      }
      await disconnect({ slug, email, orgId })
      await queryClient.invalidateQueries({ queryKey: ['catalyst', 'integrations'] })
      await queryClient.invalidateQueries({ queryKey: ['catalyst', 'ga-world-presence'] })
    } catch (err) {
      // Surface the backend's real reason (e.g. "Shopify OAuth env is not
      // configured.") so a config gap doesn't read as a mystery failure.
      const detail = backendMessage(err)
      const fallback = next
        ? 'Could not start the connect flow.'
        : 'Could not disconnect. Please try again.'
      setError(detail || fallback)
    } finally {
      setBusySlug('')
    }
  }

  return { toggle, busySlug, error }
}
