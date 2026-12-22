import { describe, expect, it } from 'vitest'

import { otpEmailHtml } from './otp-email-html'

describe('otpEmailHtml', () => {
  const html = otpEmailHtml({ otp: '742357', expiresInMinutes: 10 })

  it('shows the code and the expiry', () => {
    expect(html).toContain('742357')
    expect(html).toContain('10 minutes')
  })

  it('makes the code box select in one tap and says how to copy it', () => {
    expect(html).toContain('user-select:all')
    expect(html).toContain('Tap and hold the code to copy it')
  })

  it('has no link to another page, since email cannot copy on click', () => {
    expect(html).not.toContain('href=')
  })

  it.each(['', '12', '1234567890', '12ab56', '<b>'])('refuses the code %j', bad => {
    expect(() => otpEmailHtml({ otp: bad, expiresInMinutes: 10 })).toThrow()
  })
})
