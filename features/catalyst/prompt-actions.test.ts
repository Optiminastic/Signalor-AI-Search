import { describe, expect, it } from 'vitest'

import { buildPromptActions, joinNames, statusLine } from '@/features/catalyst/prompt-actions'
import type { TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { Citation, PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'

const YOU: TrackedBrand = { name: 'Moonly', domain: 'moonly.in', isBrand: true }
const RIVAL: TrackedBrand = { name: 'Printo', domain: 'printo.in', isBrand: false }
const BRANDS = [YOU, RIVAL]

function cite(url: string, over: Partial<Citation> = {}): Citation {
  const domain = new URL(url).hostname
  return {
    url,
    domain,
    isBrand: false,
    isCompetitor: false,
    title: domain,
    snippet: '',
    position: 0,
    ...over,
  }
}

function answer(id: number, over: Partial<PromptEngineResult>): PromptEngineResult {
  return {
    id,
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

const RESULTS = [
  answer(1, {
    engine: 'chatgpt',
    engineLabel: 'ChatGPT',
    mentioned: true,
    position: 5,
    citations: [cite('https://g2.com/a'), cite('https://moonly.in/x', { isBrand: true })],
  }),
  answer(2, {
    engine: 'claude',
    engineLabel: 'Claude',
    citations: [
      cite('https://g2.com/a'),
      cite('https://reddit.com/r/x'),
      cite('https://printo.in/gifts', { isCompetitor: true }),
    ],
  }),
  answer(3, { engine: 'gemini', engineLabel: 'Gemini' }),
]
const TEXTS = new Map([
  [1, 'Moonly and Printo'],
  [2, 'Try Printo'],
  [3, 'Shops vary'],
])

describe('buildPromptActions', () => {
  const actions = buildPromptActions({ results: RESULTS, texts: TEXTS, brands: BRANDS })

  it('lists third-party sources only, most-used first', () => {
    expect(actions.sources.map(s => [s.domain, s.answers])).toEqual([
      ['g2.com', 2],
      ['reddit.com', 1],
    ])
    expect(actions.sources[0].url).toBe('https://g2.com/a')
  })

  it('lists competitors named where you are not, with their cited page', () => {
    expect(actions.rivals).toEqual([
      {
        name: 'Printo',
        domain: 'printo.in',
        answersWithoutYou: 1,
        citedUrl: 'https://printo.in/gifts',
      },
    ])
  })

  it('flags engines that name you but not first', () => {
    expect(actions.notFirst.map(e => [e.engineLabel, e.rank])).toEqual([['ChatGPT', 5]])
  })

  it('keeps only the latest answer per engine for standing', () => {
    const older = answer(9, {
      engine: 'gemini',
      engineLabel: 'Gemini',
      mentioned: true,
      position: 1,
      checkedAt: '2026-12-01T00:00:00Z',
    })
    const a = buildPromptActions({ results: [...RESULTS, older], texts: TEXTS, brands: BRANDS })
    expect(a.engines.find(e => e.engine === 'gemini')?.mentioned).toBe(false)
  })
})

describe('statusLine', () => {
  it('names the engines leaving you out and who is named instead', () => {
    const actions = buildPromptActions({ results: RESULTS, texts: TEXTS, brands: BRANDS })
    expect(statusLine(actions)).toBe(
      'Claude and Gemini answer this without you. Printo is named instead.',
    )
  })

  it('covers no answers and full coverage', () => {
    expect(
      statusLine(buildPromptActions({ results: [], texts: new Map(), brands: BRANDS })),
    ).toMatch(/No answers yet/)
    const all = [answer(1, { mentioned: true, position: 1 })]
    expect(statusLine(buildPromptActions({ results: all, texts: TEXTS, brands: BRANDS }))).toBe(
      'Every engine names you in its latest answer.',
    )
  })

  it('joins names in plain English', () => {
    expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C')
  })
})
