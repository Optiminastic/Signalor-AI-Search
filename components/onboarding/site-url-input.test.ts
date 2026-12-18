import { describe, expect, it } from 'vitest'

import { hasSiteHost, normalizeSiteUrlInput, URL_PREFIX } from './site-url-input'

describe('normalizeSiteUrlInput', () => {
  it('puts the prefix back when the field is cleared or backspaced into it', () => {
    for (const raw of ['', 'h', 'http', 'https:', 'https:/', 'HTTPS:/']) {
      expect(normalizeSiteUrlInput(raw)).toBe(URL_PREFIX)
    }
  })

  it('leaves a normal edit alone', () => {
    expect(normalizeSiteUrlInput('https://signalor.ai')).toBe('https://signalor.ai')
    expect(normalizeSiteUrlInput('http://signalor.ai')).toBe('http://signalor.ai')
  })

  it('adds the prefix to an address pasted without one', () => {
    expect(normalizeSiteUrlInput('signalor.ai')).toBe('https://signalor.ai')
    expect(normalizeSiteUrlInput('www.signalor.ai/pricing')).toBe('https://www.signalor.ai/pricing')
  })

  it('collapses a full address pasted onto the prefix to one scheme', () => {
    expect(normalizeSiteUrlInput('https://https://signalor.ai')).toBe('https://signalor.ai')
    expect(normalizeSiteUrlInput('https://http://signalor.ai')).toBe('http://signalor.ai')
  })

  it('drops leading whitespace', () => {
    expect(normalizeSiteUrlInput('  signalor.ai')).toBe('https://signalor.ai')
  })
})

describe('hasSiteHost', () => {
  it('is false for the bare prefix and blanks', () => {
    expect(hasSiteHost('https://')).toBe(false)
    expect(hasSiteHost('http://  ')).toBe(false)
    expect(hasSiteHost('')).toBe(false)
  })

  it('is true once a host follows', () => {
    expect(hasSiteHost('https://a.co')).toBe(true)
  })
})
