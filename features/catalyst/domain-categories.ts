/**
 * "Domain analysis" for the Overview: what kind of sites are cited in AI answers
 * that name your brand. Categories come from the backend, which reads each site's
 * homepage and asks the AI to classify it into one of DOMAIN_CATEGORIES. Pure.
 */
import {
  Activity,
  Building2,
  Code2,
  CreditCard,
  FileText,
  Flag,
  Globe,
  Lightbulb,
  Play,
  ShoppingBag,
  Star,
  Sun,
  Users,
} from '@/lib/icons'

/**
 * The fixed set the backend classifies into; keep in sync with ranking-be. Each category
 * keeps its own colour wherever it appears (colour follows the category, not its rank).
 */
export const DOMAIN_CATEGORIES = {
  technology: { label: 'Technology', icon: Code2, color: '#3b9ae0' },
  business: { label: 'Business', icon: Building2, color: '#8b7cf6' },
  education: { label: 'Education', icon: Lightbulb, color: '#f59e42' },
  news: { label: 'News & media', icon: FileText, color: '#e5604d' },
  reviews: { label: 'Reviews', icon: Star, color: '#eab308' },
  community: { label: 'Community', icon: Users, color: '#2fbe7e' },
  health: { label: 'Health', icon: Activity, color: '#ec4899' },
  finance: { label: 'Finance', icon: CreditCard, color: '#14b8a6' },
  ecommerce: { label: 'E-commerce', icon: ShoppingBag, color: '#f97316' },
  government: { label: 'Government', icon: Flag, color: '#64748b' },
  agriculture: { label: 'Agriculture', icon: Sun, color: '#84cc16' },
  entertainment: { label: 'Entertainment', icon: Play, color: '#a855f7' },
  other: { label: 'Other', icon: Globe, color: '#a1a1aa' },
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
}

/** Group cited domains by category, biggest first; unclassified ones are counted as pending. */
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
  return { categories, pending, domainCount: domains.length - pending }
}
