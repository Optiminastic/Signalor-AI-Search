import { afterEach, describe, expect, it, vi } from 'vitest'

import { pushDraftToWordpress } from './content-drafts'

vi.mock('@/lib/config', () => ({ config: { apiBaseUrl: 'http://api.test' } }))

afterEach(() => {
  vi.unstubAllGlobals()
})

const DRAFT = {
  id: 7,
  topic: 'boutique hotels near BKC',
  status: 'ready',
  check_passed: true,
  action_id: null,
  created_at: '2026-12-16T09:00:00Z',
  updated_at: '2026-12-16T09:05:00Z',
  markdown: '## TL;DR\n\nStay close.',
}

function serve(body: unknown, status = 200): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('pushDraftToWordpress', () => {
  it('posts to the draft wordpress route and keeps the edit link', async () => {
    const fetchMock = serve({
      ...DRAFT,
      cms_edit_url: 'https://acme.example/wp-admin/post.php?post=42&action=edit',
    })
    const draft = await pushDraftToWordpress('run-slug', 'owner@acme.example', 7)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('/api/analyzer/runs/s/run-slug/content/drafts/7/wordpress/')
    expect(init.method).toBe('POST')
    expect(draft.cms_edit_url).toBe('https://acme.example/wp-admin/post.php?post=42&action=edit')
  })

  it('treats a draft that was never sent as having no edit link', async () => {
    serve(DRAFT)
    const draft = await pushDraftToWordpress('run-slug', 'owner@acme.example', 7)
    expect(draft.cms_edit_url).toBe('')
  })
})
