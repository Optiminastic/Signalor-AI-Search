/** Plain words for the phone dashboard: what a score means and where the brand stands. Pure: no React. */
import type { VisibilityLeader } from '@/lib/api/kpis'

export type Verdict = 'good' | 'okay' | 'weak'

export const VERDICT_WORDS: Record<Verdict, string> = {
  good: 'Good',
  okay: 'Okay',
  weak: 'Needs work',
}

/** What a 0-100 score means. */
export function verdict(score: number): Verdict {
  if (score >= 80) return 'good'
  return score >= 60 ? 'okay' : 'weak'
}

/** What each pillar is about, in words anyone knows. */
const HINTS: Record<string, string> = {
  content_quality: 'Pages that answer real questions',
  offsite: 'Others write about you',
  technical: 'AI can open and read your pages',
  brand: 'AI knows who you are',
  trust: 'Authors, reviews and contact details',
  llm: 'How often AI talks about you',
}

/** The line under a pillar's name; empty for one we have no words for. */
export function pillarHint(key: string): string {
  return HINTS[key] ?? ''
}

/** The lowest score first, as that is where there is most to win; unmeasured ones last. */
export function weakestFirst<T extends { score: number | null }>(pillars: T[]): T[] {
  const rank = (p: T): number => p.score ?? Number.POSITIVE_INFINITY
  return [...pillars].sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)))
}

/**
 * "You lead", or "#2 of 6". Nothing when AI never names the brand, when there is nobody to
 * compare with, or when the first place is shared.
 */
export function standing(leaders: VisibilityLeader[]): { text: string; leads: boolean } | null {
  const own = leaders.find(l => l.is_you)?.visibility
  const others = leaders.filter(l => !l.is_you).map(l => l.visibility ?? 0)
  if (!own || others.length === 0) return null
  const ahead = others.filter(v => v > own).length
  if (ahead > 0) return { text: `#${ahead + 1} of ${leaders.length}`, leads: false }
  return others.includes(own) ? null : { text: 'You lead', leads: true }
}

export const PHONE_TABS = ['score', 'competitors', 'fix'] as const
export type PhoneTab = (typeof PHONE_TABS)[number]

/** The dashboard tab in the address (`?show=fix`); the first one when there is none. */
export function phoneTab(show: string | null): PhoneTab {
  return PHONE_TABS.find(t => t === show) ?? 'score'
}
