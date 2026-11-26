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

/** The fixed set the backend classifies into; keep in sync with ranking-be. */
export const DOMAIN_CATEGORIES = {
  technology: { label: 'Technology', icon: Code2 },
  business: { label: 'Business', icon: Building2 },
  education: { label: 'Education', icon: Lightbulb },
  news: { label: 'News & media', icon: FileText },
  reviews: { label: 'Reviews', icon: Star },
  community: { label: 'Community', icon: Users },
  health: { label: 'Health', icon: Activity },
  finance: { label: 'Finance', icon: CreditCard },
  ecommerce: { label: 'E-commerce', icon: ShoppingBag },
  government: { label: 'Government', icon: Flag },
  agriculture: { label: 'Agriculture', icon: Sun },
  entertainment: { label: 'Entertainment', icon: Play },
  other: { label: 'Other', icon: Globe },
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
