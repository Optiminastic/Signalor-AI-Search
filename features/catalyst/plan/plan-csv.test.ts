import { describe, expect, it } from 'vitest'

import { parseCsvRows, parseImport, planCsv } from '@/features/catalyst/plan/plan-csv'
import { DEFAULT_LAGS } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'

describe('planCsv', () => {
  const csv = planCsv(SAMPLE_DELIVERABLES, DEFAULT_LAGS)
  const lines = csv.split('\n')

  it('has a header and one row per deliverable', () => {
    expect(lines[0]).toBe('title,pillar,owner,status,shared_at,live_at,live_is_estimate,impact')
    expect(lines).toHaveLength(6)
  })

  it('writes actual and estimated dates and the verified impact', () => {
    expect(lines[1]).toBe(
      'Organization & Person sameAs Schema,Schema,Client Dev,Impact Verified,2026-11-02,2026-11-18,no,8 pts',
    )
    expect(lines[2]).toContain('2026-11-14,2026-11-30,yes,2026-12-14 to 2026-12-21')
  })

  it('quotes cells that contain commas or quotes', () => {
    const base = SAMPLE_DELIVERABLES[4]
    if (!base) throw new Error('sample missing')
    const tricky = [{ ...base, title: 'Fix "FAQ", pages' }]
    expect(planCsv(tricky, DEFAULT_LAGS).split('\n')[1]).toMatch(/^"Fix ""FAQ"", pages"/)
  })
})

describe('parseCsvRows', () => {
  it('handles quoted commas, escaped quotes and CRLF line ends', () => {
    expect(parseCsvRows('a,"b, c","say ""hi"""\r\nd,e,f\r\n')).toEqual([
      ['a', 'b, c', 'say "hi"'],
      ['d', 'e', 'f'],
    ])
  })
})

describe('parseImport', () => {
  it('reads valid rows, accepting labels or stored values, with or without a header', () => {
    const result = parseImport(
      'title,pillar,owner,shared_at\nNew FAQ schema,Schema,Client Dev,2026-11-20\nReddit sweep,off_page,agency,',
    )
    expect(result.errors).toEqual([])
    expect(result.rows).toEqual([
      {
        title: 'New FAQ schema',
        pillar: 'schema',
        owner: 'client_dev',
        sharedAt: '2026-11-20T00:00:00.000Z',
      },
      { title: 'Reddit sweep', pillar: 'off_page', owner: 'agency', sharedAt: null },
    ])
  })

  it('skips bad rows with their line number and keeps the good ones', () => {
    const result = parseImport(
      'title,pillar,owner\nGood one,Content,Agency\nBad pillar,SEO,Agency\nGood one,Content,Agency\nab,Content,Agency\nDated,Content,Agency,not-a-date',
    )
    expect(result.rows.map(r => r.title)).toEqual(['Good one'])
    expect(result.errors).toEqual([
      { line: 3, message: 'unknown pillar "SEO"' },
      { line: 4, message: 'duplicate title "Good one"' },
      { line: 5, message: 'title is missing or too short' },
      { line: 6, message: 'bad shared date "not-a-date"' },
    ])
  })

  it('treats titles already in the plan as duplicates', () => {
    expect(
      parseImport('Fix robots.txt AI Bot Access,Technical,Client Dev', [
        'Fix robots.txt AI Bot Access',
      ]).errors,
    ).toHaveLength(1)
  })

  it('refuses files over the row limit', () => {
    const big = Array.from({ length: 501 }, (_, i) => `Item ${i},Content,Agency`).join('\n')
    expect(parseImport(big).errors[0]?.message).toBe('more than 500 rows')
  })
})
