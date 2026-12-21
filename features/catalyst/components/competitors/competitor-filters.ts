import type { Competitor } from '@/features/catalyst/competitors-data'

export type TypeFilter = 'all' | 'direct' | 'indirect'
export type ScoreFilter = 'all' | 'high' | 'mid' | 'low'

export interface CompetitorFilters {
  query: string
  type: TypeFilter
  score: ScoreFilter
}

export const DEFAULT_FILTERS: CompetitorFilters = { query: '', type: 'all', score: 'all' }

export const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All types' },
  { value: 'direct', label: 'Direct' },
  { value: 'indirect', label: 'Indirect' },
]

export const SCORE_OPTIONS: { value: ScoreFilter; label: string }[] = [
  { value: 'all', label: 'All scores' },
  { value: 'high', label: 'Score 50+' },
  { value: 'mid', label: 'Score 20–49' },
  { value: 'low', label: 'Score under 20' },
]

function scoreBand(score: number): ScoreFilter {
  if (score >= 50) return 'high'
  if (score >= 20) return 'mid'
  return 'low'
}

function matches(c: Competitor, f: CompetitorFilters): boolean {
  const q = f.query.trim().toLowerCase()
  if (q && !`${c.name} ${c.domain}`.toLowerCase().includes(q)) return false
  if (f.type !== 'all' && c.relation !== f.type) return false
  return f.score === 'all' || scoreBand(c.score) === f.score
}

/** Cards that pass the toolbar's search and filters. The user's own brand always stays. */
export function filterCompetitors(list: Competitor[], f: CompetitorFilters): Competitor[] {
  return list.filter(c => c.relation === 'mine' || matches(c, f))
}
