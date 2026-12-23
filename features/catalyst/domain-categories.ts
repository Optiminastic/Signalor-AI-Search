/**
 * "Domain analysis" for the Overview: what kind of sites are cited in AI answers
 * that name your brand. Categories come from the backend, which reads each site's
 * homepage and asks the AI to classify it into one of DOMAIN_CATEGORIES. Pure.
 */
import {
  Building2,
  Code2,
  FileText,
  Globe2,
  Lightbulb,
  MessageSquare,
  PenLine,
  Store,
  Swords,
  Users,
} from '@/lib/icons'

/**
 * The source types the backend classifies cited sites into; keep in sync with
 * ranking-be. Each keeps its own colour wherever it appears (colour follows the type,
 * never its rank). Colours are theme tokens (`--cat-src-*`, validated per theme in
 * globals.css); `ink` is the text colour that reads on the fill.
 */
export const DOMAIN_CATEGORIES = {
  brand: { label: 'Brand', icon: Building2, color: 'var(--cat-src-brand)', ink: '#ffffff' },
  blogs: {
    label: 'Blogs & personal sites',
    icon: PenLine,
    color: 'var(--cat-src-blogs)',
    ink: '#18181b',
  },
  news: { label: 'News / media', icon: FileText, color: 'var(--cat-src-news)', ink: '#ffffff' },
  social: { label: 'Social media', icon: Users, color: 'var(--cat-src-social)', ink: '#18181b' },
  encyclopedia: {
    label: 'Encyclopedia',
    icon: Globe2,
    color: 'var(--cat-src-encyclopedia)',
    ink: '#18181b',
  },
  education: {
    label: 'Education',
    icon: Lightbulb,
    color: 'var(--cat-src-education)',
    ink: '#ffffff',
  },
  forums: {
    label: 'Forums & Q&A',
    icon: MessageSquare,
    color: 'var(--cat-src-forums)',
    ink: '#ffffff',
  },
  vendors: {
    label: 'Competitors & vendors',
    icon: Swords,
    color: 'var(--cat-src-vendors)',
    ink: '#ffffff',
  },
  marketplaces: {
    label: 'Marketplaces & reviews',
    icon: Store,
    color: 'var(--cat-src-marketplaces)',
    ink: '#ffffff',
  },
  docs: {
    label: 'Documentation & tools',
    icon: Code2,
    color: 'var(--cat-src-docs)',
    ink: '#ffffff',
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
