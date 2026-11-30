/** Turn the pickup endpoint's answer into the window the forecast uses. Pure. */
import { DEFAULT_PICKUP, type PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import type { Pickup, PickupPart } from '@/lib/api/pickup'

const SOURCE_LABEL: Record<string, string> = {
  live_to_first_crawl: 'time from going live to the first AI crawl',
  answer_recrawl: 'how often answer engines (ChatGPT search, Perplexity) recrawl',
  training_recrawl: 'how often training crawlers (GPTBot, ClaudeBot) recrawl',
  crawl_to_citation: 'time from a crawl to the first citation',
  default: 'a default (not enough data yet)',
}

export function sourceLabel(source: string): string {
  return SOURCE_LABEL[source] ?? source
}

const days = (v: number | null): string => (v === null ? '?' : `${Math.round(v)}d`)

function partText(label: string, part: PickupPart): string {
  return part.source === 'default'
    ? `${label} ${days(part.median)} (default)`
    : `${label} ${days(part.median)}`
}

/** The forecast's pickup window, with what it was measured from. */
export function pickupWindow(p: Pickup | null): PickupWindow {
  if (!p || p.forecast.confidence === 'estimate') return DEFAULT_PICKUP
  return {
    min: p.forecast.min_days,
    max: p.forecast.max_days,
    confidence: p.forecast.confidence,
    detail: `${partText('crawl wait', p.parts.crawl_wait)} + ${partText('citation lag', p.parts.citation_lag)}`,
  }
}

/** "measured from 41 crawls and 12 citations" or why it's still an estimate. */
export function evidenceText(p: Pickup | null): string {
  if (!p) return 'Loading crawler data…'
  if (!p.telemetry)
    return 'No AI crawler data yet. Connect crawler logs or the Next.js tracker to measure this.'
  if (p.forecast.confidence === 'estimate')
    return 'Not enough AI crawler visits yet to measure; using the 14–21 day estimate.'
  const crawls = p.parts.crawl_wait.samples
  const cites = p.parts.citation_lag.samples
  const tail =
    p.forecast.confidence === 'partial'
      ? ' · citation lag is a default until 5 citations follow a crawl'
      : ''
  return `Measured from ${crawls} crawl sample${crawls === 1 ? '' : 's'} and ${cites} citation${cites === 1 ? '' : 's'} in the last ${p.window_days} days${tail}`
}
