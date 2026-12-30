import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { planPriceLabel } from '@/features/site/components/home/plan-price'
import { plansFor } from '@/features/site/components/pricing/regional-plans'

import { Plans } from '../Plans'

import { AUDIENCES, leadPlanId, LIMITS_BY_PLAN, planSaving } from './plan-data'
import { PlanCard } from './PlanCard'

// The links on the page read the app router, which only exists inside a running app.
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/get',
}))

const BRAND_PLANS = plansFor('IN', 'brand')

describe('planSaving', () => {
  it('works out the saving from the list price', () => {
    expect(BRAND_PLANS.map(planSaving)).toEqual([null, null, 20, 50])
  })
})

describe('leadPlanId', () => {
  it('leads with the popular plan only once it can be bought', () => {
    expect(leadPlanId(BRAND_PLANS)).toBe('free')
    const onSale = BRAND_PLANS.map(plan => ({ ...plan, comingSoon: false }))
    expect(leadPlanId(onSale)).toBe('plus')
  })
})

describe('Plans', () => {
  it('offers every audience and shows the same prices as /pricing', () => {
    const html = renderToStaticMarkup(<Plans />)
    for (const audience of AUDIENCES) expect(html).toContain(audience.label)
    // The server renders the global prices; the browser then switches to the visitor's country.
    for (const plan of plansFor('GLOBAL', AUDIENCES[0].id))
      expect(html).toContain(planPriceLabel(plan))
  })

  it('has a table column for every brand plan', () => {
    for (const plan of BRAND_PLANS) expect(LIMITS_BY_PLAN[plan.id]).toBeDefined()
  })
})

describe('PlanCard', () => {
  it('gives a plan that is not on sale no link', () => {
    for (const plan of BRAND_PLANS) {
      const html = renderToStaticMarkup(<PlanCard plan={plan} lead={false} />)
      expect(html.includes('<a ')).toBe(!plan.comingSoon)
    }
  })
})
