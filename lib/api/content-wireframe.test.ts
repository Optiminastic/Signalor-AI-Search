import { afterEach, describe, expect, it, vi } from 'vitest'

import { enhanceWireframe } from './content-wireframe'

vi.mock('@/lib/config', () => ({ config: { apiBaseUrl: 'http://api.test' } }))

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('enhanceWireframe', () => {
  it('uploads the file and the account email to the wireframe route', async () => {
    const fetchMock = vi.fn(async () => new Response('bytes', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const file = new File(['x'], 'home.xlsx')
    const blob = await enhanceWireframe('run-slug', ' Owner@Acme.example ', file)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toContain('/api/analyzer/runs/s/run-slug/content/wireframe/')
    const form = init.body as FormData
    expect(form.get('email')).toBe('owner@acme.example')
    expect((form.get('file') as File).name).toBe('home.xlsx')
    expect(await blob.text()).toBe('bytes')
  })

  it('surfaces the backend reason when the sheet cannot be used', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ detail: 'Add a header row.' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    )
    await expect(enhanceWireframe('s', 'a@b.co', new File(['x'], 'a.xlsx'))).rejects.toMatchObject({
      status: 400,
      data: { detail: 'Add a header row.' },
    })
  })
})
