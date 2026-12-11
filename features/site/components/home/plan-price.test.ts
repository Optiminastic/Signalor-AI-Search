import { describe, expect, it } from 'vitest'

import { AGENCY_PLANS, PLANS } from '@/features/site/components/pricing/plans'

import { planAction, planPriceLabel } from './plan-price'

describe('planPriceLabel', () => {
  it('formats a monthly GBP price', () => {
    expect(planPriceLabel({ price: 79.99 })).toBe('£79.99')
  })

  it('shows Custom for a plan without a price', () => {
    expect(planPriceLabel({ price: null })).toBe('Custom')
  })
})

describe('planAction', () => {
  it('sends a buyable plan to the pricing page to check out', () => {
    expect(planAction({ cta: 'checkout' })).toEqual({ label: 'Get started', href: '/pricing' })
    expect(planAction({ cta: 'checkout', ctaLabel: 'Buy now' })).toEqual({
      label: 'Buy now',
      href: '/pricing',
    })
  })

  it('sends a sales-led plan to contact sales', () => {
    expect(planAction({ cta: 'contact', ctaLabel: 'Contact sales' })).toEqual({
      label: 'Contact sales',
      href: '/contact-sales',
    })
  })

  it('gives a plan that is not sold yet no link', () => {
    expect(planAction({ cta: 'contact', comingSoon: true })).toEqual({ label: 'Coming soon' })
  })

  it('covers every plan the pricing page sells', () => {
    for (const plan of [...PLANS, ...AGENCY_PLANS]) {
      expect(planPriceLabel(plan)).toMatch(/^(£\d+\.\d{2}|Custom)$/)
      expect(planAction(plan).label.length).toBeGreaterThan(0)
    }
  })
})
