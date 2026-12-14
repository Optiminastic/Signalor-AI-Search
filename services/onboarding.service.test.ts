import { beforeEach, describe, expect, it, vi } from 'vitest'

import { suggestPrompts } from '@/services/onboarding.service'

// A plain function rather than vi.fn: the test runner reports an error thrown
// inside a vi.fn as a test failure even when the caller catches it.
const generation = vi.hoisted(() => ({ prompts: [] as string[], fail: false }))

vi.mock('@/lib/api/analyzer', () => ({
  generatePrompts: async (): Promise<string[]> => {
    if (generation.fail) throw new Error('down')
    return generation.prompts
  },
  startAnalysis: async (): Promise<void> => undefined,
}))
vi.mock('@/lib/api/onboarding', () => ({ fetchOnboardingToken: async () => 't' }))
vi.mock('@/lib/auth-client', () => ({ authClient: {}, signIn: {} }))

const INPUT = { brandName: 'signalor', brandUrl: 'https://signalor.ai' }

describe('suggestPrompts', () => {
  beforeEach(() => {
    generation.prompts = []
    generation.fail = false
  })

  it('returns the generated prompts', async () => {
    generation.prompts = ['Which tool tracks AI answers?']
    await expect(suggestPrompts(INPUT)).resolves.toEqual(['Which tool tracks AI answers?'])
  })

  it('returns no prompts, not generic ones, when generation comes back empty', async () => {
    await expect(suggestPrompts(INPUT)).resolves.toEqual([])
  })

  it('returns no prompts when generation fails', async () => {
    generation.fail = true
    await expect(suggestPrompts(INPUT)).resolves.toEqual([])
  })
})
