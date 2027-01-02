import type { Tier } from '@/features/catalyst/components/backlinks/GapMatch'
import type { AgentAction } from '@/lib/api/agent'
import type { Listing } from '@/lib/api/marketplace'
import type { CitationGap } from '@/lib/api/prompts'

/** The address the first-visit popup opens. */
export const OFF_PAGE_ID = 'off-page'

/** A short to-do list; Citation Gaps has every site. */
const TOP_SITES = 3

const SHOPS = 'marketplaces'

function rank(gap: CitationGap): number {
  if (gap.offer) return 0
  return gap.similar ? 1 : 2
}

/** The site itself can be had, not only one like it. */
function canAsk(gap: CitationGap): boolean {
  return gap.offer !== null || gap.can_request || gap.request !== null
}

/** Whether there is anything we can do about this site. */
function canPlace(gap: CitationGap): boolean {
  return canAsk(gap) || (gap.similar !== null && gap.category !== SHOPS)
}

/**
 * The cited sites to go after: ones we sell, then ones with a similar site we sell, then
 * ones to request. Left out: sites nobody can be placed on, unless we sell a similar one (never
 * for a shop), and closed sites.
 */
export function offpageSites(gaps: CitationGap[]): CitationGap[] {
  return gaps
    .filter(g => g.status !== 'dismissed' && g.status !== 'live' && g.request !== 'declined')
    .filter(canPlace)
    .sort((a, b) => rank(a) - rank(b))
}

/** The ones to go after first. */
export function topOffpageSites(gaps: CitationGap[]): CitationGap[] {
  return offpageSites(gaps).slice(0, TOP_SITES)
}

/**
 * The plan's tasks minus "Get mentioned on <site>" for sites already listed above them, and for
 * cited sites nobody can be placed on.
 */
export function withoutListedSites(
  actions: AgentAction[],
  sites: CitationGap[],
  cited: CitationGap[],
): AgentAction[] {
  const left = [...sites, ...cited.filter(gap => !canAsk(gap))]
  const listed = new Set(left.map(s => `get mentioned on ${s.domain}`.toLowerCase()))
  return actions.filter(a => !listed.has(a.title.trim().toLowerCase()))
}

/** One way onto a cited site; without a listing, we have to ask for it. */
export interface Placement {
  tier: Tier
  listing: Listing | null
}

/** What we can get for a cited site: that site, one like it, or else a request. */
export function sitePlacements({ offer, similar }: CitationGap): Placement[] {
  const ready: Placement[] = []
  if (offer) ready.push({ tier: 'exact', listing: offer })
  if (similar) ready.push({ tier: 'similar', listing: similar })
  return ready.length > 0 ? ready : [{ tier: 'request', listing: null }]
}
