import { beforeEach, describe, expect, it, vi } from 'vitest'

const publicPost = vi.fn()
const setSessionToken = vi.fn()
const redirect = vi.fn()

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({ redirect: (path: string) => redirect(path) }))
vi.mock('@/features/admin/lib/session', () => ({
  setSessionToken: (...args: unknown[]) => setSessionToken(...args),
  clearSessionToken: vi.fn(),
}))
vi.mock('@/features/admin/lib/api', async importOriginal => ({
  ...(await importOriginal<typeof import('@/features/admin/lib/api')>()),
  publicPost: (...args: unknown[]) => publicPost(...args),
}))

const { googleLoginAction, redeemEmailLinkAction, requestEmailLinkAction } =
  await import('@/features/admin/lib/actions')
const { ApiError } = await import('@/features/admin/lib/api')

describe('googleLoginAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends the Google token to the backend, keeps the session and goes to the console', async () => {
    publicPost.mockResolvedValue({ token: 'console-token', expires_in: 3600 })
    await googleLoginAction('google-token')
    expect(publicPost).toHaveBeenCalledWith('/auth/google/', { credential: 'google-token' })
    expect(setSessionToken).toHaveBeenCalledWith('console-token', 3600)
    expect(redirect).toHaveBeenCalledWith('/')
  })

  it('explains a Google account that is not staff, without signing in', async () => {
    publicPost.mockRejectedValue(new ApiError('no', 401, 'not_staff'))
    const result = await googleLoginAction('google-token')
    expect(result.error).toMatch(/not on the staff team/)
    expect(setSessionToken).not.toHaveBeenCalled()
    expect(redirect).not.toHaveBeenCalled()
  })

  it('points to the password when Google sign-in is unavailable', async () => {
    publicPost.mockRejectedValue(new ApiError('down', 503, 'google_unavailable'))
    expect((await googleLoginAction('google-token')).error).toMatch(/Use your password/)
  })

  it('never calls the backend without a token', async () => {
    expect((await googleLoginAction('')).error).toBeTruthy()
    expect(publicPost).not.toHaveBeenCalled()
  })
})

const form = (fields: Record<string, string>): FormData => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

describe('requestEmailLinkAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('asks the backend for a link and shows the same note for any email', async () => {
    publicPost.mockResolvedValue({ sent: true })
    const result = await requestEmailLinkAction({ error: null }, form({ email: 'a@b.com' }))
    expect(publicPost).toHaveBeenCalledWith('/auth/email-link/', { email: 'a@b.com' })
    expect(result).toEqual({ error: null, sentTo: 'a@b.com' })
  })

  it('needs an email', async () => {
    expect((await requestEmailLinkAction({ error: null }, form({ email: ' ' }))).error).toBeTruthy()
    expect(publicPost).not.toHaveBeenCalled()
  })
})

describe('redeemEmailLinkAction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('signs in with the link token and goes to the console', async () => {
    publicPost.mockResolvedValue({ token: 'console-token', expires_in: 3600 })
    await redeemEmailLinkAction({ error: null }, form({ token: 'link-token' }))
    expect(publicPost).toHaveBeenCalledWith('/auth/email-link/redeem/', { token: 'link-token' })
    expect(setSessionToken).toHaveBeenCalledWith('console-token', 3600)
    expect(redirect).toHaveBeenCalledWith('/')
  })

  it('explains a used or expired link without signing in', async () => {
    publicPost.mockRejectedValue(new ApiError('used', 401, 'link_invalid'))
    const result = await redeemEmailLinkAction({ error: null }, form({ token: 'old' }))
    expect(result.error).toMatch(/expired or was already used/)
    expect(setSessionToken).not.toHaveBeenCalled()
  })
})
