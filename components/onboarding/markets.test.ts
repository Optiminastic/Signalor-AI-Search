import { describe, expect, it } from 'vitest'

import { marketOptions, toMarket } from './markets'

describe('markets', () => {
  it('maps drafted spellings onto the general regions', () => {
    expect(toMarket('USA')).toBe('United States')
    expect(toMarket('india')).toBe('India')
    expect(toMarket('worldwide')).toBe('Global')
  })

  it('keeps a market outside the list as an option', () => {
    expect(toMarket('Germany')).toBe('Germany')
    expect(marketOptions('Germany')[0]).toBe('Germany')
    expect(marketOptions('India')).not.toContain('')
  })
})
