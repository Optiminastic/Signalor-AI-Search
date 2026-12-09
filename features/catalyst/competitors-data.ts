import { BRAND } from '@/features/catalyst/constants'

/** `unclassified`: the analysis did not say whether the rival is direct or indirect. */
export type Relation = 'mine' | 'direct' | 'indirect' | 'unclassified'

/** UI shape a CompetitorCard renders — adapted from the API by `useCompetitors`. */
export interface Competitor {
  /** Backend Competitor id; absent for the user's own brand card. */
  id?: number
  name: string
  initial: string
  color: string
  domain: string
  score: number
  relation: Relation
  positioning: string
}

export const RELATION_META: Record<Relation, { label: string; color: string }> = {
  mine: { label: 'My brand', color: BRAND },
  direct: { label: 'Direct competitors', color: '#D97706' },
  indirect: { label: 'Indirect competitors', color: 'var(--cat-ink-2)' },
  unclassified: { label: 'Competitor', color: 'var(--cat-ink-2)' },
}

/** Bare domain from a URL (no protocol, path or www). */
export function domainOf(url: string): string {
  return url
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/^www\./, '')
}

/**
 * Backend tier string → card relation (tier 1 = direct, any other tier indirect).
 * No tier means nobody classified the rival, so it is not labelled "indirect".
 */
export function relationFor(tier: string): Relation {
  if (!tier.trim()) return 'unclassified'
  return tier.includes('1') ? 'direct' : 'indirect'
}
