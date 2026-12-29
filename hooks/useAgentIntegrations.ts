'use client'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { channelsText } from '@/features/catalyst/components/agent-page/tools/BufferRow'
import {
  orderIntegrations,
  type Capability,
  type Integration,
} from '@/features/catalyst/components/agent-page/tools/integrations-model'
import { useAgentSocial } from '@/hooks/useAgentSocial'
import { useBufferConnection, type BufferConnection } from '@/hooks/useBufferConnection'
import { useBusinessProfile } from '@/hooks/useBusinessProfile'
import { useContactFinders, type ContactFinders } from '@/hooks/useContactFinders'
import { useGmailConnection, type GmailConnection } from '@/hooks/useGmailConnection'
import { useIntegrations, type ConnectedDetail } from '@/hooks/useIntegrations'
import { useKeywordTools } from '@/hooks/useKeywordTools'
import { useMoreApps, type MoreAppsState } from '@/hooks/useMoreApps'
import type { BusinessProfileReport } from '@/lib/api/agent-mode-business-profile'
import type { KeywordTool } from '@/lib/api/agent-mode-keyword-tools'
import type { BufferStatus } from '@/lib/api/agent-mode-social'

/** Sign-in for an app happens in another tab, so its state is re-read while the page is open. */
const APPS_POLL_MS = 5_000
const SIGN_IN = 'Connect'
const KEYWORD_LOGOS: Record<string, string> = {
  search_console: '/logos/search-console.svg',
  semrush: '/logos/semrush.svg',
  ahrefs: '/logos/ahrefs.png',
}
const FINDER_LOGOS: Record<string, string> = {
  hunter: '/logos/hunter.png',
  apollo: '/logos/apollo.png',
}
const NO_BUFFER: BufferStatus = { connected: false, channels: [] }

export interface AgentIntegrations {
  items: Integration[]
  isLoading: boolean
  /** Lists that could not be read, in plain words. */
  notices: string[]
}

function gmailRow(gmail: GmailConnection): Integration {
  return {
    id: 'gmail',
    name: 'Gmail',
    logo: '/logos/gmail.svg',
    uses: ['send'],
    connected: gmail.status.connected,
    detail: gmail.status.mailbox,
    inUse: false,
    busy: gmail.busy,
    error: gmail.error,
    connect: { kind: 'sign_in', run: gmail.signIn, label: SIGN_IN },
    connectWithKey: null,
    disconnect: gmail.disconnect,
  }
}

function finderRows(tools: ContactFinders): Integration[] {
  return tools.finders.map(finder => ({
    id: finder.provider,
    name: finder.label,
    logo: FINDER_LOGOS[finder.provider] ?? '',
    uses: ['contacts'],
    connected: finder.connected,
    detail: '',
    inUse: false,
    busy: tools.busyProvider === finder.provider,
    error: tools.actionError?.provider === finder.provider ? tools.actionError.message : null,
    connect: { kind: 'sign_in', run: () => tools.signIn(finder.provider), label: SIGN_IN },
    connectWithKey: apiKey => tools.connect(finder.provider, apiKey),
    disconnect: () => tools.disconnect(finder.provider),
  }))
}

function keywordConnect(tool: KeywordTool, orgSlug: string): Integration['connect'] {
  if (tool.kind === 'built_in') return { kind: 'none' }
  if (tool.kind === 'elsewhere') {
    return { kind: 'link', href: `/dashboard/${encodeURIComponent(orgSlug)}/integrations` }
  }
  return { kind: 'key' }
}

function keywordDetail(tool: KeywordTool): string {
  if (tool.kind === 'built_in') return tool.connected ? 'Included' : 'Not set up'
  return tool.connected && tool.keyHint ? `Key ending ${tool.keyHint}` : ''
}

interface KeywordRowsOptions {
  orgSlug: string
  keywords: ReturnType<typeof useKeywordTools>
}

function keywordRows({ orgSlug, keywords }: KeywordRowsOptions): Integration[] {
  return keywords.tools.map(tool => {
    const byKey = tool.kind === 'api_key'
    const failed = keywords.actionError?.provider === tool.provider
    return {
      id: `keywords:${tool.provider}`,
      name: tool.label,
      logo: tool.provider === 'signalor' ? 'signalor' : (KEYWORD_LOGOS[tool.provider] ?? ''),
      uses: tool.provider === 'search_console' ? ['keywords', 'clicks'] : ['keywords'],
      connected: tool.connected,
      detail: keywordDetail(tool),
      inUse: tool.inUse,
      busy: keywords.busyProvider === tool.provider,
      error: failed ? (keywords.actionError?.message ?? null) : null,
      connect: keywordConnect(tool, orgSlug),
      connectWithKey: byKey ? apiKey => keywords.connect(tool.provider, apiKey) : null,
      disconnect: byKey ? () => keywords.disconnect(tool.provider) : null,
    }
  })
}

interface BufferRowOptions {
  buffer: BufferStatus
  connection: BufferConnection
}

function bufferRow({ buffer, connection }: BufferRowOptions): Integration {
  return {
    id: 'buffer',
    name: 'Buffer',
    logo: '/logos/buffer.png',
    uses: ['social'],
    connected: buffer.connected,
    detail: channelsText(buffer),
    inUse: false,
    busy: connection.busy,
    error: connection.error,
    connect: { kind: 'sign_in', run: connection.signIn, label: SIGN_IN },
    connectWithKey: null,
    disconnect: connection.disconnect,
  }
}

