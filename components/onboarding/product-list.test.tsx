import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { brandProfileSchema, maxProducts } from '@/lib/api/brand-profile'

import { TileGrid } from './mobile/tile-grid'
import { ProductList } from './product-list'

const ADD = 'Add product or service'

function list(count: number, max: number | null): string {
  const value = Array.from({ length: count }, (_, i) => `P${i}`).join('\n')
  return renderToStaticMarkup(
    <ProductList value={value} onChange={() => undefined} disabled={false} max={max} />,
  )
}

describe('products per plan', () => {
  it('offers no more rows once the plan is full', () => {
    expect(list(5, 5)).not.toContain(ADD)
    expect(list(5, 5)).not.toMatch(/Basic|Plus|Max|plan/)
    expect(list(8, 5)).not.toContain(ADD)
  })

  it('offers a row again after one is removed', () => {
    expect(list(4, 5)).toContain(ADD)
  })

  it('always offers more when the plan has no limit', () => {
    expect(list(8, null)).toContain(ADD)
    expect(list(10, null)).toContain(ADD)
  })

  it('has no limit when the backend does not send one', () => {
    expect(maxProducts(brandProfileSchema.parse({}))).toBeNull()
    const basic = brandProfileSchema.parse({ product_allowance: { found: 5, max: 5 } })
    expect(maxProducts(basic)).toBe(5)
  })

  it('drops the add tile on a phone', () => {
    const grid = (canAdd: boolean): string =>
      renderToStaticMarkup(
        <TileGrid
          rows={[{ name: 'Bags', url: '' }]}
          withLogo={false}
          addLabel={ADD}
          canAdd={canAdd}
          onOpen={() => undefined}
          onRemove={() => undefined}
        />,
      )
    expect(grid(true)).toContain(ADD)
    expect(grid(false)).not.toContain(ADD)
  })
})
