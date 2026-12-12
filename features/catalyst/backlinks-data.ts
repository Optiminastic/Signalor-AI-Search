import type { ChipColor } from '@/components/base/badges/chip'
import { BLUE, BRAND, GREEN, PURPLE, YELLOW } from '@/features/catalyst/constants'
import type { AutoBacklink } from '@/lib/api/backlinks'

/* ============================================================ Auto backlinks ==
   The five satellite-network "sites" the auto engine publishes to. The `value`
   matches the backend `BlogPost.Site` choices (== the `site`/`category` field on
   every auto-backlink row). */

export interface SiteMeta {
  value: string
  label: string
  color: string
  initial: string
  domain: string
}

export const AUTO_SITES: SiteMeta[] = [
  {
    value: 'research',
    label: 'Research',
    color: BLUE,
    initial: 'R',
    domain: 'brightsfindings.com',
  },
  {
    value: 'listicals',
    label: 'Listicals',
    color: PURPLE,
    initial: 'L',
    domain: 'thepickpost.com',
  },
  {
    value: 'market_trends',
    label: 'Market Trends',
    color: BRAND,
    initial: 'M',
    domain: 'trendledgers.com',
  },
  {
    value: 'comparison',
    label: 'Comparison',
    color: GREEN,
    initial: 'C',
    domain: 'betterversus.com',
  },
  {
    value: 'step_guide',
    label: 'Step Guide',
    color: YELLOW,
    initial: 'S',
    domain: 'guidefactories.com',
  },
]

export function siteMeta(value: string): SiteMeta {
  return (
    AUTO_SITES.find(s => s.value === value) ?? {
      value,
      label: value,
      color: 'var(--cat-ink-3)',
      initial: value.charAt(0).toUpperCase() || '?',
      domain: '',
    }
  )
}

/** A published auto-backlink is "live" once it has a public URL. */
export function autoStatusStyle(row: AutoBacklink): { label: string; color: ChipColor } {
  const status = (row.status || '').toLowerCase()
  if (row.url && (status === 'published' || status === 'live' || status === '')) {
    return { label: 'Live', color: 'lime' }
  }
  if (status === 'published') {
    return { label: 'Published', color: 'blue' }
  }
  if (status === 'error' || status === 'failed') {
    return { label: 'Failed', color: 'rose' }
  }
  return {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Draft',
    color: 'neutral',
  }
}

export function formatPublished(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** Group auto-backlink rows into the five fixed site buckets (empty buckets kept). */
export function groupBySite(rows: AutoBacklink[]): { site: SiteMeta; rows: AutoBacklink[] }[] {
  return AUTO_SITES.map(site => ({
    site,
    rows: rows.filter(r => r.site === site.value),
  }))
}
