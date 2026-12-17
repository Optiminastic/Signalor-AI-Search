import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  isClientEmail,
  loadClientEmail,
  saveClientEmail,
} from '@/features/catalyst/plan/client-email'

/** The tests run in Node, which has no localStorage: a small in-memory one stands in. */
function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const data = new Map<string, string>()
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: key => void data.delete(key),
  }
}

describe('isClientEmail', () => {
  it('accepts an ordinary address, ignoring spaces around it', () => {
    expect(isClientEmail('client@acme.com')).toBe(true)
    expect(isClientEmail('  client@acme.com ')).toBe(true)
  })

  it('rejects text that is not an address', () => {
    for (const bad of ['', 'client', 'client@', '@acme.com', 'a b@acme.com', 'client@acme']) {
      expect(isClientEmail(bad)).toBe(false)
    }
  })
})

describe('the remembered client email', () => {
  beforeEach(() => vi.stubGlobal('localStorage', memoryStorage()))

  it('is kept per brand', () => {
    saveClientEmail('acme', 'client@acme.com')
    saveClientEmail('globex', 'ceo@globex.com')
    expect(loadClientEmail('acme')).toBe('client@acme.com')
    expect(loadClientEmail('globex')).toBe('ceo@globex.com')
  })

  it('is empty for a brand that has none', () => {
    expect(loadClientEmail('acme')).toBe('')
  })

  it('forgets it when cleared', () => {
    saveClientEmail('acme', 'client@acme.com')
    saveClientEmail('acme', '')
    expect(loadClientEmail('acme')).toBe('')
  })
})

describe('when storage is blocked', () => {
  it('loads nothing and saving does not throw', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(loadClientEmail('acme')).toBe('')
    expect(() => saveClientEmail('acme', 'client@acme.com')).not.toThrow()
  })
})
