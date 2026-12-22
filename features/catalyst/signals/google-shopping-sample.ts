/** Sample Google Shopping check for design previews (NEXT_PUBLIC_OVERVIEW_DEMO), matching SAMPLE_PRODUCT_AUDIT. */
import type { GoogleShopping, ShoppingListing } from '@/lib/api/google-shopping'

const listing = (extra: Partial<ShoppingListing>): ShoppingListing => ({
  state: 'done',
  found: true,
  rank: null,
  price: '',
  currency: 'GBP',
  price_mismatch: false,
  rating: null,
  reviews_count: null,
  shopping_url: '',
  sellers: [],
  cheapest_other: '',
  is_cheapest: null,
  competitors: [],
  error: '',
  ...extra,
})

export const SAMPLE_GOOGLE_SHOPPING: GoogleShopping = {
  configured: true,
  check: {
    status: 'done',
    market: 'GB',
    products_checked: 4,
    found_count: 3,
    undercut_count: 1,
    error: '',
    created_at: '2026-11-30T09:20:00Z',
    finished_at: '2026-11-30T09:26:00Z',
    listings: {
      'https://brand.co.uk/products/gift-card': listing({
        found: false,
        competitors: [
          {
            title: 'Running gift voucher',
            seller: 'RunShop',
            domain: 'runshop.co.uk',
            price: '25.00',
            currency: 'GBP',
          },
          {
            title: 'Sports e-gift card',
            seller: 'Big Sports',
            domain: 'bigsports.com',
            price: '10.00',
            currency: 'GBP',
          },
        ],
      }),
      'https://brand.co.uk/products/trail-runner-black': listing({
        rank: 4,
        price: '95.00',
        price_mismatch: true,
        rating: 4.4,
        reviews_count: 128,
        cheapest_other: '84.99',
        is_cheapest: false,
        sellers: [
          {
            name: 'RunShop',
            domain: 'runshop.co.uk',
            total_price: '84.99',
            shipping: '0',
            currency: 'GBP',
            availability: 'In stock',
          },
          {
            name: 'Big Sports',
            domain: 'bigsports.com',
            total_price: '99.00',
            shipping: '4.99',
            currency: 'GBP',
            availability: 'In stock',
          },
        ],
      }),
      'https://brand.co.uk/products/road-racer': listing({
        rank: 2,
        price: '120.00',
        rating: 4.7,
        reviews_count: 312,
        cheapest_other: '124.00',
        is_cheapest: true,
      }),
      'https://brand.co.uk/products/fell-pro': listing({
        rank: 1,
        price: '135.00',
        cheapest_other: '',
        is_cheapest: null,
      }),
    },
  },
}
