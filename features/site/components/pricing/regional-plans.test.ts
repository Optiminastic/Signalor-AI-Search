import { describe, expect, it } from 'vitest'

import {
  planAction,
  planListPriceLabel,
  planPriceLabel,
} from '@/features/site/components/home/plan-price'
import { AGENCY_PLANS, BRAND_PLANS, PLANS } from '@/features/site/components/pricing/plans'

import { entryPlanFor, plansFor, REGIONAL_PLANS } from './regional-plans'
import { regionForCountry, regionFromTimezone } from './regions'

describe('regionForCountry', () => {
  it('maps India and the UK to their own prices and every other country to Global', () => {
    expect(regionForCountry('IN')).toBe('IN')
    expect(regionForCountry('gb')).toBe('GB')
    expect(regionForCountry('US')).toBe('GLOBAL')
    expect(regionForCountry('DE')).toBe('GLOBAL')
    expect(regionForCountry(null)).toBe('GLOBAL')
  })
})

describe('regionFromTimezone', () => {
  it('guesses India and the UK from the timezone and nothing else', () => {
    expect(regionFromTimezone('Asia/Kolkata')).toBe('IN')
    expect(regionFromTimezone('Europe/London')).toBe('GB')
    expect(regionFromTimezone('America/New_York')).toBeNull()
    expect(regionFromTimezone(undefined)).toBeNull()
  })
})

describe('plansFor', () => {
  it('shows India the rupee ladder, and agencies their own plans', () => {
    expect(plansFor('IN', 'individual')).toBe(PLANS)
    expect(plansFor('IN', 'brand')).toBe(BRAND_PLANS)
    expect(plansFor('IN', 'agency')).toBe(AGENCY_PLANS)
  })

  it('shows every country the same plans, in the same order', () => {
    const ids = (region: 'IN' | 'GB' | 'GLOBAL', audience: 'brand' | 'agency'): string[] =>
      plansFor(region, audience).map(plan => plan.id)
    for (const region of ['GB', 'GLOBAL'] as const) {
      expect(ids(region, 'brand')).toEqual(['free', 'basic', 'plus', 'brand-max'])
      expect(ids(region, 'agency')).toEqual(['agency-basic', 'agency-plus', 'agency-custom'])
    }
  })

  it('prices the ladder in pounds for the UK and dollars everywhere else', () => {
    const labels = (region: 'GB' | 'GLOBAL'): string[] =>
      plansFor(region, 'individual').map(plan => planPriceLabel(plan))
    expect(labels('GB')).toEqual(['Free', '£23', '£92', '£232'])
    expect(labels('GLOBAL')).toEqual(['Free', '$29', '$115', '$290'])
  })

  it('gives a brand its own Max at ten times the individual price, in every currency', () => {
    const max = (region: 'IN' | 'GB' | 'GLOBAL', audience: 'individual' | 'brand'): string =>
      planPriceLabel(plansFor(region, audience)[3])
    expect([max('IN', 'individual'), max('IN', 'brand')]).toEqual(['₹25,000', '₹2,50,000'])
    expect([max('GB', 'individual'), max('GB', 'brand')]).toEqual(['£232', '£2,320'])
    expect([max('GLOBAL', 'individual'), max('GLOBAL', 'brand')]).toEqual(['$290', '$2,900'])
  })

  it('shares Free, Basic and Plus between an individual and a brand', () => {
    expect(plansFor('IN', 'brand').slice(0, 3)).toEqual(plansFor('IN', 'individual').slice(0, 3))
  })

  it('keeps the struck-through prices for Plus and Max', () => {
    const struck = plansFor('GLOBAL', 'individual').map(plan => planListPriceLabel(plan))
    expect(struck).toEqual([null, null, '$145', '$580'])
  })

  it('prices the agency plans per country and leaves Custom without a price', () => {
    const labels = plansFor('GB', 'agency').map(plan => planPriceLabel(plan))
    expect(labels).toEqual(['£92', '£232', 'Custom'])
  })
})

describe('entryPlanFor', () => {
  it('is the cheapest paid plan for the audience', () => {
    expect(entryPlanFor('IN', 'brand').id).toBe('basic')
    expect(entryPlanFor('GLOBAL', 'brand').id).toBe('basic')
    expect(entryPlanFor('GB', 'agency').id).toBe('agency-basic')
  })
})

describe('regional plans', () => {
  it('send the free plan to sign up and every paid plan to checkout once it is on sale', () => {
    for (const plan of REGIONAL_PLANS) {
      const paid = plan.price !== null && plan.price > 0
      expect(planAction(plan, paid).checkout === true).toBe(paid)
      if (!paid) expect(planAction(plan).href).toBeDefined()
    }
  })

  it('never show a rupee price outside India', () => {
    expect(REGIONAL_PLANS.every(plan => plan.currency !== 'INR')).toBe(true)
  })
})
