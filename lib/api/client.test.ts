import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiPost, apiPostFormForBlob } from '@/lib/api/client'
import { getAuthToken } from '@/lib/auth-token'
import { getViewAsOwner } from '@/lib/view-as'

vi.mock('@/lib/auth-token', () => ({ getAuthToken: vi.fn() }))
vi.mock('@/lib/view-as', () => ({
  getViewAsOwner: vi.fn(() => null),
  asOwner: <T>(cfg: T): T => cfg,
  VIEW_AS_HEADER: 'X-View-As-Owner',
}))
vi.mock('@/lib/config', () => ({ config: { apiBaseUrl: 'http://api.test' } }))

function serve(): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function sentHeaders(fetchMock: ReturnType<typeof vi.fn>): Record<string, string> {
  const init = fetchMock.mock.calls[0]?.[1] as RequestInit
  return init.headers as Record<string, string>
}

describe('api client login token', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(getAuthToken).mockReset()
    vi.mocked(getViewAsOwner).mockReturnValue(null)
  })

  it('sends the signed-in user’s token on ordinary calls', async () => {
    vi.mocked(getAuthToken).mockResolvedValue('tok')
    const fetchMock = serve()
    await apiPost('/api/x/', { domain: 'a.com' })
    expect(sentHeaders(fetchMock).Authorization).toBe('Bearer tok')
  })

  it('sends no Authorization header when signed out', async () => {
    vi.mocked(getAuthToken).mockResolvedValue(null)
    const fetchMock = serve()
    await apiPost('/api/x/')
    expect(sentHeaders(fetchMock).Authorization).toBeUndefined()
  })

  it('still sends the view-as header while staff view a customer', async () => {
    vi.mocked(getAuthToken).mockResolvedValue('tok')
    vi.mocked(getViewAsOwner).mockReturnValue('owner@acme.com')
    const fetchMock = serve()
    await apiPost('/api/x/')
    const headers = sentHeaders(fetchMock)
    expect(headers.Authorization).toBe('Bearer tok')
    expect(headers['X-View-As-Owner']).toBe('owner@acme.com')
  })
})

describe('api client form uploads', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.mocked(getAuthToken).mockReset()
  })

  it('sends a form as multipart, without forcing a JSON content type', async () => {
    vi.mocked(getAuthToken).mockResolvedValue('tok')
    const fetchMock = serve()
    const form = new FormData()
    form.append('file', new Blob(['x']), 'a.xlsx')
    await apiPostFormForBlob('/api/up/', form)
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(init.body).toBe(form)
    expect(sentHeaders(fetchMock)['Content-Type']).toBeUndefined()
    expect(sentHeaders(fetchMock).Authorization).toBe('Bearer tok')
  })

  it('returns the response as a file', async () => {
    vi.mocked(getAuthToken).mockResolvedValue(null)
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('sheet-bytes', { status: 200 })),
    )
    const blob = await apiPostFormForBlob('/api/up/', new FormData())
    expect(await blob.text()).toBe('sheet-bytes')
  })

  it('still sends JSON for ordinary calls', async () => {
    vi.mocked(getAuthToken).mockResolvedValue(null)
    const fetchMock = serve()
    await apiPost('/api/x/', { a: 1 })
    expect(sentHeaders(fetchMock)['Content-Type']).toBe('application/json')
  })
})
