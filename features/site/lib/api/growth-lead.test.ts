import { describe, expect, it } from 'vitest'

import { growthLeadSchema, type GrowthLeadInput } from './growth-lead'

const VALID: GrowthLeadInput = {
  full_name: 'Jane Cooper',
  email: 'jane@acme.com',
  company_name: 'Acme',
  website: 'acme.com',
  service: 'geo',
  goals: '',
}

function errorFor(input: Partial<GrowthLeadInput>): string | undefined {
  const result = growthLeadSchema.safeParse({ ...VALID, ...input })
  return result.success ? undefined : result.error.issues[0]?.message
}

describe('growthLeadSchema', () => {
  it('accepts a complete lead and trims fields', () => {
    const result = growthLeadSchema.parse({ ...VALID, full_name: '  Jane Cooper  ' })
    expect(result.full_name).toBe('Jane Cooper')
  })

  it.each([
    [{ full_name: 'J' }, 'Enter your full name.'],
    [{ full_name: '12345' }, 'Enter your full name.'],
    [{ full_name: 'Jane www.spam.io' }, 'Use letters only, without links or symbols like < >.'],
    [{ email: '' }, 'Enter your work email.'],
    [{ email: 'jane@acme' }, 'Enter a valid work email, e.g. jane@acme.com.'],
    [{ company_name: '' }, 'Enter your company or brand name.'],
    [{ company_name: '123' }, 'Enter your company or brand name.'],
    [{ website: 'acme' }, 'Enter a valid website URL, e.g. acme.com.'],
    [{ website: 'http://10.0.0.1' }, 'Enter a valid website URL, e.g. acme.com.'],
    [{ goals: 'a https://x.io b https://y.io c https://z.io' }, 'Include at most 2 links.'],
    [{ goals: '<script>alert(1)</script>' }, 'Remove HTML tags from your message.'],
  ])('rejects %j', (input, message) => {
    expect(errorFor(input as Partial<GrowthLeadInput>)).toBe(message)
  })

  it('requires a service', () => {
    expect(errorFor({ service: '' as GrowthLeadInput['service'] })).toBe(
      "Choose what you'd like to improve.",
    )
  })

  it('keeps names with accents and companies with digits', () => {
    expect(errorFor({ full_name: 'Zoë O’Brien-Smith', company_name: '3M' })).toBeUndefined()
  })

  it('allows a lone less-than sign in goals', () => {
    expect(errorFor({ goals: 'We have <10 people and want more leads.' })).toBeUndefined()
  })
})
