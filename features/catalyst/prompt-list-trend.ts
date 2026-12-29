// The numbers behind the Prompts page's diagrams.
//
// Everything counts the newest answer per prompt and engine, as the table's Total row and
// the Overview do. A day on the trend is where things stood at the end of that day: checking
// one prompt again moves that prompt only, instead of making the day look like one answer.

import {
  matchesDateFilter,
  type DateFilter,
} from '@/features/catalyst/components/prompt-tracker/PromptDateFilter'
import { engineLabel } from '@/features/catalyst/engine-logos'
import { currentAnswers } from '@/features/catalyst/prompt-list-filters'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { dayKey, ENGINE_ORDER } from '@/features/catalyst/prompt-trend'

export interface ListPoint {
  /** Local calendar day, `yyyy-mm-dd`, and its midnight in ms. */
  key: string
  time: number
  /** Answers counted that day, those naming you, and those linking to your site. */
  answers: PromptEngineResult[]
  mentions: number
  citations: number
}

export interface EngineShare {
  engine: string
  label: string
  mentions: number
  answers: number
  /** 0 to 100, null when the engine has not answered yet. */
  share: number | null
}

export function sharePct(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0
}

function upTo(results: PromptEngineResult[], day: string): PromptEngineResult[] {
  return results.filter(r => {
    const key = dayKey(r.checkedAt)
    return key !== '' && key <= day
  })
}

function pointAt(prompts: TrackedPrompt[], key: string): ListPoint {
  const answers = prompts.flatMap(p => currentAnswers(upTo(p.results, key)))
  return {
    key,
    time: new Date(`${key}T00:00:00`).getTime(),
    answers,
    mentions: answers.filter(a => a.mentioned).length,
    citations: answers.filter(a => a.brandCited).length,
  }
}

/** One point per day with a check inside the date range, oldest first. */
export function listTrend(prompts: TrackedPrompt[], date: DateFilter): ListPoint[] {
  const days = new Set<string>()
  for (const r of prompts.flatMap(p => p.results)) {
    const inRange = r.snippet && matchesDateFilter(new Date(r.checkedAt).getTime(), date)
    const key = dayKey(r.checkedAt)
    if (key && inRange) days.add(key)
  }
  return [...days].sort((a, b) => a.localeCompare(b)).map(key => pointAt(prompts, key))
}

/** How often each AI engine names you. Every tracked engine is listed, answered or not. */
export function engineShares(prompts: TrackedPrompt[]): EngineShare[] {
  const answers = prompts.flatMap(p => currentAnswers(p.results))
  return ENGINE_ORDER.map(engine => {
    const own = answers.filter(a => a.engine === engine)
    const mentions = own.filter(a => a.mentioned).length
    return {
      engine,
      label: engineLabel(engine),
      mentions,
      answers: own.length,
      share: own.length > 0 ? sharePct(mentions, own.length) : null,
    }
  })
}

export interface ListChange {
  /** Change in AI visibility, in points, and in the two counts. */
  points: number
  mentions: number
  citations: number
  since: number
}

/** The newest check against the one before it; null while there is only one. */
export function listChange(trend: ListPoint[]): ListChange | null {
  const now = trend[trend.length - 1]
  const before = trend[trend.length - 2]
  if (!now || !before) return null
  return {
    points:
      sharePct(now.mentions, now.answers.length) - sharePct(before.mentions, before.answers.length),
    mentions: now.mentions - before.mentions,
    citations: now.citations - before.citations,
    since: before.time,
  }
}
