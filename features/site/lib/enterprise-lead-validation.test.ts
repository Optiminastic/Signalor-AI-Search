import { describe, expect, it } from 'vitest'

import { isValidWebsite, validateLead, type LeadFields } from './enterprise-lead-validation'

const VALID: LeadFields = {
  brand_name: 'Acme Inc.',
  website: 'acme.com',
  email: 'ada@acme.com',
  prompts_required: '100',
  brands_count: '',
  current_investment: 'An agency, about £3k a month.',
}

describe('validateLead', () => {
  it('accepts a normal submission', () => {
    expect(validateLead(VALID)).toEqual({})
  })

  it.each([
    ['brand_name', ''],
    ['brand_name', 'a'],
    ['brand_name', 'visit https://spam.example'],
    ['brand_name', '12345'],
    ['brand_name', 'x'.repeat(101)],
    ['website', ''],
    ['website', 'asdf'],
    ['email', ''],
    ['email', 'not-an-email'],
    ['prompts_required', '0'],
    ['prompts_required', '1.5'],
    ['prompts_required', '100001'],
    ['brands_count', '10001'],
    ['current_investment', 'http://a.com and http://b.com'],
    ['current_investment', '<a href="x">x</a>'],
  ] as const)('rejects %s = %j', (field, value) => {
    expect(validateLead({ ...VALID, [field]: value })).toHaveProperty(field)
  })

  it('allows a single link in the investment note', () => {
    expect(validateLead({ ...VALID, current_investment: 'We use https://agency.example' })).toEqual(
      {},
    )
  })
})

describe('isValidWebsite', () => {
  it.each(['acme.com', 'https://acme.co.uk/path', 'http://sub.acme.io'])('accepts %s', value => {
    expect(isValidWebsite(value)).toBe(true)
  })

  it.each(['', 'acme', 'localhost', 'http://127.0.0.1', 'ftp://acme.com'])('rejects %j', value => {
    expect(isValidWebsite(value)).toBe(false)
  })
})
