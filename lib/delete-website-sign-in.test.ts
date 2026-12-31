import { beforeEach, describe, expect, it, vi } from 'vitest'

const adapter = vi.hoisted(() => ({
  findUserByEmail: vi.fn(),
  deleteSessions: vi.fn(),
  deleteAccounts: vi.fn(),
  deleteUser: vi.fn(),
}))
vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth', () => ({ auth: { $context: Promise.resolve({ internalAdapter: adapter }) } }))
vi.mock('@/lib/env', () => ({ env: { STAFF_PASSWORD_EMAILS: 'viewer@signalor.example' } }))

import { deleteWebsiteSignIn } from './delete-website-sign-in'

describe('deleteWebsiteSignIn', () => {
  beforeEach(() => vi.resetAllMocks())

  it('removes the customer, their linked logins and their sessions', async () => {
    adapter.findUserByEmail.mockResolvedValue({ user: { id: 'u1' } })
    expect(await deleteWebsiteSignIn('Owner@Acme.example')).toBe(true)
    expect(adapter.findUserByEmail).toHaveBeenCalledWith('owner@acme.example')
    for (const call of [adapter.deleteSessions, adapter.deleteAccounts, adapter.deleteUser])
      expect(call).toHaveBeenCalledWith('u1')
  })

  it('never deletes a staff password login', async () => {
    expect(await deleteWebsiteSignIn('Viewer@signalor.example')).toBe(false)
    expect(adapter.findUserByEmail).not.toHaveBeenCalled()
  })

  it('is fine when there is no sign-in left', async () => {
    adapter.findUserByEmail.mockResolvedValue(null)
    expect(await deleteWebsiteSignIn('gone@acme.example')).toBe(true)
    expect(adapter.deleteUser).not.toHaveBeenCalled()
  })

  it('says so when the delete fails', async () => {
    adapter.findUserByEmail.mockResolvedValue({ user: { id: 'u1' } })
    adapter.deleteUser.mockRejectedValue(new Error('down'))
    expect(await deleteWebsiteSignIn('owner@acme.example')).toBe(false)
  })
})
