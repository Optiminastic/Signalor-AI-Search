import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

const { fetchPublic, isPrivateAddress, siteRoot } = await import('./public-fetch')

describe('isPrivateAddress', () => {
  it.each([
    '127.0.0.1',
    '10.1.2.3',
    '172.16.0.1',
    '192.168.1.1',
    '169.254.169.254',
    '100.64.0.1',
    '0.0.0.0',
    '::1',
    'fd00::1',
    'fe80::1',
    '::ffff:127.0.0.1',
  ])('refuses %s', ip => expect(isPrivateAddress(ip)).toBe(true))
  it.each(['8.8.8.8', '104.18.1.1', '2606:4700::1111'])('allows %s', ip =>
    expect(isPrivateAddress(ip)).toBe(false),
  )
})

describe('fetchPublic', () => {
  it('never fetches localhost or a private IP', async () => {
    const spy = vi.spyOn(globalThis, 'fetch')
    for (const url of [
      'http://localhost:8000/',
      'http://169.254.169.254/latest',
      'http://10.0.0.5/',
    ]) {
      expect((await fetchPublic(url)).ok).toBe(false)
    }
    expect(spy).not.toHaveBeenCalled()
    spy.mockRestore()
  })
})

describe('siteRoot', () => {
  it('turns what a visitor types into the site root', () => {
    expect(siteRoot('signalor.ai/pricing')?.toString()).toBe('https://signalor.ai/')
    expect(siteRoot('http://shop.example.com/a?b')?.toString()).toBe('http://shop.example.com/')
  })
  it('rejects things that are not websites', () => {
    expect(siteRoot('')).toBeNull()
    expect(siteRoot('hello')).toBeNull()
  })
})
