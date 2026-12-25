import { afterEach, describe, expect, it, vi } from 'vitest'

import { acceptMemory, addMemory, deleteMemory, listMemories } from '@/lib/api/agent-mode-memory'

function respond(body: unknown, status = 200): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(status === 204 ? null : JSON.stringify(body), { status })),
  )
}

function lastCall(): [string, RequestInit] {
  const mock = vi.mocked(fetch).mock
  return mock.calls[mock.calls.length - 1] as [string, RequestInit]
}

afterEach(() => vi.unstubAllGlobals())

describe('agent memory API', () => {
  it('lists the saved notes in the shape the screens use', async () => {
    respond({
      memories: [{ id: 3, text: 'UK only', source: 'chat', created_at: '2026-12-01T10:00:00Z' }],
      limit: 30,
    })
    await expect(listMemories('acme')).resolves.toEqual({
      limit: 30,
      memories: [
        {
          id: 3,
          text: 'UK only',
          source: 'chat',
          topic: 'preferences',
          evidence: '',
          createdAt: '2026-12-01T10:00:00Z',
        },
      ],
      suggestions: [],
    })
    expect(lastCall()[0]).toContain('programs/acme/memories')
  })

  it('adds a note with a POST', async () => {
    respond({ memories: [], limit: 30 }, 201)
    await addMemory('acme', { text: 'Write in British English', topic: 'voice' })
    const [, init] = lastCall()
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual({
      text: 'Write in British English',
      topic: 'voice',
    })
  })

  it('keeps a suggested note with a POST and reads the new lists', async () => {
    const suggestion = { id: 9, text: 'No exclamation marks', source: 'feedback', created_at: '' }
    respond({ memories: [{ ...suggestion, evidence: 'You rejected a draft.' }], limit: 30 })
    const result = await acceptMemory('acme', 9)
    const [url, init] = lastCall()
    expect(url).toContain('programs/acme/memories/9/accept')
    expect(init.method).toBe('POST')
    expect(result.memories[0]).toMatchObject({ source: 'feedback', topic: 'preferences' })
    expect(result.suggestions).toEqual([])
  })

  it('deletes a note by id and accepts an empty reply', async () => {
    respond(null, 204)
    await expect(deleteMemory('acme', 7)).resolves.toBeUndefined()
    const [url, init] = lastCall()
    expect(url).toContain('programs/acme/memories/7')
    expect(init.method).toBe('DELETE')
  })

  it("passes on the server's reason when a note is refused", async () => {
    respond({ detail: 'That is too short to be a useful note.' }, 400)
    await expect(addMemory('acme', { text: 'hi' })).rejects.toThrow('too short')
  })
})
