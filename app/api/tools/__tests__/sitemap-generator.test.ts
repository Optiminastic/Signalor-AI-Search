import { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type * as PublicFetch from '@/features/site/lib/server/public-fetch'

const web = vi.hoisted(() => ({ pages: {} as Record<string, Record<string, unknown>> }))

vi.mock('server-only', () => ({}))
vi.mock('@/features/site/lib/server/public-fetch', async importOriginal => {
  const real = await importOriginal<typeof PublicFetch>()
  return {
    ...real,
    fetchPublic: vi.fn(async (url: string) => ({
      ok: url in web.pages,
      status: url in web.pages ? 200 : 404,
      text: '',
      finalUrl: url,
      ...web.pages[url],
    })),
  }
})

const post = (body: unknown, ip = '1.1.1.1'): NextRequest =>
  new NextRequest('http://localhost/api/tools/x', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'x-forwarded-for': ip },
  })

describe('sitemap generator routes', () => {
  beforeEach(() => {
    web.pages = {}
  })

  it('starts on the address the site really answers on', async () => {
    web.pages = {
      'https://acme.com/': { finalUrl: 'https://www.acme.com/' },
      'https://www.acme.com/robots.txt': {
        text: 'User-agent: *\nDisallow: /x\nSitemap: /map.xml',
      },
      'https://www.acme.com/map.xml': {
        text: '<urlset><url><loc>https://www.acme.com/a</loc></url></urlset>',
      },
    }
    const { POST } = await import('../sitemap-generator/start/route')
    expect(await (await POST(post({ url: 'acme.com' }))).json()).toEqual({
      origin: 'https://www.acme.com',
      domain: 'www.acme.com',
      rules: [{ allow: false, path: '/x' }],
      listed: ['https://www.acme.com/a'],
      listedComplete: true,
    })
  })

  it('says clearly when the site refuses us', async () => {
    web.pages = { 'https://acme.com/': { ok: false, status: 403 } }
    const { POST } = await import('../sitemap-generator/start/route')
    const res = await POST(post({ url: 'acme.com' }, '2.2.2.2'))
    expect(res.status).toBe(422)
    expect(await res.json()).toMatchObject({ error: expect.stringContaining("doesn't let") })
  })

  it('limits one visitor without touching the others', async () => {
    const { POST } = await import('../sitemap-generator/start/route')
    const statuses: number[] = []
    for (let i = 0; i < 16; i++) statuses.push((await POST(post({ url: '' }, '3.3.3.3'))).status)
    expect(statuses.at(-2)).toBe(400)
    expect(statuses.at(-1)).toBe(429)
    expect((await POST(post({ url: '' }, '4.4.4.4'))).status).toBe(400)
  })

  it('only opens pages of the same site', async () => {
    const { POST } = await import('../sitemap-generator/pages/route')
    const body = { origin: 'https://acme.com', urls: ['https://other.com/'] }
    expect((await POST(post(body))).status).toBe(400)
  })
})
