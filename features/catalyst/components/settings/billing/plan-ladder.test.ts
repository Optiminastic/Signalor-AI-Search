import { describe, expect, it } from 'vitest'

import type { PlanOption } from '@/lib/api/plans'

import { listPriceText, planFacts, priceText } from './plan-ladder'

const plan = (over: Partial<PlanOption>): PlanOption => ({
  key: 'basic',
  label: 'Basic',
  priceInr: 2500,
  listPriceInr: null,
  pages: 5,
  prompts: 10,
  cadence: 'biweekly',
  credits: 500,
  freeArticles: 1,
  brands: 1,
  isFree: false,
  contactSales: false,
  ...over,
})

describe('priceText', () => {
  it('groups rupees the Indian way', () => {
    expect(priceText(plan({ priceInr: 250000 }))).toBe('₹2,50,000')
    expect(priceText(plan({ priceInr: 2500 }))).toBe('₹2,500')
  })

  it('says Free and Contact sales in words', () => {
    expect(priceText(plan({ priceInr: 0, isFree: true }))).toBe('Free')
    expect(priceText(plan({ priceInr: null, contactSales: true }))).toBe('Contact sales')
  })
})

describe('listPriceText', () => {
  it('shows a struck price only when it is higher than the price', () => {
    expect(listPriceText(plan({ priceInr: 10000, listPriceInr: 12500 }))).toBe('₹12,500')
    expect(listPriceText(plan({ priceInr: 10000, listPriceInr: 10000 }))).toBeNull()
    expect(listPriceText(plan({ priceInr: 10000, listPriceInr: null }))).toBeNull()
    expect(listPriceText(plan({ priceInr: null, listPriceInr: 5000 }))).toBeNull()
  })
})

describe('planFacts', () => {
  it('lists what the plan includes in plain words', () => {
    expect(planFacts(plan({}))).toEqual([
      '1 brand',
      '5 pages',
      '10 prompts',
      'Analysis every two weeks',
      '500 credits a month',
      '1 free article',
    ])
  })

  it('leaves out limits the catalogue does not state instead of guessing', () => {
    const free = plan({
      pages: 1,
      prompts: null,
      cadence: null,
      credits: null,
      freeArticles: 0,
      priceInr: 0,
    })
    expect(planFacts(free)).toEqual(['1 brand', '1 page'])
  })

  it('writes large numbers and brand counts clearly', () => {
    const facts = planFacts(plan({ pages: 1000, credits: 50000, brands: 5, cadence: 'daily' }))
    expect(facts).toContain('1,000 pages')
    expect(facts).toContain('50,000 credits a month')
    expect(facts).toContain('5 brands')
    expect(facts).toContain('Daily analysis')
  })

  it('has no brand count for a custom plan', () => {
    expect(
      planFacts(
        plan({
          brands: null,
          pages: null,
          prompts: null,
          cadence: null,
          credits: null,
          freeArticles: 0,
        }),
      ),
    ).toEqual([])
  })
})
