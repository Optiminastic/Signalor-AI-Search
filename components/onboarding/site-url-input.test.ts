import { describe, expect, it } from 'vitest'

import { hasSiteHost, joinSiteUrl, parseSiteUrlInput } from './site-url-input'

describe('parseSiteUrlInput', () => {
  it('keeps the current scheme for plain typing', () => {
    expect(parseSiteUrlInput('signalor.ai')).toEqual({ scheme: 'https://', host: 'signalor.ai' })
    expect(parseSiteUrlInput('signalor.ai', 'http://')).toEqual({
      scheme: 'http://',
      host: 'signalor.ai',
    })
  })

  it('takes the scheme from a pasted full address', () => {
    expect(parseSiteUrlInput('http://signalor.ai/pricing')).toEqual({
      scheme: 'http://',
      host: 'signalor.ai/pricing',
    })
    expect(parseSiteUrlInput('HTTPS://signalor.ai').scheme).toBe('https://')
  })

  it('collapses repeated schemes to the last one', () => {
    expect(parseSiteUrlInput('https://https://signalor.ai').host).toBe('signalor.ai')
    expect(parseSiteUrlInput('https://http://signalor.ai')).toEqual({
      scheme: 'http://',
      host: 'signalor.ai',
    })
  })

  it('drops leading whitespace and allows an empty field', () => {
    expect(parseSiteUrlInput('  signalor.ai').host).toBe('signalor.ai')
    expect(parseSiteUrlInput('').host).toBe('')
  })
})

describe('joinSiteUrl and hasSiteHost', () => {
  it('is empty until something is typed', () => {
    expect(hasSiteHost('')).toBe(false)
    expect(hasSiteHost('   ')).toBe(false)
    expect(joinSiteUrl({ scheme: 'https://', host: '' })).toBe('')
  })

  it('joins the scheme and the trimmed host', () => {
    expect(hasSiteHost('a.co')).toBe(true)
    expect(joinSiteUrl({ scheme: 'https://', host: ' signalor.ai ' })).toBe('https://signalor.ai')
    expect(joinSiteUrl({ scheme: 'http://', host: 'a.co' })).toBe('http://a.co')
  })
})
