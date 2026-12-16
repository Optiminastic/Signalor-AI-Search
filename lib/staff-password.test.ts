import { describe, expect, it } from 'vitest'

import { isRefusedPasswordRequest, parseStaffEmails } from './staff-password'

const staff = parseStaffEmails(' Signalor@Optiminastic.com , ')

describe('password sign-in is staff-only', () => {
  it('reads the list, ignoring case, spaces and blanks', () => {
    expect([...staff]).toEqual(['signalor@optiminastic.com'])
    expect(parseStaffEmails(undefined).size).toBe(0)
  })

  it('allows the listed email to sign up and sign in with a password', () => {
    const body = { email: 'SIGNALOR@optiminastic.com', password: 'x' }
    expect(isRefusedPasswordRequest('/sign-up/email', body, staff)).toBe(false)
    expect(isRefusedPasswordRequest('/sign-in/email', body, staff)).toBe(false)
  })

  it('refuses every password route for anyone else, or with no email', () => {
    const body = { email: 'customer@acme.com', password: 'x' }
    for (const path of ['/sign-up/email', '/sign-in/email', '/forget-password']) {
      expect(isRefusedPasswordRequest(path, body, staff)).toBe(true)
    }
    expect(isRefusedPasswordRequest('/sign-in/email', {}, staff)).toBe(true)
    expect(isRefusedPasswordRequest('/sign-in/email', body, parseStaffEmails(''))).toBe(true)
  })

  it('leaves code and Google sign-in alone', () => {
    const body = { email: 'customer@acme.com' }
    expect(isRefusedPasswordRequest('/email-otp/send-verification-otp', body, staff)).toBe(false)
    expect(isRefusedPasswordRequest('/sign-in/social', body, staff)).toBe(false)
  })
})
