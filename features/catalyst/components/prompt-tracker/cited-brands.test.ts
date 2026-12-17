import { describe, expect, it } from 'vitest'

import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

import { MAX_SHOWN_BRANDS, citedBrands } from './cited-brands'

function cite(domain: string, kind: 'brand' | 'competitor' | 'other'): Citation {
  return {
    url: `https://${domain}/page`,
    domain,
    isBrand: kind === 'brand',
    isCompetitor: kind === 'competitor',
    title: '',
    snippet: '',
    position: 0,
  }
}

function result(...citations: Citation[]): Pick<PromptEngineResult, 'citations'> {
  return { citations }
}

describe('citedBrands', () => {
  it('lists the brand and competitors that engines cited, not other sources', () => {
    const out = citedBrands([
      result(
        cite('acme.com', 'brand'),
        cite('wikipedia.org', 'other'),
        cite('rival.com', 'competitor'),
      ),
    ])
    expect(out.shown.map(b => b.domain)).toEqual(['acme.com', 'rival.com'])
  })

  it('counts a domain once even when several engines cite it', () => {
    const out = citedBrands([
      result(cite('rival.com', 'competitor')),
      result(cite('rival.com', 'competitor')),
    ])
    expect(out.shown).toHaveLength(1)
  })

  it('puts your own brand first, then competitors cited most often', () => {
    const out = citedBrands([
      result(cite('a.com', 'competitor'), cite('b.com', 'competitor')),
      result(cite('b.com', 'competitor'), cite('acme.com', 'brand')),
    ])
    expect(out.shown.map(b => b.domain)).toEqual(['acme.com', 'b.com', 'a.com'])
  })

  it('marks which chip is the brand', () => {
    const out = citedBrands([result(cite('acme.com', 'brand'), cite('rival.com', 'competitor'))])
    expect(out.shown.map(b => b.isBrand)).toEqual([true, false])
  })

  it('shows a few and reports how many more there are', () => {
    const many = Array.from({ length: MAX_SHOWN_BRANDS + 3 }, (_, i) =>
      cite(`rival${i}.com`, 'competitor'),
    )
    const out = citedBrands([result(...many)])
    expect(out.shown).toHaveLength(MAX_SHOWN_BRANDS)
    expect(out.more).toBe(3)
  })

  it('is empty when nobody was cited', () => {
    expect(citedBrands([result(cite('wikipedia.org', 'other'))])).toEqual({ shown: [], more: 0 })
    expect(citedBrands([])).toEqual({ shown: [], more: 0 })
  })
})
