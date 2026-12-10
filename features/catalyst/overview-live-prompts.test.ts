import { describe, expect, it } from 'vitest'

import type { PromptPerformance } from '@/features/catalyst/overview-prompts'
import { livePromptsFirst } from '@/features/catalyst/overview-site-audit'

const perf = (...texts: string[]): PromptPerformance => ({
  engines: ['chatgpt'],
  named: 0,
  prompts: texts.map((prompt, id) => ({
    id,
    prompt,
    visibility: 0,
    avgPosition: null,
    hits: ['none'],
  })),
})
const SNAPSHOT = perf('old prompt from the analysis')

describe('livePromptsFirst', () => {
  it('shows the tracked prompts as they are now, not the analysis snapshot', () => {
    const live = { data: perf('new prompt'), isLoading: false, isError: false }
    expect(livePromptsFirst(live, SNAPSHOT).data.prompts.map(p => p.prompt)).toEqual(['new prompt'])
  })

  it('falls back to the snapshot only when nothing is tracked', () => {
    const none = { data: perf(), isLoading: false, isError: false }
    expect(livePromptsFirst(none, SNAPSHOT).data).toBe(SNAPSHOT)
  })

  it('waits for the live list instead of flashing the snapshot', () => {
    const loading = { data: perf(), isLoading: true, isError: false }
    expect(livePromptsFirst(loading, SNAPSHOT).isLoading).toBe(true)
  })
})
