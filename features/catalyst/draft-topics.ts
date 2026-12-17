/**
 * The topic a "Draft page" button hands to Content Studio, for a cited source.
 * Pure: no React. A null topic means the row gets no button.
 */
import type { ChangeRow } from '@/features/catalyst/overview-citation-changes'
import type { CitedUrl } from '@/lib/api/cited-urls'

/**
 * A cited page that is not yours: draft a page for the prompt it is cited for. Your own
 * pages already have "Improve page", and a page with no prompt has no topic to write on.
 */
export function topicForCitedPage(row: Pick<CitedUrl, 'kind' | 'prompts'>): string | null {
  if (row.kind === 'owned') return null
  return row.prompts[0] ?? null
}

/** A cited site: a comparison against a competitor, or the page behind any other citation. */
export function topicForCitedDomain(
  row: Pick<ChangeRow, 'domain' | 'isBrand' | 'isCompetitor'>,
): string | null {
  if (row.isBrand) return null
  if (row.isCompetitor) return `Why choose us over ${row.domain}`
  return `What ${row.domain} is cited for in AI answers`
}
