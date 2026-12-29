import { describe, expect, it } from 'vitest'

import { countOf } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  biggestGap,
  platformPresence,
  promptSplit,
  resultTotals,
  strongestPlatform,
} from '@/features/catalyst/components/agent-page/prompts/prompt-presence-model'
import type { Platform, PresenceResult, PromptPresence } from '@/lib/api/agent-mode-prompt-presence'

const result = (url: string, mentionsBrand = false): PresenceResult => ({
  url,
  title: '',
  snippet: '',
  community: '',
  position: 1,
  mentionsBrand,
})

interface PromptSeed {
  prompt: string
  /** How many results each platform has. */
  found: Partial<Record<Platform, number>>
  presentOn: Platform[]
}

function results(seed: PromptSeed, platform: Platform): PresenceResult[] {
  const count = seed.found[platform] ?? 0
  return Array.from({ length: count }, (_, index) =>
    result(
      `https://${platform}.test/${String(index)}`,
      index === 0 && seed.presentOn.includes(platform),
    ),
  )
}

const prompt = (seed: PromptSeed): PromptPresence => ({
  prompt: seed.prompt,
  results: {
    reddit: results(seed, 'reddit'),
    linkedin: results(seed, 'linkedin'),
    x: results(seed, 'x'),
    google: results(seed, 'google'),
  },
  subreddits: [],
  brandPresentOn: seed.presentOn,
})

const PROMPTS = [
  prompt({ prompt: 'a', found: { reddit: 3, google: 2 }, presentOn: ['google'] }),
  prompt({ prompt: 'b', found: { reddit: 1, google: 1, x: 2 }, presentOn: ['google', 'x'] }),
  prompt({ prompt: 'c', found: { reddit: 2, x: 1 }, presentOn: [] }),
  prompt({ prompt: 'd', found: {}, presentOn: [] }),
]

describe('platformPresence', () => {
  it('counts, per platform, the prompts discussed there and those with the brand', () => {
    const rows = platformPresence(PROMPTS).map(r => [r.platform, r.discussed, r.present, r.share])
    expect(rows).toEqual([
      ['reddit', 3, 0, 0],
      ['linkedin', 0, 0, 0],
      ['x', 2, 1, 50],
      ['google', 2, 2, 100],
    ])
  })

  it('counts the results found on each platform', () => {
    expect(platformPresence(PROMPTS).map(r => r.results)).toEqual([6, 0, 3, 3])
  })
})

describe('promptSplit', () => {
  it('splits prompts by whether the brand appears anywhere', () => {
    const slices = promptSplit(PROMPTS)
    expect(countOf(slices, 'present')).toBe(2)
    expect(countOf(slices, 'absent')).toBe(2)
  })
})

describe('strongestPlatform and biggestGap', () => {
  it('names the platform with the highest share and the one with the most open prompts', () => {
    const rows = platformPresence(PROMPTS)
    expect(strongestPlatform(rows)?.platform).toBe('google')
    expect(biggestGap(rows)?.platform).toBe('reddit')
  })

  it('names nothing when the brand is nowhere, or when there is no gap', () => {
    expect(strongestPlatform(platformPresence(PROMPTS.slice(2)))).toBeNull()
    const covered = [prompt({ prompt: 'e', found: { google: 1 }, presentOn: ['google'] })]
    expect(biggestGap(platformPresence(covered))).toBeNull()
    expect(biggestGap(platformPresence([]))).toBeNull()
  })
})

describe('resultTotals', () => {
  it('counts every result and the ones that mention the brand', () => {
    expect(resultTotals(PROMPTS)).toEqual({ results: 12, mentions: 3 })
    expect(resultTotals([])).toEqual({ results: 0, mentions: 0 })
  })
})
