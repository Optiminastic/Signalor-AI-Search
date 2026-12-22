/** Lead-gen submissions in the console: the two forms and their filters. Pure: no React. */
import type { FilterSelect } from '@/features/admin/components/FilterBar'
import type { Choice, LeadKind, LeadsPage } from './types'

export const LEAD_KINDS: Array<{ value: LeadKind; label: string }> = [
  { value: 'growth', label: 'Growth leads' },
  { value: 'enterprise', label: 'Enterprise leads' },
]

export function parseKind(raw: string | undefined): LeadKind {
  return raw === 'enterprise' ? 'enterprise' : 'growth'
}

const WINDOWS: Choice[] = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
]

/** The filter bar for a form: status, service (Growth only) and time window. */
export function leadFilters(
  page: Pick<LeadsPage<unknown>, 'statuses' | 'services'>,
): FilterSelect[] {
  const selects: FilterSelect[] = [
    { name: 'status', label: 'All statuses', options: page.statuses },
  ]
  if (page.services.length > 0) {
    selects.push({ name: 'service', label: 'All services', options: page.services })
  }
  selects.push({ name: 'days', label: 'All time', options: WINDOWS })
  return selects
}

/** "seo" → "SEO"; the short service names shown in the table. */
export function serviceLabel(service: string): string {
  return service === 'all' ? 'SEO, GEO, AEO' : service.toUpperCase()
}

/** A website as a safe external link target (form input is untrusted: http(s) only). */
export function websiteHref(raw: string): string | null {
  const text = raw.trim()
  if (!text) return null
  const url = /^https?:\/\//i.test(text) ? text : `https://${text}`
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null
  } catch {
    return null
  }
}
