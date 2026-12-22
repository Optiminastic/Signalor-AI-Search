import { describe, expect, it } from 'vitest'

import { parseCompetitorRows, serializeCompetitorRows } from './competitor-rows'

describe('competitor rows', () => {
  it('reads "Name, website" lines as rows', () => {
    expect(parseCompetitorRows('Accenture, https://accenture.com\nInfosys')).toEqual([
      { name: 'Accenture', url: 'https://accenture.com' },
      { name: 'Infosys', url: '' },
    ])
  })

  it('has no rows for an empty field', () => {
    expect(parseCompetitorRows('')).toEqual([])
    expect(serializeCompetitorRows([])).toBe('')
  })

  it('writes rows back as lines the profile form already understands', () => {
    const rows = [
      { name: 'Accenture', url: 'accenture.com' },
      { name: 'Infosys', url: '' },
    ]
    expect(serializeCompetitorRows(rows)).toBe('Accenture, accenture.com\nInfosys')
  })

  it('round-trips while typing, so a trailing space or a blank row is not eaten', () => {
    const typing = [
      { name: 'Acme ', url: '' },
      { name: '', url: '' },
      { name: '', url: 'beta.com' },
    ]
    expect(parseCompetitorRows(serializeCompetitorRows(typing))).toEqual(typing)
  })

  it('keeps a comma inside the website part', () => {
    expect(parseCompetitorRows('Foo, foo.com/a,b')).toEqual([{ name: 'Foo', url: 'foo.com/a,b' }])
  })
})