function appRows(apps: MoreAppsState): Integration[] {
  return apps.apps.map(app => ({
    id: `app:${app.slug}`,
    name: app.name,
    logo: app.logoUrl,
    uses: ['read', 'write'],
    connected: app.connected,
    detail: '',
    inUse: false,
    busy: apps.busyApp === app.slug,
    error: null,
    // A connection that exists but is not live (expired, half finished) needs signing in again.
    connect: {
      kind: 'sign_in',
      run: () => apps.connect(app.slug),
      label: app.status ? 'Reconnect' : SIGN_IN,
    },
    connectWithKey: null,
    disconnect: () => apps.disconnect(app.slug),
  }))
}

/**
 * Signalor's own integrations, connected on the dashboard's Integrations page (a
 * Google property, a store, a site). The Agent reads through them, so they are
 * listed here with their real state and a link to where they are connected.
 */
const OWN: { slug: string; name: string; logo: string; uses: Capability[] }[] = [
  {
    slug: 'google-analytics',
    name: 'Google Analytics',
    logo: '/logos/google-analytics.svg',
    uses: ['traffic'],
  },
  { slug: 'shopify', name: 'Shopify', logo: '/logos/shopify.svg', uses: ['store'] },
  { slug: 'wordpress', name: 'WordPress', logo: '/logos/wordpress.svg', uses: ['content'] },
  { slug: 'woocommerce', name: 'WooCommerce', logo: '', uses: ['store'] },
]
const CHOOSE_PROPERTY = 'Signed in. Choose a property to finish.'

interface OwnRowsOptions {
  orgSlug: string
  details: Map<string, ConnectedDetail>
}

function ownRows({ orgSlug, details }: OwnRowsOptions): Integration[] {
  const href = `/dashboard/${encodeURIComponent(orgSlug)}/integrations`
  return OWN.map(tool => {
    const detail = details.get(tool.slug)
    const ready = detail !== undefined && !detail.needsChoice
    return {
      id: `own:${tool.slug}`,
      name: tool.name,
      logo: tool.logo,
      uses: tool.uses,
      connected: ready,
      detail: detail?.needsChoice ? CHOOSE_PROPERTY : (detail?.boundTo ?? ''),
      inUse: false,
      busy: false,
      error: null,
      connect: { kind: 'link', href, label: detail?.needsChoice ? 'Choose property' : 'Connect' },
      connectWithKey: null,
      disconnect: null,
    }
  })
}

interface BusinessRowOptions {
  report: BusinessProfileReport | null
  /** Opens the Google Business screen, where the listing is checked or drafted. */
  open: () => void
}

/** "4.6 from 128 reviews", or "" when Google shows no rating. */
function ratingText(report: BusinessProfileReport): string {
  const rating = report.listing?.rating ?? null
  const reviews = report.listing?.reviews ?? null
  if (rating === null) return ''
  const rated = `Rated ${String(rating)}`
  return reviews === null ? rated : `${rated} from ${String(reviews)} reviews`
}

/**
 * Google Business Profile: not a sign-in. Signalor checks Google for the brand's
 * listing every week; with one found the row shows its name and rating, without
 * one the button opens the screen where a new listing is drafted.
 */
function businessRow({ report, open }: BusinessRowOptions): Integration {
  const found = report?.status === 'found'
  return {
    id: 'google-business-profile',
    name: 'Google Business Profile',
    logo: '/logos/google.svg',
    uses: ['listing', 'reviews'],
    connected: found,
    detail:
      found && report ? [report.listing?.name, ratingText(report)].filter(Boolean).join(' · ') : '',
    inUse: false,
    busy: false,
    error: null,
    connect: { kind: 'open', run: open, label: found ? 'Open' : 'Set up listing' },
    connectWithKey: null,
    disconnect: null,
  }
}

/** Every tool the Agent can use for this brand, as one list for the Integrations table. */
export function useAgentIntegrations(orgSlug: string): AgentIntegrations {
  const gmail = useGmailConnection(orgSlug)
  const finders = useContactFinders(orgSlug)
  const keywords = useKeywordTools(orgSlug)
  const buffer = useAgentSocial(orgSlug).report?.buffer ?? NO_BUFFER
  const connection = useBufferConnection(orgSlug)
  const apps = useMoreApps(orgSlug, { newTab: true, pollMs: APPS_POLL_MS })
  const business = useBusinessProfile(orgSlug)
  const { details } = useIntegrations()
  const { setTab } = useAgentUi()
  const items = orderIntegrations([
    gmailRow(gmail),
    ...finderRows(finders),
    ...keywordRows({ orgSlug, keywords }),
    ...ownRows({ orgSlug, details }),
    bufferRow({ buffer, connection }),
    businessRow({ report: business.report, open: () => setTab('business') }),
    ...appRows(apps),
  ])
  const notices = [finders.loadError, keywords.loadError, apps.error].filter(
    (notice): notice is string => Boolean(notice),
  )
  return { items, isLoading: finders.isLoading || keywords.isLoading || apps.isLoading, notices }
}
