import type { CitationGap } from '@/lib/api/prompts'

/** The address the first-visit popup opens. */
export const OFF_PAGE_ID = 'off-page'

/** Cited sites the customer can act on: order, request, or follow a request. Orderable first. */
export function offpageSites(gaps: CitationGap[]): CitationGap[] {
  const open = gaps.filter(
    g =>
      g.status !== 'dismissed' &&
      g.status !== 'live' &&
      (g.offer !== null || g.can_request || g.request !== null),
  )
  return [...open.filter(g => g.offer !== null), ...open.filter(g => g.offer === null)]
}
