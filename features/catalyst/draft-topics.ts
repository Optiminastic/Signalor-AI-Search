/**
 * The topic a "Draft page" button hands to Content Studio, for a cited source.
 * Pure: no React. A null topic means the row gets no button.
 */
import type { CitedUrl } from '@/lib/api/cited-urls'

/**
 * A cited page that is not yours: draft a page for the prompt it is cited for. Your own
 * pages already have "Improve page", and a page with no prompt has no topic to write on.
 */
export function topicForCitedPage(row: Pick<CitedUrl, 'kind' | 'prompts'>): string | null {
  if (row.kind === 'owned') return null
  return row.prompts[0] ?? null
}
