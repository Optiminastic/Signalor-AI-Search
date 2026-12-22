import { describe, expect, it, vi } from 'vitest'

import * as client from '@/lib/api/client'
import { addCompetitor, removeCompetitor } from '@/lib/api/competitors'

vi.mock('@/lib/api/client', async importOriginal => ({
  ...(await importOriginal<typeof client>()),
  apiPost: vi.fn().mockResolvedValue({ id: 9, name: 'Cosmos', url: 'https://cosmos.so' }),
  apiDelete: vi.fn().mockResolvedValue(undefined),
}))

describe('competitor edits', () => {
  it('adds a competitor to the brand and returns the saved row', async () => {
    const saved = await addCompetitor('abc', { name: 'Cosmos', url: 'cosmos.so' })
    expect(client.apiPost).toHaveBeenCalledWith('/api/analyzer/runs/s/abc/competitors/', {
      name: 'Cosmos',
      url: 'cosmos.so',
    })
    expect(saved).toMatchObject({ id: 9, url: 'https://cosmos.so' })
  })

  it('removes one competitor by id', async () => {
    await removeCompetitor('abc', 9)
    expect(client.apiDelete).toHaveBeenCalledWith('/api/analyzer/runs/s/abc/competitors/9/')
  })
})
