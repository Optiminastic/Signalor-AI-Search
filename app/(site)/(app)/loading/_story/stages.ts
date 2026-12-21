/**
 * Which part of the analysis story to show: crawling, preparing, scoring, planning.
 * Pure: no React. The Site Audit engine names the tools still running in `phase`
 * ("Running CodoSEO, SiteOne, LibreCrawl, Lighthouse, Prompts"); the legacy pipeline
 * does not, so its stage comes from the progress percentage instead.
 */

export const STAGES = ['crawling', 'preparing', 'scoring', 'planning'] as const
export type Stage = (typeof STAGES)[number]

export interface StageInput {
  status: string
  progress: number
  phase: string
}

const CRAWLERS = /codoseo|siteone|librecrawl|starting the site audit/i
const PREPARING = /prompts|geo/i
const SCORING = /lighthouse|finishing/i
/** Progress where each legacy stage starts (crawl, then prompts, then scoring). */
const LEGACY_PREPARING_AT = 25
const LEGACY_SCORING_AT = 60
const LEGACY_PLANNING_AT = 90

function legacyStage(progress: number): Stage {
  if (progress >= LEGACY_PLANNING_AT) return 'planning'
  if (progress >= LEGACY_SCORING_AT) return 'scoring'
  if (progress >= LEGACY_PREPARING_AT) return 'preparing'
  return 'crawling'
}

/** The stage the run is in right now. */
export function stageFor({ status, progress, phase }: StageInput): Stage {
  if (status === 'complete') return 'planning'
  if (CRAWLERS.test(phase)) return 'crawling'
  if (PREPARING.test(phase)) return 'preparing'
  if (SCORING.test(phase) || status === 'scoring') return 'scoring'
  return legacyStage(progress)
}

/** The further of two stages: the story never steps back when tools finish out of order. */
export function furthest(a: Stage, b: Stage): Stage {
  return STAGES.indexOf(b) > STAGES.indexOf(a) ? b : a
}
