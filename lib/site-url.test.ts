import { describe, expect, it } from 'vitest'

import { ensureUrlScheme } from './site-url'

describe('ensureUrlScheme', () => {
  it('adds https:// to a bare host', () => {
    expect(ensureUrlScheme('signalor.ai')).toBe('https://signalor.ai')
    expect(ensureUrlScheme('  signalor.ai/pricing ')).toBe('https://signalor.ai/pricing')
  })

  it('leaves an address that already has a scheme', () => {
    expect(ensureUrlScheme('http://signalor.ai')).toBe('http://signalor.ai')
    expect(ensureUrlScheme('HTTPS://signalor.ai')).toBe('HTTPS://signalor.ai')
  })

  it('keeps an empty value empty', () => {
    expect(ensureUrlScheme('')).toBe('')
    expect(ensureUrlScheme('   ')).toBe('')
  })
})
