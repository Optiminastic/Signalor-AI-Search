import type { Pool } from 'pg'
import { describe, expect, it, vi } from 'vitest'

import { fillNameFromGoogle, nameFromIdToken } from './google-name'

const token = (claims: object): string =>
  `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`
const fakePool = (): { pool: Pool; query: ReturnType<typeof vi.fn> } => {
  const query = vi.fn().mockResolvedValue({})
  return { pool: { query } as unknown as Pool, query }
}

describe('the name from Google', () => {
  it('reads it, accents included, and survives a broken token', () => {
    expect(nameFromIdToken(token({ name: ' Zoë Shah ' }))).toBe('Zoë Shah')
    expect([nameFromIdToken('nope'), nameFromIdToken('a.b.c'), nameFromIdToken(null)]).toEqual([
      '',
      '',
      '',
    ])
  })

  it('only fills an empty name, and only for Google', async () => {
    const { pool, query } = fakePool()
    await fillNameFromGoogle(pool, {
      providerId: 'credential',
      userId: 'u',
      idToken: token({ name: 'A' }),
    })
    expect(query).not.toHaveBeenCalled()
    await fillNameFromGoogle(pool, {
      providerId: 'google',
      userId: 'u',
      idToken: token({ name: 'A' }),
    })
    expect(query.mock.calls[0]?.[0]).toContain(`COALESCE(name, '') = ''`)
    expect(query.mock.calls[0]?.[1]).toEqual(['A', 'u'])
  })
})
