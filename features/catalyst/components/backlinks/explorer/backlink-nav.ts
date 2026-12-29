/**
 * The Backlinks page keeps its whole state in the address: `tab`, `domain`, and the
 * open tab's filters. Every cross-link (an anchor's backlink count, a page's referring
 * domains, an Overview cell) is just an address, so it can be opened in a new tab,
 * bookmarked, or shared, and Back returns to the previous view.
 */

export const BACKLINK_TABS = [
  'overview',
  'backlinks',
  'anchors',
  'domains',
  'pages',
  'gaps',
  'marketplace',
  'free-kit',
] as const
export type BacklinkTab = (typeof BACKLINK_TABS)[number]

const RESERVED = new Set(['tab', 'domain'])

export interface BacklinkNavState {
  tab: BacklinkTab
  domain: string
  filters: Record<string, string>
}

export function readNav(params: URLSearchParams): BacklinkNavState {
  const raw = params.get('tab') ?? ''
  const tab = (BACKLINK_TABS as readonly string[]).includes(raw) ? (raw as BacklinkTab) : 'overview'
  const filters: Record<string, string> = {}
  params.forEach((value, key) => {
    if (!RESERVED.has(key) && value) filters[key] = value
  })
  return { tab, domain: params.get('domain') ?? '', filters }
}

/** `?tab=…&domain=…&filters…` for a target view. Empty values are left out. */
export function navQuery(target: BacklinkNavState): string {
  const params = new URLSearchParams()
  params.set('tab', target.tab)
  if (target.domain) params.set('domain', target.domain)
  for (const [key, value] of Object.entries(target.filters)) {
    if (value) params.set(key, value)
  }
  return `?${params.toString()}`
}

/** The same view with some filters changed; any filter change returns to page 1. */
export function withFilters(
  state: BacklinkNavState,
  patch: Record<string, string | undefined>,
): BacklinkNavState {
  const filters = { ...state.filters }
  for (const [key, value] of Object.entries(patch)) {
    if (value) filters[key] = value
    else delete filters[key]
  }
  if (!('page' in patch)) delete filters.page
  return { ...state, filters }
}
