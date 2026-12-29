import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { generateSitemap } from './sitemap-generator.service'

const origin = 'https://acme.com'
const page = (path: string, over = {}): Record<string, unknown> => ({
  url: origin + path,
  finalUrl: origin + path,
  status: 200,
  isHtml: true,
  noindex: false,
  canonical: null,
  lastmod: null,
  links: [],
  ...over,
})
const paths = Array.from({ length: 60 }, (_, i) => `/p${i}`)
const options = { onProgress: (): void => {}, shouldStop: (): boolean => false }

/** Answers our two routes; `answer` decides what each opened page says. */
function serve(answer: (path: string) => Record<string, unknown>): string[] {
  const opened: string[] = []
  vi.stubGlobal('fetch', async (path: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as { urls?: string[] }
    if (path.endsWith('/start'))
      return Response.json({
        origin,
        domain: 'acme.com',
        rules: [],
        listed: null,
        listedComplete: true,
      })
    const asked = (body.urls ?? []).map(url => url.slice(origin.length))
    opened.push(...asked)
    return Response.json({ pages: asked.map(answer) })
  })
  return opened
}

describe('generateSitemap', () => {
  beforeEach(() => {
    // The rests between rounds pass at once.
    vi.stubGlobal('setTimeout', (done: () => void) => queueMicrotask(done))
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens every linked page', async () => {
    serve(p => page(p, p === '/' ? { links: paths.map(x => origin + x) } : {}))
    const outcome = await generateSitemap('acme.com', options)
    expect(outcome.ok && outcome.data.pages).toHaveLength(61)
  })

  it('stops asking a site that refuses us, and keeps what it found', async () => {
    const opened = serve(p =>
      p === '/' ? page(p, { links: paths.map(x => origin + x) }) : page(p, { status: 403 }),
    )
    const outcome = await generateSitemap('acme.com', options)
    expect(opened.length).toBeLessThan(30)
    expect(outcome).toMatchObject({ ok: true, data: { stoppedEarly: true } })
  })

  it('explains when no page can be listed', async () => {
    serve(p => page(p, { noindex: true }))
    expect(await generateSitemap('acme.com', options)).toMatchObject({
      ok: false,
      error: expect.stringContaining('noindex'),
    })
  })
})
