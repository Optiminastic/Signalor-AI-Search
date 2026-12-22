/**
 * AI readiness (GEO Optimizer, via the Site Audit) for Website > Crawlers. Pure: no React.
 */
import { GREEN, NEG, overviewColor, YELLOW } from '@/features/catalyst/constants'
import type { Kpi } from '@/hooks/useOverviewKpis'
import type { AiBot, AiReadiness } from '@/lib/api/siteAuditGeo'

/** The AI readiness tile's place in the Overview's KPI strip (its accent colour). */
const READINESS_INDEX = 5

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

export type BotAccess = 'ok' | 'redirect' | 'challenge' | 'blocked'

export const BOT_ACCESS: Record<BotAccess, { label: string; color: string; hint: string }> = {
  ok: { label: 'Gets the page', color: GREEN, hint: 'The bot was let in and got the page.' },
  redirect: {
    label: 'Redirected',
    color: YELLOW,
    hint: 'The page sent the bot to another address, so this check did not see what it finally got. The next Site Audit checks the address it lands on.',
  },
  challenge: {
    label: 'Bot challenge',
    color: YELLOW,
    hint: 'The bot got a verification page (e.g. Cloudflare) instead of the content.',
  },
  blocked: { label: 'Blocked', color: NEG, hint: 'The site refused the bot.' },
}

/** What happened when the bot fetched the page as itself. */
export function botAccess(bot: AiBot): BotAccess {
  if (bot.blocked) return 'blocked'
  if (bot.challenge) return 'challenge'
  if (bot.status !== null && bot.status >= 400) return 'blocked'
  if (bot.status !== null && bot.status >= 300) return 'redirect'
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

/**
 * The Overview's AI readiness tile: the latest Site Audit's 0-100 score (the same one
 * Website > Crawlers shows). Empty until a Site Audit has scored the site.
 */
export function readinessKpi(geo: AiReadiness | null, loading: boolean): Kpi {
  const score = loading ? null : (geo?.score ?? null)
  const state: Kpi['state'] = score === null ? 'empty' : 'ready'
  return {
    key: 'readiness',
    label: 'AI readiness',
    help: 'How ready your site is for AI crawlers and answer engines, scored 0 to 100 based on bot access, llms.txt, structured data, content and trust signals from your latest Site Audit.',
    color: overviewColor(READINESS_INDEX),
    value: score,
    previous: null,
    unit: '',
    changeUnit: 'pts',
    comparedWith: 'latest Site Audit',
    state: loading ? 'loading' : state,
  }
}

/** The KPI strip with AI readiness placed just before AI traffic (at the end when there is none). */
export function withReadiness<K extends { key: string }>(kpis: K[], readiness: K): K[] {
  const at = kpis.findIndex(k => k.key === 'traffic')
  if (at === -1) return [...kpis, readiness]
  return [...kpis.slice(0, at), readiness, ...kpis.slice(at)]
}
