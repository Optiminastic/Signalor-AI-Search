import { describe, expect, it } from 'vitest'

import {
  fromProductRows,
  parseProductRows,
  productHref,
  serializeProductRows,
  shortUrl,
  toProductRows,
} from './product-rows'

describe('product rows', () => {
  it('round-trips names with commas and rows being typed', () => {
    const rows = [
      { name: 'Environment, Sustainability and Governance', url: 'https://ltm.com/services/esg' },
      { name: 'Cloud ', url: '' },
      { name: '', url: '' },
    ]
    expect(parseProductRows(serializeProductRows(rows))).toEqual(rows)
    expect(parseProductRows('')).toEqual([])
  })

  it('reads saved names, with or without links', () => {
    expect(toProductRows(['Bags', 'constructor'], { Bags: 'https://a.example/bags' })).toEqual([
      { name: 'Bags', url: 'https://a.example/bags' },
      { name: 'constructor', url: '' },
    ])
    expect(toProductRows(['Bags'], undefined)).toEqual([{ name: 'Bags', url: '' }])
  })

  it('saves full links, drops blank rows and names a nameless link', () => {
    const saved = fromProductRows([
      { name: ' Bags ', url: 'a.example/bags' },
      { name: 'Kits', url: '' },
      { name: '', url: 'https://www.a.example/tools/' },
      { name: ' ', url: '' },
    ])
    expect(saved.products).toEqual(['Bags', 'Kits', 'a.example/tools'])
    expect(saved.product_links).toEqual({
      Bags: 'https://a.example/bags',
      'a.example/tools': 'https://www.a.example/tools/',
    })
  })

  it('only ever opens web addresses', () => {
    expect(productHref('javascript:alert(1)')).toBe('https://javascript:alert(1)')
    expect(productHref('  ')).toBe('')
    expect(shortUrl('https://www.a.example/bags/')).toBe('a.example/bags')
  })
})
