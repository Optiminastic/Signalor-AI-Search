import { describe, expect, it, vi } from 'vitest'

import { createAndLaunch } from '@/hooks/useCreateBrand'
import * as orgs from '@/lib/api/organizations'
import * as onboarding from '@/services/onboarding.service'

vi.mock('@/lib/auth-client', () => ({ useSession: vi.fn() }))
vi.mock('@/lib/api/organizations', () => ({ createOrganization: vi.fn() }))
vi.mock('@/services/onboarding.service', () => ({ launchAnalysis: vi.fn() }))

const ORG = { id: 42 } as Awaited<ReturnType<typeof orgs.createOrganization>>

describe('createAndLaunch', () => {
  it('creates the brand, then starts its first analysis on it', async () => {
    vi.mocked(orgs.createOrganization).mockResolvedValue(ORG)
    vi.mocked(onboarding.launchAnalysis).mockResolvedValue({ ok: true })
    await expect(createAndLaunch({ name: ' Ltm ', url: 'ltm.com' }, 'me@x.com')).resolves.toEqual({
      orgId: 42,
    })
    expect(orgs.createOrganization).toHaveBeenCalledWith({
      name: 'Ltm',
      url: 'https://ltm.com',
      email: 'me@x.com',
    })
    expect(onboarding.launchAnalysis).toHaveBeenCalledWith({
      url: 'https://ltm.com',
      email: 'me@x.com',
      orgId: 42,
      brandName: 'Ltm',
    })
  })

  it('says the brand exists when only the analysis failed to start', async () => {
    vi.mocked(orgs.createOrganization).mockResolvedValue(ORG)
    vi.mocked(onboarding.launchAnalysis).mockResolvedValue({ ok: false, error: 'Daily limit' })
    await expect(createAndLaunch({ name: 'Ltm', url: 'ltm.com' }, 'me@x.com')).rejects.toThrow(
      'The brand was created, but its analysis did not start: Daily limit',
    )
  })
})
