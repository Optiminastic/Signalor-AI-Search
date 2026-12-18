import { describe, expect, it } from 'vitest'

import { copyCodeUrl, otpEmailHtml } from './otp-email-html'

const SITE = 'https://signalor.ai'

describe('copyCodeUrl', () => {
  it('puts the code in the fragment so it never reaches a server', () => {
    const url = copyCodeUrl(SITE, '742357')
    expect(url).toBe('https://signalor.ai/copy-code#742357')
    expect(new URL(url).search).toBe('')
  })

  it.each(['', '12', '1234567890', '12ab56', '<script>'])('rejects %j', bad => {
    expect(() => copyCodeUrl(SITE, bad)).toThrow()
  })
})

describe('otpEmailHtml', () => {
  const html = otpEmailHtml({
    otp: '742357',
    expiresInMinutes: 10,
    copyUrl: copyCodeUrl(SITE, '742357'),
  })

  it('shows the code, the expiry, and a Copy code button to the copy page', () => {
    expect(html).toContain('742357')
    expect(html).toContain('10 minutes')
    expect(html).toContain('href="https://signalor.ai/copy-code#742357"')
    expect(html).toContain('>Copy code</a>')
  })

  it('makes the code box select in one tap', () => {
    expect(html).toContain('user-select:all')
  })

  it('refuses a non-numeric code', () => {
    expect(() => otpEmailHtml({ otp: '<b>', expiresInMinutes: 10, copyUrl: SITE })).toThrow()
  })
})
