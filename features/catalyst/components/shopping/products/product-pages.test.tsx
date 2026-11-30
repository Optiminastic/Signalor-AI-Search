import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ProductAuditResults } from '@/features/catalyst/components/shopping/products/ProductAuditResults'
import { ProductAuditToolbar } from '@/features/catalyst/components/shopping/products/ProductAuditToolbar'
import { SAMPLE_PRODUCT_AUDIT } from '@/features/catalyst/signals/product-audit-sample'
import { productAuditSchema } from '@/lib/api/product-audit'

const NO_GOOGLE = { configured: true, check: null }

describe('Shopping > Product pages', () => {
  it('shows totals, top issues and every product worst first', () => {
    const html = renderToStaticMarkup(
      <ProductAuditResults audit={SAMPLE_PRODUCT_AUDIT} google={NO_GOOGLE} />,
    )
    expect(html).toContain('Ready for AI shopping')
    expect(html).toContain('21 of 38')
    expect(html).toContain('Gift card')
    expect(html).toContain('No Product structured data +1 more')
    expect(html.indexOf('Gift card')).toBeLessThan(html.indexOf('Fell Pro'))
  })

  it('explains an audit that found no products instead of showing zeros', () => {
    const empty = {
      ...SAMPLE_PRODUCT_AUDIT,
      product_count: 0,
      pages: [],
      note: 'No product pages found in the sitemap.',
    }
    const html = renderToStaticMarkup(<ProductAuditResults audit={empty} google={NO_GOOGLE} />)
    expect(html).toContain('No product pages found in the sitemap.')
    expect(html).not.toContain('Ready for AI shopping')
  })

  it('toolbar says when it is running and disables the button', () => {
    const html = renderToStaticMarkup(
      <ProductAuditToolbar audit={null} running onStart={() => undefined} />,
    )
    expect(html).toContain('Auditing your product pages')
    expect(html).toContain('disabled')
  })

  it('parses the backend payload, defaulting optional fields', () => {
    const parsed = productAuditSchema.parse({
      id: 3,
      status: 'done',
      product_count: 1,
      ready_count: 0,
      avg_score: 58,
      pages: [{ url: 'https://b.co/products/a', name: 'A', score: 58, ready: false }],
    })
    expect(parsed.pages[0].issues).toEqual([])
    expect(parsed.top_issues).toEqual([])
  })
})
