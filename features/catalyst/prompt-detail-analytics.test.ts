import { describe, expect, it } from 'vitest'

import { buildBrandStanding } from './prompt-detail-analytics'
import type { Citation, PromptEngineResult } from './prompt-tracker-data'

function citation(domain: string, kind: 'brand' | 'competitor' | 'other'): Citation {
  return {
    url: `https://${domain}/page`,
    domain,
    isBrand: kind === 'brand',
    isCompetitor: kind === 'competitor',
    title: '',
    snippet: '',
    position: 1,
  }
}

function result(over: Partial<PromptEngineResult> = {}): PromptEngineResult {
  return {
    id: 1,
    engine: 'chatgpt',
    engineLabel: 'ChatGPT',
    mentioned: false,
    sentiment: '',
    position: null,
    snippet: '',
    checkedAt: '2026-12-10T10:00:00Z',
    confidence: null,
    citations: [],
    brandCited: false,
    ...over,
  }
}

describe('buildBrandStanding', () => {
  it('returns zeros and no rows when there are no answers', () => {
    const standing = buildBrandStanding([])
    expect(standing.answers).toBe(0)
    expect(standing.mentionedPct).toBe(0)
    expect(standing.citedPct).toBe(0)
    expect(standing.shareOfVoice).toBe(0)
    expect(standing.rows).toEqual([])
  })

  it('counts each answer once per domain and ranks by answers cited', () => {
    const standing = buildBrandStanding([
      result({
        mentioned: true,
        brandCited: true,
        citations: [
          citation('us.com', 'brand'),
          citation('us.com', 'brand'),
          citation('rival.com', 'competitor'),
        ],
      }),
      result({ citations: [citation('rival.com', 'competitor'), citation('blog.com', 'other')] }),
    ])
    expect(standing.answers).toBe(2)
    expect(standing.mentionedPct).toBe(50)
    expect(standing.citedPct).toBe(50)
    expect(standing.rows.map(r => [r.domain, r.answers, r.citedPct])).toEqual([
      ['rival.com', 2, 100],
      ['us.com', 1, 50],
    ])
    expect(standing.rows.find(r => r.isBrand)?.domain).toBe('us.com')
  })

  it('computes share of voice as the brand slice of all brand-domain citations', () => {
    const standing = buildBrandStanding([
      result({ citations: [citation('us.com', 'brand'), citation('rival.com', 'competitor')] }),
      result({ citations: [citation('rival.com', 'competitor')] }),
    ])
    // brand cited in 1 answer, rival in 2 -> 1 of 3 brand-domain appearances.
    expect(standing.shareOfVoice).toBe(33)
  })
})
