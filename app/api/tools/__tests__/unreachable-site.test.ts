import { NextRequest } from 'next/server'
import { describe, expect, it, vi } from 'vitest'

import type * as PublicFetch from '@/features/site/lib/server/public-fetch'

vi.mock('server-only', () => ({}))
// Every outbound fetch fails, as for a mistyped or refused address.
vi.mock('@/features/site/lib/server/public-fetch', async importOriginal => {
  const real = await importOriginal<typeof PublicFetch>()
  return {
    ...real,
    fetchPublic: vi.fn(async (url: string) => ({ ok: false, status: 0, text: '', finalUrl: url })),
  }
})

const post = (body: unknown): NextRequest =>
  new NextRequest('http://localhost/api/tools/x', { method: 'POST', body: JSON.stringify(body) })

// Cloudflare replaces 502 bodies with its own page, so these must not be 5xx.
describe('free tools answer an unreachable site with a readable 422', () => {
  it.each([
    ['ai-crawler-check', () => import('../ai-crawler-check/route')],
    ['llms-txt-generator', () => import('../llms-txt-generator/route')],
    ['schema-validator', () => import('../schema-validator/route')],
  ])('%s', async (_name, load) => {
    const { POST } = await load()
    const res = await POST(post({ url: 'no-such-site-zq81.com' }))
    expect(res.status).toBe(422)
    expect(await res.json()).toMatchObject({ error: expect.stringMatching(/reach|open/i) })
  })
})
