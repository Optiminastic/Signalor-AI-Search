/** One row of the Integrations table: a tool the Agent can use, and how to connect it. */

/** What a tool is used for, shown as chips so the table can be scanned. */
export type Capability =
  | 'send'
  | 'contacts'
  | 'keywords'
  | 'clicks'
  | 'social'
  | 'read'
  | 'write'
  | 'listing'
  | 'reviews'
  | 'traffic'
  | 'store'
  | 'content'

export const CAPABILITY_LABELS: Record<Capability, string> = {
  send: 'Sending emails',
  contacts: 'Finding contacts',
  keywords: 'Keyword data',
  clicks: 'Google clicks',
  social: 'Social posts',
  read: 'Reading',
  write: 'Changes you approve',
  listing: 'Maps listing',
  reviews: 'Rating and reviews',
  traffic: 'Site traffic',
  store: 'Orders and products',
  content: 'Posts and pages',
}

/** How a tool is connected. */
export type ConnectWay =
  /** Opens the tool's own sign-in. */
  | { kind: 'sign_in'; run: () => void; label: string }
  /** Connected on another page of ours. */
  | { kind: 'link'; href: string; label?: string }
  /** Connected by pasting an API key. */
  | { kind: 'key' }
  /** Nothing to sign in to: it has a screen of its own, which the button opens. */
  | { kind: 'open'; run: () => void; label: string }
  /** Nothing to connect: it is built in. */
  | { kind: 'none' }

export interface Integration {
  id: string
  name: string
  /** A logo URL, or our own mark for what Signalor provides itself. */
  logo: string | 'signalor'
  uses: Capability[]
  connected: boolean
  /** Beside the name: the mailbox, the channels, the end of a key. */
  detail: string
  /** The one the Agent is reading from right now, where several can serve. */
  inUse: boolean
  busy: boolean
  error: string | null
  connect: ConnectWay
  /** Also offered: paste an API key rather than signing in. */
  connectWithKey: ((apiKey: string) => void) | null
  disconnect: (() => void) | null
}

export type StatusFilter = 'all' | 'connected' | 'available'

export const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'connected', label: 'Connected' },
  { id: 'available', label: 'Not connected' },
]

interface IntegrationFilter {
  query: string
  status: StatusFilter
}

function matchesQuery(item: Integration, query: string): boolean {
  const words = query.trim().toLowerCase()
  if (!words) return true
  const haystack = [item.name, ...item.uses.map(use => CAPABILITY_LABELS[use])].join(' ')
  return haystack.toLowerCase().includes(words)
}

function matchesStatus(item: Integration, status: StatusFilter): boolean {
  if (status === 'all') return true
  return status === 'connected' ? item.connected : !item.connected
}

/** The rows to show for a search and a status, in the list's own order. */
export function filterIntegrations(
  items: Integration[],
  { query, status }: IntegrationFilter,
): Integration[] {
  return items.filter(item => matchesQuery(item, query) && matchesStatus(item, status))
}

/** "4 of 17 connected". */
export function connectedSummary(items: Integration[]): string {
  const connected = items.filter(item => item.connected).length
  return `${String(connected)} of ${String(items.length)} connected`
}

/**
 * The tools a brand's site and its measurement run on come first: search and
 * analytics, then the site or store platform, then the local listing and the
 * other apps. Ids listed here lead in this order; apps not named follow them.
 */
const LEADING: string[] = [
  'keywords:search_console',
  'own:google-analytics',
  'own:shopify',
  'own:wordpress',
  'own:woocommerce',
  'app:webflow',
  'app:slack',
  'google-business-profile',
]
const AFTER_LEADING = LEADING.length
const REST = AFTER_LEADING + 1

function rank(item: Integration): number {
  const place = LEADING.indexOf(item.id)
  if (place >= 0) return place
  return item.id.startsWith('app:') ? AFTER_LEADING : REST
}

/** The table's order: the site, search and analytics tools first, everything else below as it was. */
export function orderIntegrations(items: Integration[]): Integration[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => rank(a.item) - rank(b.item) || a.index - b.index)
    .map(entry => entry.item)
}
