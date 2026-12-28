import { describe, expect, it } from 'vitest'

import { ALL_DATES } from './components/prompt-tracker/PromptDateFilter'
import {
  currentAnswers,
  forEngine,
  listedPrompts,
  matchesType,
  neverNamed,
  NO_FILTERS,
  promptsInScope,
} from './prompt-list-filters'
import { engineShares, listChange, listTrend } from './prompt-list-trend'
import type { Citation, PromptEngineResult, TrackedPrompt } from './prompt-tracker-data'

let id = 0
const DAY1 = '2026-12-14T10:00:00'
const DAY2 = '2026-12-24T10:00:00'

function answer(
  engine: string,
  checkedAt: string,
  fields: boolean | Partial<PromptEngineResult>,
): PromptEngineResult {
  id += 1
  return {
    id,
    engine,
    engineLabel: engine,
    mentioned: fields === true,
    sentiment: 'neutral',
    position: null,
    snippet: 'Some answer',
    checkedAt,
    confidence: null,
    citations: [],
    brandCited: false,
    ...(typeof fields === 'boolean' ? {} : fields),
  }
}

function prompt(results: PromptEngineResult[], extra: Partial<TrackedPrompt> = {}): TrackedPrompt {
  const now = currentAnswers(results)
  const mentions = now.filter(a => a.mentioned).length
  return {
    id: 1,
    prompt: 'Best 3D printing service?',
    isCustom: false,
    intent: 'informational',
    promptType: 'organic',
    score: 0,
    visibility: now.length ? (mentions / now.length) * 100 : 0,
    avgPosition: null,
    cited: false,
    mentions,
    runs: now.length,
    volume: null,
    sentiment: 'neutral',
    createdAt: DAY1,
    factors: { authority: 0, contentQuality: 0, structural: 0, semantic: 0, thirdParty: 0 },
    results,
    ...extra,
  }
}

const rival: Citation = {
  url: 'https://rival.example/a',
  domain: 'rival.example',
  isBrand: false,
  isCompetitor: true,
  title: '',
  snippet: '',
  position: 1,
}

describe('listTrend', () => {
  it('ends on the same numbers as the table total', () => {
    const list = [
      prompt([answer('chatgpt', DAY1, false), answer('chatgpt', DAY2, true)]),
      prompt([answer('chatgpt', DAY1, true), answer('claude', DAY1, false)]),
    ]
    const last = listTrend(list, ALL_DATES).at(-1)
    expect(last?.mentions).toBe(list.reduce((n, p) => n + p.mentions, 0))
    expect(last?.answers).toHaveLength(list.reduce((n, p) => n + p.runs, 0))
  })

  it('keeps the other prompts when only one is checked again', () => {
    const list = [
      prompt([answer('chatgpt', DAY1, true)]),
      prompt([answer('chatgpt', DAY1, true), answer('chatgpt', DAY2, false)]),
    ]
    expect(listTrend(list, ALL_DATES).map(p => [p.mentions, p.answers.length])).toEqual([
      [2, 2],
      [1, 2],
    ])
  })

  it('ignores empty answers', () => {
    expect(listTrend([prompt([answer('chatgpt', DAY1, { snippet: '' })])], ALL_DATES)).toEqual([])
  })

  it('has no change to report after a single check', () => {
    expect(listChange(listTrend([prompt([answer('chatgpt', DAY1, true)])], ALL_DATES))).toBeNull()
  })

  it('reports the change in points, mentions and citations', () => {
    const list = [
      prompt([
        answer('chatgpt', DAY1, false),
        answer('chatgpt', DAY2, { mentioned: true, brandCited: true }),
      ]),
      prompt([answer('chatgpt', DAY1, false)]),
    ]
    expect(listChange(listTrend(list, ALL_DATES))).toMatchObject({
      points: 50,
      mentions: 1,
      citations: 1,
    })
  })
})

describe('engineShares', () => {
  it('lists every engine and tells no answers from never named', () => {
    const shares = engineShares([prompt([answer('chatgpt', DAY1, false)])])
    expect(shares.map(s => s.engine)).toEqual(['chatgpt', 'gemini', 'perplexity', 'claude'])
    expect(shares[0]?.share).toBe(0)
    expect(shares[1]?.share).toBeNull()
  })
})

describe('filters', () => {
  it("shows one engine's own numbers", () => {
    const p = prompt([answer('chatgpt', DAY1, true), answer('claude', DAY1, false)])
    expect(forEngine(p, 'chatgpt')).toMatchObject({ runs: 1, mentions: 1, visibility: 100 })
    expect(forEngine(p, 'claude')).toMatchObject({ runs: 1, mentions: 0, visibility: 0 })
    expect(forEngine(p, '')).toBe(p)
  })

  it('does not call a prompt without answers never named', () => {
    expect(neverNamed([prompt([]), prompt([answer('claude', DAY1, false)])])).toBe(1)
  })

  it('finds prompts by text and by a cited competitor', () => {
    const cited = prompt([answer('claude', DAY1, { citations: [rival] })], {
      prompt: 'Lamp',
    })
    const list = [cited, prompt([answer('claude', DAY1, true)])]
    expect(listedPrompts(list, { search: ' LAMP ', result: '' })).toEqual([cited])
    expect(listedPrompts(list, { search: '', result: 'competitor' })).toEqual([cited])
  })

  it('matches type and intent together', () => {
    const list = [prompt([]), prompt([], { intent: 'transactional' })]
    expect(promptsInScope(list, { ...NO_FILTERS, intent: 'transactional' })).toHaveLength(1)
    expect(
      promptsInScope(list, { ...NO_FILTERS, intent: 'transactional', type: 'competitive' }),
    ).toHaveLength(0)
  })

  it('counts a prompt as branded by its type or its intent', () => {
    expect(matchesType({ intent: 'brand', promptType: 'organic' }, 'branded')).toBe(true)
    expect(matchesType({ intent: 'informational', promptType: 'branded' }, 'branded')).toBe(true)
    expect(matchesType({ intent: 'informational', promptType: 'organic' }, 'branded')).toBe(false)
  })
})
