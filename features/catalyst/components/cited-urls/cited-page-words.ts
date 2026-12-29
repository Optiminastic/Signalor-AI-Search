import type { CitedPage, PageSignals } from '@/lib/api/cited-urls'

export interface SignalRow {
  label: string
  value: string
  /** True when the signal helps an AI engine use the page. */
  good: boolean
}

/** Words in the page source below which a crawler without a browser finds almost nothing. */
const THIN_WORDS = 150
/** A page changed within this many days counts as fresh. */
const FRESH_DAYS = 90

export function freshnessText(signals: PageSignals): string {
  if (signals.age_days === null) return 'No visible date'
  if (signals.age_days === 0) return 'Updated today'
  return `Updated ${String(signals.age_days)} days ago`
}

/** The cited page's signals as plain rows with a verdict each, in the order they are shown. */
export function signalRows(signals: PageSignals): SignalRow[] {
  const count = (n: number): string => (n === 0 ? 'None' : String(n))
  return [
    {
      label: 'Freshness',
      value: freshnessText(signals),
      good: signals.age_days !== null && signals.age_days <= FRESH_DAYS,
    },
    {
      label: 'Text before JavaScript',
      value: `${String(signals.words)} words`,
      good: signals.words >= THIN_WORDS,
    },
    { label: 'Tables', value: count(signals.tables), good: signals.tables > 0 },
    { label: 'Lists', value: count(signals.lists), good: signals.lists > 0 },
    { label: 'Question headings', value: count(signals.questions), good: signals.questions > 0 },
    {
      label: 'Structured data',
      value: signals.schema.join(', ') || 'None',
      good: signals.schema.length > 0,
    },
    {
      label: 'Open to indexing',
      value: signals.noindex ? 'No (noindex)' : 'Yes',
      good: !signals.noindex,
    },
  ]
}

/** Which retrieval bots the site lets in, as one line; empty when robots.txt could not be read. */
export function retrievalText(retrieval: CitedPage['retrieval']): string {
  if (retrieval.allowed.length === 0 && retrieval.blocked.length === 0) return ''
  if (retrieval.blocked.length === 0) return 'All AI retrieval bots allowed'
  return `Blocks ${retrieval.blocked.join(', ')}`
}

/** "Authority 4.2 / 10", or '' when unknown. */
export function authorityText(authority: number | null): string {
  return authority === null ? '' : `Authority ${authority.toFixed(1)} / 10`
}
