import { describe, expect, it } from 'vitest'

import { demoLogin, demoOtp, isDemoEmail, parseDemoLogin } from '@/lib/demo-login'

const CONFIG = { email: 'demo@gmail.com', code: '123456' }

describe('parseDemoLogin', () => {
  it('is off unless both the email and a 6-digit code are set', () => {
    expect(parseDemoLogin(undefined, undefined)).toBeNull()
    expect(parseDemoLogin('demo@gmail.com', undefined)).toBeNull()
    expect(parseDemoLogin(undefined, '123456')).toBeNull()
    expect(parseDemoLogin('demo@gmail.com', '12345')).toBeNull()
    expect(parseDemoLogin('demo@gmail.com', 'abcdef')).toBeNull()
  })

  it('reads the pair, ignoring case and spaces in the email', () => {
    expect(parseDemoLogin('  Demo@Gmail.com ', '123456')).toEqual(CONFIG)
  })
})

describe('demoOtp', () => {
  it('gives the fixed code to the demo email only', () => {
    expect(demoOtp('demo@gmail.com', CONFIG)).toBe('123456')
    expect(demoOtp('DEMO@gmail.com', CONFIG)).toBe('123456')
    expect(demoOtp('someone@gmail.com', CONFIG)).toBeUndefined()
  })

  it('leaves every email to the normal random code when demo mode is off', () => {
    expect(demoOtp('demo@gmail.com', null)).toBeUndefined()
  })
})

describe('isDemoEmail', () => {
  it('is true only for the demo email while demo mode is on', () => {
    expect(isDemoEmail('demo@gmail.com', CONFIG)).toBe(true)
    expect(isDemoEmail('other@gmail.com', CONFIG)).toBe(false)
    expect(isDemoEmail('demo@gmail.com', null)).toBe(false)
  })
})

describe('demoLogin', () => {
  it('is off when the environment sets nothing', () => {
    expect(demoLogin({})).toBeNull()
  })
})
