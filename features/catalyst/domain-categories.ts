/**
 * "Domain analysis" for the Overview: what kind of sites are cited in AI answers
 * that name your brand. Categories come from the backend: well-known sites from a fixed
 * list, the rest labelled by AI, each into one of DOMAIN_CATEGORIES. Pure.
 */
/**
 * The source types the backend classifies cited sites into; keep in sync with the
 * backend's `services/domain_categories.py`. Each keeps its own colour wherever it appears (colour follows
 * the type, never its rank). Colours are theme tokens (`--cat-src-*` in globals.css).
 */
export const DOMAIN_CATEGORIES = {
  /** Any company's own site, the user's included. */
  brand: { label: 'Brand', color: 'var(--cat-src-brand)' },
  /** Only the competitors the user tracks. */
  competitors: { label: 'Competitors', color: 'var(--cat-src-competitors)' },
  reviews: { label: 'Review Platforms', color: 'var(--cat-src-reviews)' },
  marketplaces: { label: 'Marketplaces & App Stores', color: 'var(--cat-src-marketplaces)' },
  directories: { label: 'Directories & Listings', color: 'var(--cat-src-directories)' },
  news: { label: 'Editorial, News & Trade Media', color: 'var(--cat-src-news)' },
  research: { label: 'Analyst, Research & Benchmark Sites', color: 'var(--cat-src-research)' },
  social: { label: 'Social Media', color: 'var(--cat-src-social)' },
  forums: { label: 'Community & Q&A Forums', color: 'var(--cat-src-forums)' },
  video: { label: 'Video & Streaming Platforms', color: 'var(--cat-src-video)' },
  blogs: { label: 'Independent Blogs & Listicles', color: 'var(--cat-src-blogs)' },
  docs: { label: 'Documentation, APIs & Dev Hubs', color: 'var(--cat-src-docs)' },
  institutional: {
    label: 'Institutional, Edu, Gov & Reference',
    color: 'var(--cat-src-institutional)',
  },
} as const

export type DomainCategory = keyof typeof DOMAIN_CATEGORIES

export function isDomainCategory(value: string): value is DomainCategory {
  return Object.hasOwn(DOMAIN_CATEGORIES, value)
}

export interface CitedDomain {
  domain: string
  /** Citations of this domain in answers that name you. */
  citations: number
  /** Null while the backend is still classifying it. */
  category: DomainCategory | null
}

export interface CategoryRow {
  category: DomainCategory
  citations: number
  /** Share of all classified citations, 0-100, whole number. */
  share: number
  /** Most-cited first. */
  domains: CitedDomain[]
}

export interface DomainAnalysis {
  /** Biggest category first. */
  categories: CategoryRow[]
  /** Domains still being classified. */
  pending: number
  /** Distinct classified domains. */
  domainCount: number
  /** Citations across every classified domain. */
  total: number
}

/** Group cited domains by category, biggest first; ones still classifying are counted as pending. */
export function domainAnalysis(domains: CitedDomain[]): DomainAnalysis {
  const groups = new Map<DomainCategory, CitedDomain[]>()
  let pending = 0
  for (const d of domains) {
    if (d.category === null) {
      pending += 1
      continue
    }
    groups.set(d.category, [...(groups.get(d.category) ?? []), d])
  }
  const total = [...groups.values()].flat().reduce((sum, d) => sum + d.citations, 0)
  const categories = [...groups.entries()]
    .map(([category, list]) => {
      const citations = list.reduce((sum, d) => sum + d.citations, 0)
      return {
        category,
        citations,
        share: total > 0 ? Math.round((citations / total) * 100) : 0,
        domains: [...list].sort((a, b) => b.citations - a.citations),
      }
    })
    .sort((a, b) => b.citations - a.citations)
  return { categories, pending, domainCount: domains.length - pending, total }
}
