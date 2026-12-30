import { describe, expect, it } from 'vitest'

import { planAction, planPriceLabel } from '@/features/site/components/home/plan-price'
import { AGENCY_PLANS, PLANS } from '@/features/site/components/pricing/plans'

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
    expect(plansFor('IN', 'brand')).toBe(PLANS)
    expect(plansFor('IN', 'agency')).toBe(AGENCY_PLANS)
  })

  it('shows the UK the sheet prices in pounds', () => {
    const labels = (['brand', 'agency'] as const).map(a => planPriceLabel(plansFor('GB', a)[0]))
    expect(labels).toEqual(['£79.99', '£67.99'])
  })

  it('shows everyone else the sheet prices in dollars', () => {
    const labels = (['individual', 'brand', 'agency'] as const).map(a =>
      planPriceLabel(plansFor('GLOBAL', a)[0]),
    )
    expect(labels).toEqual(['$29', '$99', '$84'])
  })

  it('has no UK price for Base in the sheet, so the UK sees the dollar price', () => {
    expect(planPriceLabel(plansFor('GB', 'individual')[0])).toBe('$29')
  })
})

describe('entryPlanFor', () => {
  it('is the cheapest paid plan for the audience', () => {
    expect(entryPlanFor('IN', 'brand').id).toBe('basic')
    expect(entryPlanFor('IN', 'agency').id).toBe('agency-basic')
    expect(entryPlanFor('GLOBAL', 'brand').id).toBe('brand')
  })
})

describe('regional plans', () => {
  it('are not for sale yet, so none has a buy link', () => {
    for (const plan of REGIONAL_PLANS) {
      expect(plan.comingSoon).toBe(true)
      expect(planAction(plan).href).toBeUndefined()
    }
  })
})
