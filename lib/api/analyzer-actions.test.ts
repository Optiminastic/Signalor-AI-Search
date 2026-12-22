import { describe, expect, it, vi } from 'vitest'

import { getActions } from '@/lib/api/analyzer'
import * as client from '@/lib/api/client'

vi.mock('@/lib/api/client', async importOriginal => ({
  ...(await importOriginal<typeof client>()),
  apiGet: vi.fn().mockResolvedValue([]),
}))

describe('getActions', () => {
  it('asks for one brand when the active brand is known', async () => {
    await getActions('Me@X.com', 7)
    expect(client.apiGet).toHaveBeenCalledWith('/api/analyzer/actions/', {
      params: { email: 'me@x.com', org_id: '7' },
    })
  })

  it('asks for every own task without a brand', async () => {
    await getActions('me@x.com')
    expect(client.apiGet).toHaveBeenLastCalledWith('/api/analyzer/actions/', {
      params: { email: 'me@x.com' },
    })
  })
})
