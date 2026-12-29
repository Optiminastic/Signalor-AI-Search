import { beforeEach, describe, expect, it, vi } from 'vitest'

import { subscriptionGate, suggestPrompts } from '@/services/onboarding.service'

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
const subscription = vi.hoisted(() => ({
  status: { is_active: false, free_grant_days: 0 } as Record<string, unknown>,
  fail: false,
}))

vi.mock('@/lib/api/payments', () => ({
  getSubscriptionStatus: async (): Promise<Record<string, unknown>> => {
    if (subscription.fail) throw new Error('down')
    return subscription.status
  },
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

describe('subscriptionGate', () => {
  beforeEach(() => {
    subscription.status = { is_active: false, free_grant_days: 0 }
    subscription.fail = false
  })

  it('stops an account with no plan and no free months', async () => {
    await expect(subscriptionGate('a@b.co')).resolves.toMatchObject({ active: false, freeDays: 0 })
  })

  it('lets a new account through when its first analysis unlocks free months', async () => {
    subscription.status = { is_active: false, free_grant_days: 90 }
    await expect(subscriptionGate('a@b.co')).resolves.toMatchObject({ active: true, freeDays: 90 })
  })

  it('lets a subscriber through', async () => {
    subscription.status = { is_active: true, free_grant_days: 0 }
    await expect(subscriptionGate('a@b.co')).resolves.toMatchObject({ active: true })
  })

  it('does not block launch when the status check fails', async () => {
    subscription.fail = true
    await expect(subscriptionGate('a@b.co')).resolves.toMatchObject({ active: true, freeDays: 0 })
  })
})
