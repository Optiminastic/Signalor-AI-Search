import { describe, expect, it } from 'vitest'

import { cellText, COLUMNS } from './profile-columns'
import { visibleRows } from './ProfileTable'

const rows = [
  {
    domain: 'alpha.com',
    backlinks: 5,
    linking_pages: 5,
    authority: 40,
    spam: 0,
    first_seen: '2026-01-02',
    broken_links: 0,
  },
  {
    domain: 'beta.org',
    backlinks: 900,
    linking_pages: 12,
    authority: 61,
    spam: 3,
    first_seen: null,
    broken_links: 1,
  },
  {
    domain: 'gamma.net',
    backlinks: 50,
    linking_pages: 50,
    authority: 52,
    spam: 1,
    first_seen: '2025-05-16',
    broken_links: 0,
  },
]
const columns = COLUMNS.domains

describe('visibleRows', () => {
  it('sorts by the chosen column, descending or ascending', () => {
    const desc = visibleRows(rows, columns, { query: '', sort: { key: 'authority', desc: true } })
    expect(desc.map(r => r.domain)).toEqual(['beta.org', 'gamma.net', 'alpha.com'])
    const asc = visibleRows(rows, columns, { query: '', sort: { key: 'backlinks', desc: false } })
    expect(asc.map(r => r.domain)).toEqual(['alpha.com', 'gamma.net', 'beta.org'])
  })

  it('filters on any column text, case-insensitive', () => {
    const out = visibleRows(rows, columns, {
      query: 'BETA',
      sort: { key: 'authority', desc: true },
    })
    expect(out.map(r => r.domain)).toEqual(['beta.org'])
  })

  it('does not reorder the input', () => {
    visibleRows(rows, columns, { query: '', sort: { key: 'authority', desc: true } })
    expect(rows[0].domain).toBe('alpha.com')
  })
})

describe('cellText', () => {
  it('formats plain numbers with separators', () => {
    const backlinks = columns.find(c => c.key === 'backlinks') ?? columns[0]
    expect(cellText(backlinks, rows[1])).toBe('900')
    expect(cellText(backlinks, { ...rows[1], backlinks: 219633 })).toBe('219,633')
  })
})
