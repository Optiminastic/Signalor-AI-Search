import { describe, expect, it } from 'vitest'

import {
  MAX_BRANDS,
  MIN_BRANDS,
  brandsLabel,
  clampBrands,
  perBrandCaption,
} from '@/features/site/lib/brand-quantity'

describe('clampBrands', () => {
  it('keeps a valid whole number', () => {
    expect(clampBrands(2)).toBe(2)
    expect(clampBrands(MAX_BRANDS)).toBe(MAX_BRANDS)
  })

  it('raises anything below the minimum to one brand', () => {
    expect(clampBrands(0)).toBe(MIN_BRANDS)
    expect(clampBrands(-4)).toBe(MIN_BRANDS)
  })

  it('caps anything above the maximum', () => {
    expect(clampBrands(MAX_BRANDS + 1)).toBe(MAX_BRANDS)
    expect(clampBrands(10 ** 9)).toBe(MAX_BRANDS)
  })

  it('drops a fraction and treats NaN or Infinity as one brand', () => {
    expect(clampBrands(2.9)).toBe(2)
    expect(clampBrands(Number.NaN)).toBe(MIN_BRANDS)
    expect(clampBrands(Number.POSITIVE_INFINITY)).toBe(MIN_BRANDS)
  })
})

describe('brand copy', () => {
  it('pluralises the label', () => {
    expect(brandsLabel(1)).toBe('1 brand')
    expect(brandsLabel(3)).toBe('3 brands')
  })

  it('explains the total for more than one brand', () => {
    expect(perBrandCaption(1, '£69.99')).toBe('£69.99 per brand')
    expect(perBrandCaption(2, '£69.99')).toBe('2 brands at £69.99 each')
  })
})
