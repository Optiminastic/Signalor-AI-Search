import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { SalesSourcesTable } from '@/features/catalyst/components/shopping/insights/SalesSourcesTable'
import { SalesStrip } from '@/features/catalyst/components/shopping/insights/SalesStrip'
import { TopActionsCard } from '@/features/catalyst/components/shopping/insights/TopActionsCard'
import { SAMPLE_SALES } from '@/features/catalyst/signals/sales-sample'

vi.mock('@/hooks/useBrandPath', () => ({
  useBrandPath: () => (p: string) => `/dashboard/acme/${p}`,
}))

describe('Shopping insights', () => {
  it('the strip runs from visits to reported revenue with the conversion rate', () => {
    const html = renderToStaticMarkup(<SalesStrip sales={SAMPLE_SALES} />)
    for (const label of ['Visits', 'Add to cart', 'Checkouts', 'Orders', 'Revenue'])
      expect(html).toContain(`>${label}<`)
    expect(html).toContain('>£6,942<')
    expect(html).toContain('2.7% of visits')
    expect(html).toContain('>48 of 61 verified<')
  })

  it('revenue reads verified when the store server reported every order, reported when none', () => {
    const all = { ...SAMPLE_SALES, totals: { ...SAMPLE_SALES.totals, verified_orders: 61 } }
    const none = { ...SAMPLE_SALES, totals: { ...SAMPLE_SALES.totals, verified_orders: 0 } }
    expect(renderToStaticMarkup(<SalesStrip sales={all} />)).toContain('>verified<')
    expect(renderToStaticMarkup(<SalesStrip sales={none} />)).toContain('>reported<')
  })

  it('sources show each AI engine and backlink site with orders, conversion and revenue', () => {
    const html = renderToStaticMarkup(<SalesSourcesTable sales={SAMPLE_SALES} />)
    expect(html).toContain('ChatGPT')
    expect(html).toContain('runnersdigest.co.uk')
    expect(html).toContain('>Signalor link<')
    expect(html).toContain('>£2,410<')
    expect(html).toContain('>3.4%<')
  })

  it('the actions that earned sales are ranked by revenue, linking to all actions', () => {
    const html = renderToStaticMarkup(<TopActionsCard sales={SAMPLE_SALES} />)
    expect(html.indexOf('Best trail running shoes')).toBeLessThan(html.indexOf('flat feet'))
    expect(html).toContain('href="/dashboard/acme/visibility?tab=outcomes"')
  })

  it('says when no action has earned an order yet', () => {
    const html = renderToStaticMarkup(
      <TopActionsCard sales={{ ...SAMPLE_SALES, top_actions: [] }} />,
    )
    expect(html).toContain('No orders through a Signalor action yet.')
  })
})
