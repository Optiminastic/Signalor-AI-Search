import type { Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'
import { PLATFORM_ORDER } from '@/features/catalyst/components/agent-page/prompts/platforms'
import { GREEN, YELLOW } from '@/features/catalyst/constants'
import type { Platform, PromptPresence } from '@/lib/api/agent-mode-prompt-presence'

/**
 * The numbers behind the Prompts summary: on which platforms the brand's prompts
 * are discussed, and in how many of those conversations the brand shows up.
 * Pure, so every count is unit tested.
 */

const PERCENT = 100

export interface PlatformPresence {
  platform: Platform
  /** Prompts with at least one result on this platform. */
  discussed: number
  /** Of those, the prompts where the brand appears on this platform. */
  present: number
  /** Results found on this platform across every prompt. */
  results: number
  /** `present` as a whole percent of `discussed`; 0 when nothing was found. */
  share: number
}

function presenceOn(prompts: PromptPresence[], platform: Platform): PlatformPresence {
  const discussed = prompts.filter(prompt => prompt.results[platform].length > 0)
  const present = discussed.filter(prompt => prompt.brandPresentOn.includes(platform)).length
  return {
    platform,
    discussed: discussed.length,
    present,
    results: discussed.reduce((sum, prompt) => sum + prompt.results[platform].length, 0),
    share: discussed.length > 0 ? Math.round((present / discussed.length) * PERCENT) : 0,
  }
}

/** One row per platform, in the tab's display order. */
export function platformPresence(prompts: PromptPresence[]): PlatformPresence[] {
  return PLATFORM_ORDER.map(platform => presenceOn(prompts, platform))
}

/** The checked prompts split by whether the brand appears anywhere for them. */
export function promptSplit(prompts: PromptPresence[]): Slice[] {
  const present = prompts.filter(prompt => prompt.brandPresentOn.length > 0).length
  return [
    { key: 'present', label: 'You appear', count: present, color: GREEN },
    { key: 'absent', label: 'Not mentioned yet', count: prompts.length - present, color: YELLOW },
  ]
}

/** The platform where the brand appears for the largest share of prompts; null when on none. */
export function strongestPlatform(rows: PlatformPresence[]): PlatformPresence | null {
  const shown = rows.filter(row => row.present > 0)
  if (shown.length === 0) return null
  return shown.reduce((top, row) =>
    row.share > top.share || (row.share === top.share && row.present > top.present) ? row : top,
  )
}

/** How many prompts are discussed on a platform without the brand. */
export function gapOf(row: PlatformPresence): number {
  return row.discussed - row.present
}

/** The platform with the most prompts discussed without the brand; null when there is no gap. */
export function biggestGap(rows: PlatformPresence[]): PlatformPresence | null {
  const open = rows.filter(row => gapOf(row) > 0)
  if (open.length === 0) return null
  return open.reduce((top, row) => (gapOf(row) > gapOf(top) ? row : top))
}

export interface ResultTotals {
  results: number
  /** Results whose page already mentions the brand. */
  mentions: number
}

export function resultTotals(prompts: PromptPresence[]): ResultTotals {
  const all = prompts.flatMap(prompt => PLATFORM_ORDER.flatMap(p => prompt.results[p]))
  return { results: all.length, mentions: all.filter(result => result.mentionsBrand).length }
}
