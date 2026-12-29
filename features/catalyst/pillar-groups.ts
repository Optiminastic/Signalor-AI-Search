import type { GeoPillar } from '@/lib/api/geo-pillars'

/**
 * The six pillars people see. The backend scores ten smaller ones; three of the six
 * hold several of them. Points are added up, so the total never changes.
 */
interface GroupDef {
  key: string
  label: string
  parts: string[]
}

export const MAIN_PILLARS: GroupDef[] = [
  {
    key: 'content_quality',
    label: 'Content quality',
    parts: ['content_authority', 'semantic', 'freshness'],
  },
  { key: 'offsite', label: 'Off-site authority', parts: ['third_party', 'multiplatform'] },
  { key: 'technical', label: 'Technical foundation', parts: ['crawlability', 'structured_data'] },
  { key: 'brand', label: 'Brand entity strength', parts: ['brand_entity'] },
  { key: 'trust', label: 'E-E-A-T & trust', parts: ['eeat'] },
  { key: 'llm', label: 'LLM citations & mentions', parts: ['llm_mentions'] },
]

export interface MainPillar {
  key: string
  label: string
  /** 0-100 over the parts we could measure; null when none could be. */
  score: number | null
  /** Why there is no score; empty when there is one. */
  reason: string
  parts: GeoPillar[]
}

function groupScore(parts: GeoPillar[]): number | null {
  const measured = parts.filter(p => p.score !== null)
  const weight = measured.reduce((sum, p) => sum + p.max, 0)
  if (weight === 0) return null
  return measured.reduce((sum, p) => sum + (p.score ?? 0) * p.max, 0) / weight
}

function toMain(key: string, label: string, parts: GeoPillar[]): MainPillar {
  const score = groupScore(parts)
  const reasons = [...new Set(parts.map(p => p.reason).filter(Boolean))]
  return { key, label, score, reason: score === null ? reasons.join(' ') : '', parts }
}

/** The six main pillars in order. One the backend adds later is shown by itself at the end. */
export function mainPillars(pillars: GeoPillar[]): MainPillar[] {
  const byKey = new Map(pillars.map(p => [p.key, p]))
  const known = new Set(MAIN_PILLARS.flatMap(g => g.parts))
  const groups = MAIN_PILLARS.map(g =>
    toMain(
      g.key,
      g.label,
      g.parts.flatMap(k => byKey.get(k) ?? []),
    ),
  ).filter(g => g.parts.length > 0)
  const others = pillars.filter(p => !known.has(p.key)).map(p => toMain(p.key, p.label, [p]))
  return [...groups, ...others]
}
