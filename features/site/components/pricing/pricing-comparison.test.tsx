import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { PricingComparison } from '@/features/site/components/pricing/pricing-comparison'
import { featureSectionsFor } from '@/features/site/components/pricing/plan-features'
import { PLANS, AGENCY_PLANS } from '@/features/site/components/pricing/plans'

const brand = (): string =>
  renderToStaticMarkup(<PricingComparison plans={PLANS} sections={featureSectionsFor('brand')} />)

describe('PricingComparison', () => {
  it('names every plan and its price in the header', () => {
    const html = brand()
    for (const name of ['Free', 'Basic', 'Plus', 'Max']) expect(html).toContain(`>${name}<`)
    expect(html).toContain('₹2,500')
    expect(html).toContain('₹25,000')
  })

  it('writes one table row for every feature and a heading for every group', () => {
    const html = brand()
    const sections = featureSectionsFor('brand')
    for (const section of sections) {
      expect(html).toContain(section.title)
      for (const row of section.rows) expect(html).toContain(row.label)
    }
  })

  it('says in words what each mark means, not only with an icon', () => {
    const html = brand()
    expect(html).toContain('Included')
    expect(html).toContain('Preview')
    expect(html).toContain('Starts on a paid plan')
  })

  it('shows the agency plans with their own columns and no preview legend', () => {
    const html = renderToStaticMarkup(
      <PricingComparison plans={AGENCY_PLANS} sections={featureSectionsFor('agency')} />,
    )
    expect(html).toContain('Agency Basic')
    expect(html).toContain('Client brands')
    expect(html).not.toContain('Starts on a paid plan')
  })
})
