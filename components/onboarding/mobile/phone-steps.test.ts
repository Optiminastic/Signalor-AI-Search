import { describe, expect, it } from 'vitest'

import { PHONE_STEPS, phoneStep, phoneStepNumber } from './phone-steps'

describe('phone steps', () => {
  it('leaves Google Analytics for the computer, for agencies too', () => {
    expect(PHONE_STEPS).toEqual(['company', 'url', 'profile', 'prompts', 'keywords', 'launch'])
  })

  it('continues a tab saved on the analytics step at the review', () => {
    expect(phoneStep('analytics')).toBe('launch')
    expect(phoneStepNumber('analytics')).toBe(6)
  })

  it('counts from one', () => {
    expect(phoneStepNumber('company')).toBe(1)
    expect(phoneStepNumber('keywords')).toBe(5)
  })
})
