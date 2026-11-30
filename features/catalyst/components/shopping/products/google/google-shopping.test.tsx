import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GoogleShoppingSection } from '@/features/catalyst/components/shopping/products/google/GoogleShoppingSection'
import { ProductAuditResults } from '@/features/catalyst/components/shopping/products/ProductAuditResults'
import { SAMPLE_GOOGLE_SHOPPING } from '@/features/catalyst/signals/google-shopping-sample'
import {
  cheapestLabel,
  googleSummaryCell,
  listingLabel,
  money,
} from '@/features/catalyst/signals/google-shopping-view-model'
import { SAMPLE_PRODUCT_AUDIT } from '@/features/catalyst/signals/product-audit-sample'
import {
  googleShoppingSchema,
  type ShoppingCheck,
  type ShoppingListing,
} from '@/lib/api/google-shopping'

const check = SAMPLE_GOOGLE_SHOPPING.check as ShoppingCheck
const at = (path: string): ShoppingListing =>
  check.listings[`https://brand.co.uk/products/${path}`] as ShoppingListing

describe('Google Shopping view model', () => {
  it('labels found, not found, waiting and failed listings', () => {
    expect(listingLabel(at('road-racer'))).toBe('#2 · £120.00')
    expect(listingLabel(at('gift-card'))).toBe('Not found')
    expect(listingLabel({ ...at('road-racer'), state: 'searching', found: null })).toBe('Checking…')
    expect(listingLabel({ ...at('road-racer'), state: 'expired', found: null })).toBe(
      'Couldn’t check',
    )
    expect(listingLabel(undefined)).toBe('-')
  })

  it('says whether you are cheapest or undercut', () => {
    expect(cheapestLabel(at('trail-runner-black'))).toEqual({
      text: '£84.99 (undercut)',
      tone: 'bad',
    })
    expect(cheapestLabel(at('road-racer'))).toEqual({
      text: '£124.00 (cheapest)',
      tone: 'good',
    })
    expect(cheapestLabel(at('fell-pro')).text).toBe('No other sellers')
    expect(cheapestLabel(at('gift-card')).text).toBe('-')
  })

  it('formats money only with a real currency code', () => {
    expect(money('9.5', 'GBP')).toBe('£9.50')
    expect(money('9.5', 'Currency-x')).toBe('9.50')
    expect(money('', 'GBP')).toBe('-')
  })

  it('summary cell shows coverage, running and failed states', () => {
    expect(googleSummaryCell(check)).toMatchObject({
      value: '3/4',
      footer: '1 undercut by another seller',
    })
    expect(googleSummaryCell({ ...check, status: 'running' }).footer).toBe('checking now')
    expect(
      googleSummaryCell({ ...check, status: 'failed', error: 'No product could be checked.' })
        .value,
    ).toBe('-')
  })
})

describe('Google Shopping on Product pages', () => {
  it('adds the columns and coverage cell once a check exists', () => {
    const html = renderToStaticMarkup(
      <ProductAuditResults audit={SAMPLE_PRODUCT_AUDIT} google={SAMPLE_GOOGLE_SHOPPING} />,
    )
    expect(html).toContain('In Google Shopping')
    expect(html).toContain('Cheapest other')
    expect(html).toContain('Price differs from page')
    const none = renderToStaticMarkup(
      <ProductAuditResults
        audit={SAMPLE_PRODUCT_AUDIT}
        google={{ configured: true, check: null }}
      />,
    )
    expect(none).not.toContain('Cheapest other')
  })

  it('drawer shows other sellers when listed and who shows up instead when not', () => {
    const listed = renderToStaticMarkup(
      <GoogleShoppingSection listing={at('trail-runner-black')} />,
    )
    expect(listed).toContain('Other sellers of this product')
    expect(listed).toContain('RunShop')
    expect(listed).toContain('Merchant Center can reject')
    const missing = renderToStaticMarkup(<GoogleShoppingSection listing={at('gift-card')} />)
    expect(missing).toContain('Showing up instead')
    expect(missing).toContain('Running gift voucher')
  })

  it('parses the backend block, defaulting optional fields', () => {
    const parsed = googleShoppingSchema.parse({
      configured: true,
      check: {
        status: 'running',
        market: 'GB',
        products_checked: 1,
        found_count: 0,
        undercut_count: 0,
        created_at: '2026-11-30T09:00:00Z',
        finished_at: null,
        listings: {
          'https://b.co/p/a': {
            state: 'searching',
            found: null,
            rank: null,
            rating: null,
            reviews_count: null,
            is_cheapest: null,
          },
        },
      },
    })
    expect(parsed.check?.listings['https://b.co/p/a']?.sellers).toEqual([])
  })
})
