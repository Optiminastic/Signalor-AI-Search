import { describe, expect, it } from 'vitest'

import {
  answerBrands,
  brandRates,
  mentionIndex,
  presenceLabel,
  shareOfVoice,
  type TrackedBrand,
} from '@/features/catalyst/prompt-answer-brands'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

const YOU: TrackedBrand = { name: 'SignalorAI', domain: 'signalor.ai', isBrand: true }
const PEEC: TrackedBrand = { name: 'Peec AI', domain: 'peec.ai', isBrand: false }
const OTTERLY: TrackedBrand = { name: 'OtterlyAI', domain: 'otterly.ai', isBrand: false }
const WRITESONIC: TrackedBrand = { name: 'Writesonic', domain: 'writesonic.com', isBrand: false }
const BRANDS = [YOU, PEEC, OTTERLY, WRITESONIC]

function cite(domain: string): Citation {
  return {
    url: `https://${domain}/`,
    domain,
    isBrand: false,
    isCompetitor: true,
    title: '',
    snippet: '',
    position: 0,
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
    checkedAt: '2026-12-11T16:00:00Z',
    confidence: null,
    citations: [],
    brandCited: false,
    ...over,
  }
}

describe('mentionIndex', () => {
  it('finds a name as a whole word, case-insensitive, or the domain', () => {
    expect(mentionIndex('Try peec ai today', PEEC)).toBe(4)
    expect(mentionIndex('see otterly.ai for more', OTTERLY)).toBe(4)
    expect(mentionIndex('Peeca is different', PEEC)).toBe(-1)
  })
})

describe('answerBrands', () => {
  const text = 'First Peec AI, then OtterlyAI. Nothing else: writesonicx.'
  const brands = answerBrands({
    text,
    result: result({ citations: [cite('peec.ai')] }),
    brands: BRANDS,
  })

  it('ranks named brands by where they first appear, You first', () => {
    expect(brands.map(b => b.name)).toEqual(['SignalorAI', 'Peec AI', 'OtterlyAI', 'Writesonic'])
    expect(brands.map(b => b.rank)).toEqual([null, 1, 2, null])
  })

  it('marks cited brands from the answer sources', () => {
    expect(presenceLabel(brands[1])).toBe('Mentioned and cited')
    expect(presenceLabel(brands[2])).toBe('Mentioned')
    expect(presenceLabel(brands[0])).toBe('Not mentioned')
  })

  it('trusts the backend flags for your own brand', () => {
    const own = answerBrands({
      text: '',
      result: result({ mentioned: true, brandCited: true }),
      brands: [YOU],
    })
    expect(presenceLabel(own[0])).toBe('Mentioned and cited')
  })
})

describe('brandRates', () => {
  it('gives each brand its share of answers that mention and cite it', () => {
    const rates = brandRates(
      [
        { text: 'Peec AI and OtterlyAI', result: result({ citations: [cite('peec.ai')] }) },
        { text: 'Peec AI only', result: result() },
      ],
      BRANDS,
    )
    expect(rates[0]).toMatchObject({ name: 'Peec AI', mentionedPct: 100, citedPct: 50 })
    expect(rates.find(r => r.name === 'OtterlyAI')).toMatchObject({ mentionedPct: 50, citedPct: 0 })
    expect(rates.find(r => r.isBrand)).toMatchObject({ mentionedPct: 0, citedPct: 0 })
  })

  it('returns zeros when there are no answers', () => {
    expect(brandRates([], [PEEC])[0]).toMatchObject({ mentionedPct: 0, citedPct: 0 })
  })
})

describe('shareOfVoice', () => {
  it('is your slice of every brand mention', () => {
    const rates = [
      { ...YOU, mentionedPct: 50, citedPct: 0 },
      { ...PEEC, mentionedPct: 100, citedPct: 0 },
      { ...OTTERLY, mentionedPct: 50, citedPct: 0 },
    ]
    expect(shareOfVoice(rates)).toBe(25)
    expect(shareOfVoice([])).toBe(0)
  })
})
