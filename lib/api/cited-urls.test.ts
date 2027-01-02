import { afterEach, describe, expect, it, vi } from 'vitest'

import { getCitedUrls } from './cited-urls'
import { apiGet } from './client'

vi.mock('./client', () => ({ apiGet: vi.fn() }))
afterEach(() => vi.clearAllMocks())

const HIDDEN = 'Upgrade to see this'

describe('getCitedUrls', () => {
  it('reads a reply whose rows the server hid for an account without a plan', async () => {
    vi.mocked(apiGet).mockResolvedValue({
      days: 30,
      compared: true,
      summary: {
        citations: 1,
        owned: 0,
        competitor: 0,
        third_party: 1,
        pages: { owned: 0, competitor: 0, third_party: 1 },
        urls: 1,
        domains: 1,
      },
      total_rows: 1,
      urls: [
        {
          url: HIDDEN,
          domain: HIDDEN,
          title: HIDDEN,
          kind: HIDDEN,
          citations: 0,
          previous: 0,
          answers: 0,
          status: HIDDEN,
          engines: [HIDDEN],
          prompts: [HIDDEN],
          locked: true,
        },
      ],
    })
    const { urls } = await getCitedUrls('run', 30)
    expect(urls[0]).toMatchObject({ kind: 'third_party', status: null })
  })
})
