import { beforeEach, describe, expect, it, vi } from 'vitest'

const callOrder: string[] = []
const post = vi.fn()
const getAuthToken = vi.fn()

vi.mock('./client', () => ({
  apiClient: { post: (...args: unknown[]) => post(...args) },
}))
vi.mock('@/lib/auth-token', () => ({
  getAuthToken: (...args: unknown[]) => getAuthToken(...args),
}))

import { CheckoutSessionError, createCheckoutSession } from './payments'

function httpError(status: number, error?: string): Error {
  return Object.assign(new Error('Request failed'), {
    response: { status, data: error ? { error } : {} },
  })
}

describe('createCheckoutSession', () => {
  beforeEach(() => {
    callOrder.length = 0
    post.mockReset()
    getAuthToken.mockReset()
    getAuthToken.mockImplementation(async () => {
      callOrder.push('token')
      return 'fresh-token'
    })
    post.mockImplementation(async () => {
      callOrder.push('post')
      return { data: { checkout_url: 'https://pay.example/checkout' } }
    })
  })

  it('mints a fresh token before posting, so the token and the email name the same account', async () => {
    const result = await createCheckoutSession('me@example.com', 'starter')

    expect(result.checkout_url).toBe('https://pay.example/checkout')
    expect(getAuthToken).toHaveBeenCalledWith({ fresh: true })
    expect(callOrder).toEqual(['token', 'post'])
  })

  it('tells the customer to reload when the backend says the account does not match', async () => {
    post.mockRejectedValue(httpError(403, 'Cannot start checkout for another account.'))

    const failure = await createCheckoutSession('me@example.com', 'starter').catch(e => e)

    expect(failure).toBeInstanceOf(CheckoutSessionError)
    expect(failure.message).toMatch(/signed in as a different account/i)
    expect(failure.message).toMatch(/reload/i)
  })

  it('still shows the backend message for other failures', async () => {
    post.mockRejectedValue(httpError(400, 'That plan is not available.'))

    const failure = await createCheckoutSession('me@example.com', 'starter').catch(e => e)

    expect(failure.message).toBe('That plan is not available.')
  })
})
