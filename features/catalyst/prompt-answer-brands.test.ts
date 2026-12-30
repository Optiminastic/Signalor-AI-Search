import { describe, expect, it } from 'vitest'

import {
  answerBrands,
  brandRates,
  countMentions,
  mentionIndex,
  presenceLabel,
  shareOfVoice,
  type TrackedBrand,
} from '@/features/catalyst/prompt-answer-brands'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

const YOU: TrackedBrand = { name: 'Signalor.ai', domain: 'signalor.ai', isBrand: true }
const PEEC: TrackedBrand = { name: 'Peec AI', domain: 'peec.ai', isBrand: false }
const OTTERLY: TrackedBrand = { name: 'OtterlyAI', domain: 'otterly.ai', isBrand: false }
const WRITESONIC: TrackedBrand = { name: 'Writesonic', domain: 'writesonic.com', isBrand: false }
const CINT: TrackedBrand = { name: 'Cint', domain: 'cint.com', isBrand: false }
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

describe('countMentions', () => {
  it('counts every whole-word mention of the name, case-insensitive', () => {
    expect(countMentions('Peec AI is good. peec ai wins. PEEC AI!', PEEC)).toBe(3)
    expect(countMentions('Peeca and Peec AIs are not it', PEEC)).toBe(0)
  })

  it('counts a domain that contains the name as one mention, not two', () => {
    expect(countMentions('Visit cint.com today', CINT)).toBe(1)
    expect(countMentions('Cint and cint.com and Cint again', CINT)).toBe(3)
  })

  it('counts name and domain mentions that are separate', () => {
    expect(countMentions('Peec AI is great, see peec.ai for more', PEEC)).toBe(2)
  })

  it('returns zero when the brand is not in the text', () => {
    expect(countMentions('nothing here', PEEC)).toBe(0)
    expect(countMentions('', PEEC)).toBe(0)
  })
})

describe('answerBrands', () => {
  const text = 'First Peec AI, then OtterlyAI. Nothing else: writesonicx.'
  const brands = answerBrands({
    text,
    result: result({ citations: [cite('peec.ai')] }),
    brands: BRANDS,
  })

  it('counts how many times each brand is mentioned', () => {
    const counted = answerBrands({
      text: 'Peec AI beats OtterlyAI. Peec AI again, and Peec AI a third time.',
      result: result(),
      brands: BRANDS,
    })
    expect(counted.map(b => [b.name, b.mentions])).toEqual([
      ['Signalor.ai', 0],
      ['Peec AI', 3],
      ['OtterlyAI', 1],
      ['Writesonic', 0],
    ])
  })

  it('ranks named brands by where they first appear, You first', () => {
    expect(brands.map(b => b.name)).toEqual(['Signalor.ai', 'Peec AI', 'OtterlyAI', 'Writesonic'])
    expect(brands.map(b => b.rank)).toEqual([null, 1, 2, null])
  })

  it('marks cited brands from the answer sources', () => {
    expect(presenceLabel(brands[1])).toBe('1 mention and cited')
    expect(presenceLabel(brands[2])).toBe('1 mention')
    expect(presenceLabel(brands[0])).toBe('Not mentioned')
  })

  it('labels the mention count, plural and singular, and cited-only brands', () => {
    const [peec, otterly] = answerBrands({
      text: 'Peec AI, Peec AI and Peec AI. OtterlyAI.',
      result: result({ citations: [cite('writesonic.com')] }),
      brands: [PEEC, OTTERLY, WRITESONIC],
    })
    expect(presenceLabel(peec)).toBe('3 mentions')
    expect(presenceLabel(otterly)).toBe('1 mention')
    const cited = answerBrands({
      text: '',
      result: result({ citations: [cite('writesonic.com')] }),
      brands: [WRITESONIC],
    })
    expect(presenceLabel(cited[0])).toBe('Cited')
  })

  it('trusts the backend flags for your own brand', () => {
    const own = answerBrands({
      text: '',
      result: result({ mentioned: true, brandCited: true }),
      brands: [YOU],
    })
    expect(presenceLabel(own[0])).toBe('1 mention and cited')
  })

  it('counts your own brand from the text but never below one when the backend says mentioned', () => {
    const inText = answerBrands({
      text: 'Signalor.ai is here. Signalor.ai again.',
      result: result({ mentioned: true }),
      brands: [YOU],
    })
    expect(inText[0].mentions).toBe(2)
    const notInText = answerBrands({
      text: 'an alias was used',
      result: result({ mentioned: true }),
      brands: [YOU],
    })
    expect(notInText[0].mentions).toBe(1)
    const notMentioned = answerBrands({
      text: 'Signalor.ai appears but the backend says no',
      result: result({ mentioned: false }),
      brands: [YOU],
    })
    expect(notMentioned[0].mentions).toBe(0)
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
