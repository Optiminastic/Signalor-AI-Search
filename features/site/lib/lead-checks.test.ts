import { describe, expect, it } from 'vitest'

import { countLinks, hasHtmlTag, hasLetter, isValidWebsite, looksLikeSpamText } from './lead-checks'

describe('isValidWebsite', () => {
  it.each([
    'acme.com',
    'https://acme.co.uk/path',
    'http://sub.acme.io',
    'my-shop.com',
    'xn--80ak6aa92e.com',
  ])('accepts %s', value => {
    expect(isValidWebsite(value)).toBe(true)
  })

  it.each([
    '',
    'acme',
    'localhost',
    'http://127.0.0.1',
    'ftp://acme.com',
    'acme.c',
    'acme..com',
    '-acme.com',
    'acme-.com',
    'acme.123',
    'acme .com',
  ])('rejects %j', value => {
    expect(isValidWebsite(value)).toBe(false)
  })
})

describe('text checks', () => {
  it('counts links', () => {
    expect(countLinks('see https://a.com and www.b.com')).toBe(2)
    expect(countLinks('plain words')).toBe(0)
  })

  it('needs a letter', () => {
    expect(hasLetter('Zoë')).toBe(true)
    expect(hasLetter('12345')).toBe(false)
  })

  it('flags links and markup in names', () => {
    expect(looksLikeSpamText('Jane Cooper')).toBe(false)
    expect(looksLikeSpamText('Jane https://spam.io')).toBe(true)
    expect(looksLikeSpamText('<b>Jane</b>')).toBe(true)
  })

  it('flags html tags but not a lone less-than sign', () => {
    expect(hasHtmlTag('We have <10 people')).toBe(false)
    expect(hasHtmlTag('Hi <script>x</script>')).toBe(true)
    expect(hasHtmlTag('</a>')).toBe(true)
  })
})
