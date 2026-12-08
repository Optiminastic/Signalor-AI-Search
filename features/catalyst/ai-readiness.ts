/**
 * AI readiness (GEO Optimizer, via the Site Audit) for Website > Crawlers. Pure: no React.
 */
import { GREEN, NEG, YELLOW } from '@/features/catalyst/constants'
import type { AiBot } from '@/lib/api/siteAuditGeo'

/** GEO Optimizer's score parts, in plain words. */
export const PART_LABELS: Record<string, string> = {
  robots: 'robots.txt',
  llms: 'llms.txt',
  schema: 'Structured data',
  meta: 'Meta tags',
  content: 'Content',
  signals: 'Trust signals',
  ai_discovery: 'AI discovery files',
  brand_entity: 'Brand entity',
  google_ai: 'Google AI',
}

export type BotAccess = 'ok' | 'challenge' | 'blocked'

export const BOT_ACCESS: Record<BotAccess, { label: string; color: string }> = {
  ok: { label: 'Gets the page', color: GREEN },
  challenge: { label: 'Bot challenge', color: YELLOW },
  blocked: { label: 'Blocked', color: NEG },
}

/** What happened when the bot fetched the page as itself. */
export function botAccess(bot: AiBot): BotAccess {
  if (bot.blocked) return 'blocked'
  if (bot.challenge) return 'challenge'
  if (bot.status !== null && bot.status >= 400) return 'blocked'
  return 'ok'
}

/** 0-100 score → traffic-light colour, like the other health meters. */
export function readinessColor(score: number): string {
  if (score >= 70) return GREEN
  if (score >= 40) return YELLOW
  return NEG
}

/** A part's points as a 0-100 share of its maximum. */
export function partPercent(points: number, max: number): number {
  return max > 0 ? Math.round((Math.max(0, points) / max) * 100) : 0
}

/** "Add more sameAs links … — https://…": the fix without its trailing doc link. */
export function fixText(recommendation: string): string {
  return recommendation.replace(/\s+[—–-]\s+https?:\/\/\S+$/u, '').trim()
}
