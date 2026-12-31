import { describe, expect, it } from 'vitest'

import { authPictureStep } from './auth-picture-panel'

describe('authPictureStep', () => {
  it('follows the sign-up form', () => {
    expect(authPictureStep('account-type', 'sign-up')).toBe('account-type')
    expect(authPictureStep('org-details', 'sign-up')).toBe('org-details')
    expect(authPictureStep('auth-method', 'sign-up')).toBe('create-account')
    expect(authPictureStep('otp-verify', 'sign-up')).toBe('otp-verify')
  })

  it('greets a returning user before the store has caught up', () => {
    expect(authPictureStep('account-type', 'sign-in')).toBe('welcome-back')
    expect(authPictureStep('otp-verify', 'sign-in')).toBe('otp-verify')
  })
})
