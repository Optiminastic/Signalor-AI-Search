import { describe, expect, it } from 'vitest'

import { COMPANY_LABEL, needsWorkEmail, workEmailMessage } from './account-types'

describe('account types', () => {
  it('lets an individual sign up with any email', () => {
    expect(needsWorkEmail('individual')).toBe(false)
  })

  it('needs a work email for a brand and an agency', () => {
    expect(needsWorkEmail('brand')).toBe(true)
    expect(needsWorkEmail('agency')).toBe(true)
  })

  it('names the company the way each type does', () => {
    expect(COMPANY_LABEL.agency).toBe('Agency')
    expect(COMPANY_LABEL.brand).toBe('Company')
  })

  it('says which account type was refused', () => {
    expect(workEmailMessage('brand')).toMatch(/^Brand accounts require a work email/)
    expect(workEmailMessage('agency')).toMatch(/^Agency accounts require a work email/)
  })
})
