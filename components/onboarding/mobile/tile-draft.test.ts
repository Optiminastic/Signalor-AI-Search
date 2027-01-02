import { describe, expect, it } from 'vitest'

import { withTile } from './tile-draft'

const ROWS = [
  { name: 'Kia', url: 'kia.com' },
  { name: 'Hyundai', url: 'hyundai.com' },
]

describe('withTile', () => {
  it('changes one tile and leaves the others', () => {
    expect(withTile(ROWS, { index: 0, name: ' Kia India ', url: 'kia.com/in ' })).toEqual([
      { name: 'Kia India', url: 'kia.com/in' },
      ROWS[1],
    ])
  })

  it('adds a new one at the end, also without a website', () => {
    expect(withTile(ROWS, { index: 2, name: 'BMW', url: '' }).at(-1)).toEqual({
      name: 'BMW',
      url: '',
    })
  })

  it('changes nothing without a name', () => {
    expect(withTile(ROWS, { index: 0, name: ' ', url: 'kia.com' })).toBe(ROWS)
    expect(withTile(ROWS, null)).toBe(ROWS)
  })
})
