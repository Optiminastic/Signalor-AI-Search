'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { PickerProvider } from '@/features/catalyst/components/integrations/PropertyPickerModal'
import type { SiteProvider } from '@/features/catalyst/components/integrations/SiteConnectModal'
import { INTEGRATIONS } from '@/features/catalyst/integrations-data'
import type { IntegrationWithStatus } from '@/features/catalyst/integrations-data'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useIntegrationConnect } from '@/hooks/useIntegrationConnect'
import { useIntegrations, type ConnectedDetail } from '@/hooks/useIntegrations'
import { useOrgGithubConnection, type OrgGithubConnection } from '@/hooks/useOrgGithubConnection'
import { useSlackConnection, type SlackConnection } from '@/hooks/useSlackConnection'
import { useSession } from '@/lib/auth-client'

/** Which picker a URL is asking for, if any. */
function requestedPicker(gsc: string | null, picker: string | null): PickerProvider | null {
  // GSC's server-side callback appends `?gsc=connected` and cannot be changed
  // from here; `?picker=` is the explicit form other pages link with.
  if (gsc === 'connected') return 'search-console'
  return picker === 'google-analytics' || picker === 'search-console' ? picker : null
}

/**
 * Open the picker when the URL asks for it.
 *
 * Two callers: the GSC OAuth round-trip lands back here with `?gsc=connected`,
 * and the analytics cards deep-link with `?picker=<provider>` when a property
 * needs choosing. Tokens alone are not a working connection — sync fails with
 * "No GA4 property selected" until a property is bound — so this step used to be
 * its own page and now opens over the card it configures.
 *
 * The query is stripped once handled, so a refresh doesn't reopen the modal.
 */
function useRequestedPicker(open: (p: PickerProvider) => void): void {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const gsc = params.get('gsc')
  const picker = params.get('picker')

  useEffect(() => {
    const provider = requestedPicker(gsc, picker)
    if (!provider) return
    open(provider)
    router.replace(pathname, { scroll: false })
    // `open` is a setState setter and stable; listing it would reopen the modal
    // on every render once the query is stripped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gsc, picker, pathname, router])
}

interface CountableItem {
  connected: boolean
}

/** GitHub and Slack are first-class connectors, counted alongside the catalog. */
function connectorTally(
  items: CountableItem[],
  githubConnected: boolean,
  slackConnected: boolean,
): { connectedCount: number; total: number } {
  const extras = [githubConnected, slackConnected]
  return {
    connectedCount: items.filter(i => i.connected).length + extras.filter(Boolean).length,
    total: items.length + extras.length,
  }
}

export interface IntegrationsPageState {
  email: string
  /** The brand on screen; every connect, picker and sync is for this one. */
  orgId?: number
  /** The brand's slug, for links into its Agent screens. */
  orgSlug: string
  github: OrgGithubConnection
  slack: SlackConnection
  items: IntegrationWithStatus[]
  busySlug: string
  error: string
  shopifyOpen: boolean
  setShopifyOpen: (open: boolean) => void
  picker: PickerProvider | null
  setPicker: (p: PickerProvider | null) => void
  site: SiteProvider | null
  setSite: (site: SiteProvider | null) => void
  /** The Google tool whose sign-in steps are being shown before leaving for Google. */
  google: PickerProvider | null
  setGoogle: (provider: PickerProvider | null) => void
  /** Leaves for Google's sign-in for the tool in `google`. */
  continueWithGoogle: () => void
  details: Map<string, ConnectedDetail>
  handleToggle: (slug: string, next: boolean) => void
  connectedCount: number
  total: number
}

/** Everything the page reads and tracks, so the component below is just markup. */
export function useIntegrationsPage(): IntegrationsPageState {
  const { data: session } = useSession()
  const email = session?.user?.email ?? ''
  const { activeOrg, orgSlug } = useActiveProject()
  const { connected, details } = useIntegrations()
  const { toggle, busySlug, error } = useIntegrationConnect()
  // Scope GitHub to the brand on screen — an account can own several brands,
  // each connecting a different repo.
  const github = useOrgGithubConnection({ email, orgId: activeOrg?.id })
  const slack = useSlackConnection()
  const [shopifyOpen, setShopifyOpen] = useState(false)
  const [picker, setPicker] = useState<PickerProvider | null>(null)
  const [site, setSite] = useState<SiteProvider | null>(null)
  const [google, setGoogle] = useState<PickerProvider | null>(null)
  const items = INTEGRATIONS.map(i => ({ ...i, connected: connected.has(i.slug) }))
  const tally = connectorTally(items, github.connected, slack.connected)

  useRequestedPicker(setPicker)

  // Connecting a store or site opens its own dialog (a domain, or the site's keys);
  // disconnect and every other provider go through the normal toggle.
  const handleToggle = (slug: string, next: boolean): void => {
    if (next && slug === 'shopify') return setShopifyOpen(true)
    if (next && (slug === 'wordpress' || slug === 'woocommerce')) return setSite(slug)
    // Google sign-ins show their steps first: the last one, choosing a property, is easy to miss.
    if (next && (slug === 'google-analytics' || slug === 'search-console')) return setGoogle(slug)
    void toggle(slug, next)
  }
  const continueWithGoogle = (): void => {
    if (google) void toggle(google, true)
  }

  return {
    email,
    orgId: activeOrg?.id,
    orgSlug: orgSlug ?? '',
    github,
    slack,
    items,
    busySlug,
    error,
    shopifyOpen,
    setShopifyOpen,
    picker,
    setPicker,
    site,
    setSite,
    google,
    setGoogle,
    continueWithGoogle,
    details,
    handleToggle,
    ...tally,
  }
}
