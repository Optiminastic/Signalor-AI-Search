import type { ExploreLink } from '@/features/site/components/tools/keep-exploring'

import type { FeatureCta } from './types'

export const FREE_SCORE: FeatureCta = { label: 'Get my free score', href: '/tools/url-analyzer' }
export const DEMO: FeatureCta = { label: 'Book a demo', href: '/contact-sales' }

export const FEATURE_PATHS = {
  sentiment: '/features/brand-sentiment',
  citationGaps: '/features/citation-gap-analysis',
  searchVolume: '/features/ai-search-volume',
  factCheck: '/features/fact-check',
  sitemapAudit: '/features/sitemap-audit',
} as const

const FEATURE_LINKS: Record<keyof typeof FEATURE_PATHS, ExploreLink> = {
  sentiment: {
    href: FEATURE_PATHS.sentiment,
    title: 'Brand sentiment',
    description: 'See whether AI describes your brand positively, neutrally or negatively.',
  },
  citationGaps: {
    href: FEATURE_PATHS.citationGaps,
    title: 'Citation gaps',
    description: 'Find the sources AI cites for competitors but not for you.',
  },
  searchVolume: {
    href: FEATURE_PATHS.searchVolume,
    title: 'Search demand',
    description: 'See how many people search for the questions you track.',
  },
  factCheck: {
    href: FEATURE_PATHS.factCheck,
    title: 'Fact check',
    description: 'Find and fix what AI gets wrong about your brand.',
  },
  sitemapAudit: {
    href: FEATURE_PATHS.sitemapAudit,
    title: 'Sitemap audit',
    description: 'Check that AI engines can find, open and read your pages.',
  },
}

/** The other feature pages, for a feature page's Related row (three cards). */
export function otherFeatures(current: keyof typeof FEATURE_PATHS): ExploreLink[] {
  return (Object.keys(FEATURE_LINKS) as Array<keyof typeof FEATURE_PATHS>)
    .filter(key => key !== current)
    .slice(0, 3)
    .map(key => FEATURE_LINKS[key])
}

export function featureBreadcrumb(name: string, path: string): FeatureCrumb[] {
  return [
    { name: 'Home', path: '/' },
    { name: 'AI Visibility', path: '/ai-visibility' },
    { name, path },
  ]
}

type FeatureCrumb = { name: string; path: string }
