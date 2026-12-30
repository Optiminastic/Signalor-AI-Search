import { describe, expect, it } from 'vitest'

import { AGENCY_PLANS, PLANS } from '@/features/site/components/pricing/plans'

import { planAction, planListPriceLabel, planPriceLabel } from './plan-price'

describe('planPriceLabel', () => {
  it('groups rupees the Indian way', () => {
    expect(planPriceLabel({ price: 2_500 })).toBe('₹2,500')
    expect(planPriceLabel({ price: 250_000 })).toBe('₹2,50,000')
  })

  it('says Free for 0 and Custom for a plan without a price', () => {
    expect(planPriceLabel({ price: 0 })).toBe('Free')
    expect(planPriceLabel({ price: null })).toBe('Custom')
  })
})

describe('planListPriceLabel', () => {
  it('shows a struck price only when it is higher than the price', () => {
    expect(planListPriceLabel({ price: 10_000, listPrice: 12_500 })).toBe('₹12,500')
    expect(planListPriceLabel({ price: 10_000, listPrice: 10_000 })).toBeNull()
    expect(planListPriceLabel({ price: 10_000 })).toBeNull()
    expect(planListPriceLabel({ price: null, listPrice: 5_000 })).toBeNull()
  })
})

describe('planAction', () => {
  it('sends a free plan to sign up', () => {
    expect(planAction({ cta: 'signup', ctaLabel: 'Start free' })).toEqual({
      label: 'Start free',
      href: '/sign-up',
    })
    expect(planAction({ cta: 'signup' })).toEqual({ label: 'Get started', href: '/sign-up' })
  })

  it('sends a sales-led plan to contact sales', () => {
    expect(planAction({ cta: 'contact', ctaLabel: 'Contact sales' })).toEqual({
      label: 'Contact sales',
      href: '/contact-sales',
    })
  })

  it('gives a plan that is not sold yet no link', () => {
    expect(planAction({ cta: 'signup', comingSoon: true })).toEqual({ label: 'Coming soon' })
  })
})

describe('the plans on the pricing page', () => {
  const all = [...PLANS, ...AGENCY_PLANS]

  it('has a readable price and a button for every plan', () => {
    for (const plan of all) {
      expect(planPriceLabel(plan)).toMatch(/^(₹[\d,]+|Free|Custom)$/)
      expect(planAction(plan).label.length).toBeGreaterThan(0)
    }
  })

  it('never links a plan that is not sold yet', () => {
    for (const plan of all.filter(p => p.comingSoon)) {
      expect(planAction(plan).href).toBeUndefined()
    }
  })

  it('has no buy link on a paid plan until it is wired to a payment product', () => {
    const paid = all.filter(p => p.price !== null && p.price > 0)
    for (const plan of paid) {
      expect(plan.comingSoon).toBe(true)
    }
  })

  it('keeps unique ids and a struck price above the real one', () => {
    expect(new Set(all.map(p => p.id)).size).toBe(all.length)
    for (const plan of all) {
      if (plan.listPrice !== undefined) expect(plan.listPrice).toBeGreaterThan(plan.price ?? 0)
    }
  })
})
