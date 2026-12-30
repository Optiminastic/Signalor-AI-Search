import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/lib/api/client'
import { launchAnalysis, subscriptionGate } from '@/services/onboarding.service'

// Plain functions rather than vi.fn, which reports a caught error as a test failure.
const backend = vi.hoisted(() => ({
  startError: undefined as unknown,
  status: undefined as unknown,
  /** The cached login token has expired: refused until a fresh one is fetched. */
  staleToken: false,
}))

vi.mock('@/lib/api/analyzer', () => ({
  generatePrompts: async () => [],
  startAnalysis: async (): Promise<void> => {
    if (backend.startError) throw backend.startError
  },
}))
vi.mock('@/lib/api/payments', () => ({
  getSubscriptionStatus: async (): Promise<unknown> => {
    if (backend.staleToken) throw new ApiError('Authentication required.', 401)
    if (!backend.status) throw new Error('timed out')
    return backend.status
  },
}))
vi.mock('@/lib/auth-token', () => ({
  getAuthToken: async (): Promise<string> => {
    backend.staleToken = false
    return 'fresh'
  },
}))
vi.mock('@/lib/api/onboarding', () => ({ fetchOnboardingToken: async () => 't' }))
vi.mock('@/lib/auth-client', () => ({ authClient: {}, signIn: {} }))

const INPUT = { url: 'https://northwind.com', email: 'maya@northwind.com' }

beforeEach(() => {
  backend.startError = undefined
  backend.status = undefined
  backend.staleToken = false
})

describe('subscriptionGate', () => {
  it('counts a missing email as no plan', async () => {
    await expect(subscriptionGate('')).resolves.toEqual({ active: false, freeDays: 0 })
  })

  it('reports the plan and account type', async () => {
    backend.status = { is_active: false, account_type: 'agency' }
    await expect(subscriptionGate(INPUT.email)).resolves.toEqual({
      active: false,
      accountType: 'agency',
      freeDays: 0,
    })
  })

  it('checks again with a fresh login token when the old one is refused', async () => {
    backend.staleToken = true
    backend.status = { is_active: false, account_type: 'individual' }
    await expect(subscriptionGate(INPUT.email)).resolves.toMatchObject({ active: false })
  })

  it('counts the free months as access', async () => {
    backend.status = { is_active: false, account_type: 'individual', free_grant_days: 90 }
    await expect(subscriptionGate(INPUT.email)).resolves.toMatchObject({
      active: true,
      freeDays: 90,
    })
  })

  it('lets the launch decide when the check itself fails', async () => {
    await expect(subscriptionGate(INPUT.email)).resolves.toEqual({ active: true, freeDays: 0 })
  })
})

describe('launchAnalysis', () => {
  const refusals: [string, ApiError][] = [
    ['onboarding token', new ApiError('Onboarding token required.', 401, { reason: 'missing' })],
    ['subscription', new ApiError('Active subscription required.', 403, { error: 'x' })],
  ]
  it.each(refusals)('asks for a plan on the %s refusal, in plain words', async (_, error) => {
    backend.startError = error
    const result = await launchAnalysis(INPUT)
    expect(result.needsPlan).toBe(true)
    expect(result.error).not.toContain('token')
  })

  it('keeps other refusals as errors', async () => {
    const others = [
      new ApiError('Subscription limit reached.', 403, { code: 'plan_limit_exceeded' }),
      new ApiError('Not your brand.', 403, {}),
      new ApiError('Authentication required.', 401, { code: 'identity_unverified' }),
    ]
    for (const error of others) {
      backend.startError = error
      const result = await launchAnalysis(INPUT)
      expect(result.needsPlan).toBeUndefined()
      expect(result.error).toBe(error.message)
    }
  })
})
