import { describe, expect, it } from 'vitest'

import {
  activeCount,
  countryName,
  countryOptions,
  nicheName,
  spamOptions,
  toggled,
  toQuery,
} from './market-query'

const option = (value: string, count = 1): { value: string; label: string; count: number } => ({
  value,
  label: value,
  count,
})

describe('marketplace filters in the address', () => {
  it('switches one choice on and off, keeping the others', () => {
    expect(toggled({}, 'country', 'IN')).toBe('IN')
    expect(toggled({ country: 'IN' }, 'country', 'BR')).toBe('IN,BR')
    expect(toggled({ country: 'IN,BR' }, 'country', 'IN')).toBe('BR')
    expect(toggled({ country: 'IN' }, 'country', 'IN')).toBeUndefined()
  })

  it('falls back to safe values for a hand-edited address', () => {
    expect(toQuery({ sort: 'nope', page: '-3', size: '900', da: 'x' })).toMatchObject({
      sort: 'authority',
      page: 1,
      page_size: 25,
      min_authority: undefined,
    })
    expect(toQuery({ page: '2.7' }).page).toBe(2)
  })

  it('counts every ticked box', () => {
    expect(activeCount({ country: 'IN,BR', cited: '1', q: 'news', sort: 'traffic' })).toBe(3)
  })
})

describe('filter labels', () => {
  it('names countries and says when one is not confirmed', () => {
    expect(countryName('IN')).toBe('India')
    expect(countryName('')).toBe('Not confirmed')
    expect(countryName('not-a-code')).toBe('not-a-code')
  })

  it('writes niches the way people do', () => {
    expect(nicheName('home & garden')).toBe('Home & Garden')
    expect(nicheName('seo')).toBe('SEO')
  })

  it('keeps the biggest country group first and spam in its own order', () => {
    expect(countryOptions([option('none', 9), option('IN')]).map(o => o.label)).toEqual([
      'Not confirmed',
      'India',
    ])
    expect(spamOptions([option('unknown'), option('low')]).map(o => o.label)).toEqual([
      '3% or less',
      'Not known',
    ])
  })
})
