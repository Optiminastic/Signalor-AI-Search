/** Sample Shopping > Product pages audit for design previews (NEXT_PUBLIC_OVERVIEW_DEMO). */
import type { ProductAudit, ProductIssue } from '@/lib/api/product-audit'

const DEDUCTIONS: Record<string, number> = {
  no_availability: 8,
  no_identifier: 4,
  thin_description: 10,
  duplicate_description: 6,
  no_schema: 30,
  no_rating: 3,
}

const issue = (code: string, label: string, fix: string): ProductIssue => ({
  code,
  label,
  fix,
  deduction: DEDUCTIONS[code] ?? 0,
})

const NO_AVAILABILITY = issue(
  'no_availability',
  'No availability',
  'Add offers.availability (InStock, OutOfStock, PreOrder).',
)
const NO_IDENTIFIER = issue(
  'no_identifier',
  'No SKU or GTIN',
  'Add sku, and gtin13 (EAN) or mpn when you have one.',
)
const THIN = issue(
  'thin_description',
  'Thin description',
  'Write a description of at least 200 characters: what it is, who it’s for, key specs.',
)
const DUPLICATE = issue(
  'duplicate_description',
  'Description copied on another product',
  'Give each product its own description.',
)
const NO_SCHEMA = issue(
  'no_schema',
  'No Product structured data',
  'Add Product JSON-LD with name, image, description and offers.',
)
const NO_RATING = issue(
  'no_rating',
  'No rating or reviews',
  'Add aggregateRating or review when the product has reviews.',
)

export const SAMPLE_PRODUCT_AUDIT: ProductAudit = {
  id: 1,
  status: 'done',
  note: '',
  error: '',
  started_at: '2026-11-30T09:10:00Z',
  finished_at: '2026-11-30T09:12:41Z',
  product_count: 38,
  ready_count: 14,
  avg_score: 71,
  pages_failed: 1,
  missing_schema: 6,
  top_issues: [
    { ...NO_AVAILABILITY, count: 21 },
    { ...NO_IDENTIFIER, count: 19 },
    { ...THIN, count: 12 },
    { ...NO_RATING, count: 11 },
    { ...NO_SCHEMA, count: 6 },
    { ...DUPLICATE, count: 4 },
  ],
  duplicates: [
    [
      'https://brand.co.uk/products/trail-runner-blue',
      'https://brand.co.uk/products/trail-runner-black',
    ],
  ],
  pages: [
    {
      url: 'https://brand.co.uk/products/gift-card',
      name: 'Gift card',
      score: 28,
      ready: false,
      price: '',
      currency: '',
      availability: '',
      issues: [NO_SCHEMA, THIN],
    },
    {
      url: 'https://brand.co.uk/products/trail-runner-black',
      name: 'Trail Runner, black',
      score: 66,
      ready: false,
      price: '89.00',
      currency: 'GBP',
      availability: '',
      issues: [NO_AVAILABILITY, THIN, DUPLICATE, NO_IDENTIFIER],
    },
    {
      url: 'https://brand.co.uk/products/road-racer',
      name: 'Road Racer',
      score: 85,
      ready: true,
      price: '120.00',
      currency: 'GBP',
      availability: 'InStock',
      issues: [NO_IDENTIFIER, NO_RATING],
    },
    {
      url: 'https://brand.co.uk/products/fell-pro',
      name: 'Fell Pro',
      score: 100,
      ready: true,
      price: '135.00',
      currency: 'GBP',
      availability: 'InStock',
      issues: [],
    },
  ],
}
