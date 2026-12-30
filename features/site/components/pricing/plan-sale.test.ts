import { describe, expect, it } from 'vitest'

import { AGENCY_PLANS, PLANS } from '@/features/site/components/pricing/plans'
import { checkoutPlanKey, isOnSale } from '@/features/site/components/pricing/plan-sale'
import { plansFor } from '@/features/site/components/pricing/regional-plans'

const byId = (id: string) => [...PLANS, ...AGENCY_PLANS].find(plan => plan.id === id)!

describe('checkoutPlanKey', () => {
  it('uses the backend plan key, which has an underscore where the page id has a hyphen', () => {
    expect(checkoutPlanKey(byId('plus'))).toBe('plus')
    expect(checkoutPlanKey(byId('agency-basic'))).toBe('agency_basic')
  })
})

describe('isOnSale', () => {
  it('is on sale only in a currency the plan has a product for', () => {
    const availability = { plus: ['INR', 'USD'], agency_basic: ['GBP'] } as const
    expect(isOnSale(byId('plus'), availability)).toBe(true)
    expect(isOnSale(byId('basic'), availability)).toBe(false)
    expect(isOnSale(byId('agency-basic'), availability)).toBe(false) // INR page, GBP product
  })

  it('never charges in a currency other than the one the visitor sees', () => {
    const uk = plansFor('GB', 'brand').find(plan => plan.id === 'plus')!
    expect(uk.currency).toBe('GBP')
    expect(isOnSale(uk, { plus: ['INR', 'USD'] })).toBe(false)
    expect(isOnSale(uk, { plus: ['GBP'] })).toBe(true)
  })

  it('never sells the free or the custom plan', () => {
    const everything = {
      free: ['INR', 'GBP', 'USD'],
      agency_custom: ['INR', 'GBP', 'USD'],
    } as const
    expect(isOnSale(byId('free'), everything)).toBe(false)
    expect(isOnSale(byId('agency-custom'), everything)).toBe(false)
  })

  it('offers a paid plan while the answer is still loading, never a dead button', () => {
    expect(isOnSale(byId('plus'), null)).toBe(true)
    expect(isOnSale(byId('free'), null)).toBe(false)
    expect(isOnSale(byId('agency-custom'), null)).toBe(false)
  })

  it('is off when nothing is on sale', () => {
    expect(isOnSale(byId('max'), {})).toBe(false)
  })
})
