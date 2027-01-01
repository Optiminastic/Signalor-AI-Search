import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  signIn: vi.fn(),
  staff: vi.fn(),
  redirect: vi.fn(),
  ApiError: class extends Error {},
}))
vi.mock('next/navigation', () => ({ redirect: mocks.redirect }))
vi.mock('@/lib/delete-website-sign-in', () => ({
  deleteWebsiteSignIn: mocks.signIn,
  isStaffPasswordLogin: mocks.staff,
}))
vi.mock('./api', () => ({ api: mocks.api, ApiError: mocks.ApiError }))

import { deleteUserAction, deletionStateAction } from './delete-user-action'

const EMAIL = 'owner@acme.example'

function start(thenGoToList = false): ReturnType<typeof deleteUserAction> {
  const form = new FormData()
  form.set('confirm', EMAIL)
  form.set('reason', 'asked us to')
  return deleteUserAction({ email: EMAIL, thenGoToList }, { error: null }, form)
}

describe('deleting a user', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.signIn.mockResolvedValue(true)
  })

  it('starts the delete, then removes the website sign-in', async () => {
    expect(await start()).toEqual({ error: null, ok: true })
    expect(mocks.api).toHaveBeenCalledWith('/users/owner%40acme.example/delete/', {
      method: 'POST',
      body: { confirm: EMAIL, reason: 'asked us to' },
    })
    expect(mocks.signIn).toHaveBeenCalledWith(EMAIL)
  })

  it('keeps the sign-in when the backend refuses', async () => {
    mocks.api.mockRejectedValue(new mocks.ApiError('Cancel it in Dodo first.'))
    expect(await start()).toEqual({ error: 'Cancel it in Dodo first.' })
    expect(mocks.signIn).not.toHaveBeenCalled()
  })

  it('never touches a staff login', async () => {
    mocks.staff.mockReturnValue(true)
    expect((await start()).error).toContain('staff login')
    expect(mocks.api).not.toHaveBeenCalled()
  })

  it('goes back to the list from the user page', async () => {
    await start(true)
    expect(mocks.redirect).toHaveBeenCalledWith('/users')
  })

  it('reads the state, and says nothing when it can’t be read', async () => {
    mocks.api.mockResolvedValueOnce({ state: 'running', error: '' })
    expect(await deletionStateAction(EMAIL)).toEqual({ state: 'running', error: '' })
    mocks.api.mockRejectedValueOnce(new mocks.ApiError('down'))
    expect(await deletionStateAction(EMAIL)).toBeNull()
  })
})
