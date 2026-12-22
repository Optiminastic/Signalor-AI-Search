import { describe, expect, it } from 'vitest'

import {
  engineBreakdown,
  engineBreakdownFromAnswers,
  engineSummary,
  type EngineEntry,
} from '@/features/catalyst/overview-engines'
import {
  answerBars,
  averagePosition,
  promptBuckets,
  promptPerformance,
  type EngineHit,
  type PromptEntry,
  type PromptPerformance,
} from '@/features/catalyst/overview-prompts'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import type { VisibilityMatrix } from '@/lib/api/prompts'

function matrix(rows: [string, Record<string, number>, boolean?][]): VisibilityMatrix {
  const engines = [...new Set(rows.flatMap(([, cells]) => Object.keys(cells)))]
  return {
    engines,
    rows: rows.map(([name, cells, isBrand]) => ({
      name,
      domain: `${name.toLowerCase()}.com`,
      is_brand: isBrand ?? false,
      cells,
    })),
  }
}

describe('engineBreakdown', () => {
  const latest = matrix([
    ['You', { chatgpt: 30, claude: 12, gemini: 20 }, true],
    ['Rival', { chatgpt: 40, claude: 10, gemini: 20 }],
    ['Other', { chatgpt: 35, claude: 5 }],
  ])
  const previous = matrix([['You', { chatgpt: 25, claude: 14 }, true]])

  it('gives your value, rank and change per engine, strongest engine first', () => {
    expect(engineBreakdown(latest, previous)).toEqual([
      { engine: 'chatgpt', value: 30, previous: 25, rank: 3, of: 3 },
      { engine: 'gemini', value: 20, previous: null, rank: 1, of: 2 },
      { engine: 'claude', value: 12, previous: 14, rank: 1, of: 3 },
    ])
  })

  it('shares a place on a tie and is empty without an analysis', () => {
    expect(engineBreakdown(latest, undefined).find(e => e.engine === 'gemini')?.rank).toBe(1)
    expect(engineBreakdown(undefined, undefined)).toEqual([])
  })
})

function result(engine: string, mentioned: boolean): PromptEngineResult {
  return {
    id: 0,
    engine,
    engineLabel: engine,
    mentioned,
    sentiment: '',
    position: null,
    snippet: '',
    checkedAt: '',
    confidence: null,
    citations: [],
    brandCited: false,
  }
}

interface PromptFixture {
  id: number
  visibility: number
  avgPosition: number | null
  results: PromptEngineResult[]
}

function prompt({ id, visibility, avgPosition, results }: PromptFixture): TrackedPrompt {
  return {
    id,
    prompt: `prompt ${id}`,
    isCustom: false,
    intent: '',
    promptType: '',
    score: 0,
    visibility,
    avgPosition,
    cited: false,
    mentions: 0,
    runs: 0,
    volume: null,
    sentiment: '',
    createdAt: '',
    factors: { authority: 0, contentQuality: 0, structural: 0, semantic: 0, thirdParty: 0 },
    results,
  }
}

describe('promptPerformance', () => {
  const perf = promptPerformance([
    prompt({
      id: 1,
      visibility: 50,
      avgPosition: 3,
      results: [result('chatgpt', true), result('claude', false)],
    }),
    prompt({
      id: 2,
      visibility: 50,
      avgPosition: 1.5,
      results: [result('chatgpt', true), result('gemini', true)],
    }),
    prompt({ id: 3, visibility: 0, avgPosition: null, results: [result('claude', false)] }),
    prompt({ id: 4, visibility: 0, avgPosition: null, results: [] }),
  ])

  it('lists every engine that answered, in first-seen order', () => {
    expect(perf.engines).toEqual(['chatgpt', 'claude', 'gemini'])
  })

  it('ranks by visibility, then the better position', () => {
    expect(perf.prompts.map(p => p.id).slice(0, 2)).toEqual([2, 1])
  })

  it('marks per engine whether it named you, missed you or has not answered', () => {
    expect(perf.prompts.find(p => p.id === 1)?.hits).toEqual(['named', 'missed', 'none'])
    expect(perf.prompts.find(p => p.id === 4)?.hits).toEqual(['none', 'none', 'none'])
  })

  it('counts the prompts any engine named you for', () => {
    expect(perf.named).toBe(2)
  })
})

describe('promptBuckets', () => {
  it('splits prompts into strong, partial and not named', () => {
    const entry = (visibility: number): PromptEntry => ({
      id: visibility,
      prompt: '',
      visibility,
      avgPosition: null,
      hits: [],
    })
    expect(promptBuckets([entry(80), entry(60), entry(59), entry(1), entry(0)])).toEqual({
      strong: 2,
      partial: 2,
      missing: 1,
    })
    expect(promptBuckets([])).toEqual({ strong: 0, partial: 0, missing: 0 })
  })
})

describe('engineSummary', () => {
  it('averages visibility and change, and picks the best engine', () => {
    const summary = engineSummary([
      { engine: 'chatgpt', value: 20, previous: 18, rank: 2, of: 4 },
      { engine: 'claude', value: 30, previous: 31, rank: 1, of: 4 },
      { engine: 'gemini', value: 10, previous: null, rank: 3, of: 4 },
    ])
    expect(summary.average).toBe(20)
    expect(summary.best?.engine).toBe('claude')
    expect(summary.change).toBe(0.5)
    expect(summary.averageRank).toBe(2)
  })

  it('has no change when nothing was measured before, and no best without engines', () => {
    expect(
      engineSummary([{ engine: 'x', value: 5, previous: null, rank: 1, of: 1 }]).change,
    ).toBeNull()
    expect(engineSummary([])).toEqual({
      average: 0,
      best: undefined,
      change: null,
      averageRank: null,
    })
  })
})

describe('averagePosition', () => {
  const entry = (avgPosition: number | null): PromptEntry => ({
    id: 0,
    prompt: '',
    visibility: 0,
    avgPosition,
    hits: [],
  })

  it('averages the positions of prompts that name you', () => {
    expect(averagePosition([entry(1), entry(2.5), entry(null)])).toBe(1.8)
  })

  it('is null when no prompt names you', () => {
    expect(averagePosition([entry(null)])).toBeNull()
  })
})

describe('answerBars', () => {
  it('gives a bar per answer, named ones first (grouped by engine), skipping unanswered', () => {
    const bars = answerBars({
      engines: ['chatgpt', 'claude'],
      prompts: [
        { id: 1, prompt: 'a', visibility: 50, avgPosition: 2, hits: ['missed', 'named'] },
        { id: 2, prompt: 'b', visibility: 50, avgPosition: 3, hits: ['named', 'none'] },
      ],
      named: 2,
    })
    expect(bars.map(b => [b.prompt, b.engine, b.named])).toEqual([
      ['b', 'chatgpt', true],
      ['a', 'claude', true],
      ['a', 'chatgpt', false],
    ])
  })
})

describe('engineSummary with no mentions', () => {
  it('names no best engine and no average rank when no engine names you', () => {
    const summary = engineSummary([
      { engine: 'chatgpt', value: 0, previous: null, rank: null, of: 6 },
      { engine: 'google', value: 0, previous: null, rank: null, of: 1 },
    ])
    expect(summary.best).toBeUndefined()
    expect(summary.averageRank).toBeNull()
  })
})

describe('answerBars and Google', () => {
  it('leaves Google search rows out, as the AI visibility card does', () => {
    const bars = answerBars({
      engines: ['chatgpt', 'google'],
      prompts: [{ id: 1, prompt: 'a', visibility: 50, avgPosition: 1, hits: ['missed', 'named'] }],
      named: 1,
    })
    expect(bars.map(b => b.engine)).toEqual(['chatgpt'])
  })
})

describe('answerBars engine order', () => {
  it('groups named answers by the engine card order', () => {
    const bars = answerBars(
      {
        engines: ['chatgpt', 'claude'],
        prompts: [
          { id: 1, prompt: 'a', visibility: 100, avgPosition: 1, hits: ['named', 'named'] },
          { id: 2, prompt: 'b', visibility: 100, avgPosition: 1, hits: ['named', 'named'] },
        ],
        named: 2,
      },
      ['claude', 'chatgpt'],
    )
    expect(bars.map(b => b.engine)).toEqual(['claude', 'claude', 'chatgpt', 'chatgpt'])
  })
})

function answers(engines: string[], rows: EngineHit[][]): PromptPerformance {
  return {
    engines,
    named: rows.filter(hits => hits.includes('named')).length,
    prompts: rows.map((hits, id) => ({
      id,
      prompt: `p${id}`,
      visibility: 0,
      avgPosition: null,
      hits,
    })),
  }
}

interface Place {
  rank: number | null
  of: number | null
}

const NO_PLACE: Place = { rank: null, of: null }

function snap(engine: string, value: number, place: Place = NO_PLACE): EngineEntry {
  return { engine, value, previous: null, ...place }
}

describe('engineBreakdownFromAnswers', () => {
  // Perplexity and Claude name you in 4 of 5 prompts, Gemini in none, ChatGPT has not answered.
  const live = answers(
    ['perplexity', 'claude', 'gemini'],
    [
      ['named', 'named', 'missed'],
      ['named', 'named', 'missed'],
      ['named', 'named', 'missed'],
      ['named', 'named', 'missed'],
      ['missed', 'missed', 'missed'],
    ],
  )
  const snapshot = [
    snap('chatgpt', 40, { rank: 6, of: 8 }),
    snap('perplexity', 0, { rank: 2, of: 4 }),
    snap('claude', 0, { rank: 2, of: 4 }),
    snap('gemini', 16.7, { rank: 1, of: 3 }),
  ]

  it('takes each engine visibility from the answers Prompt performance shows', () => {
    const engines = engineBreakdownFromAnswers(live, snapshot)
    expect(engines.map(e => [e.engine, e.value])).toEqual([
      ['perplexity', 80],
      ['claude', 80],
      ['gemini', 0],
    ])
  })

  it('leaves out an engine that has not answered, whatever the snapshot says', () => {
    expect(engineBreakdownFromAnswers(live, snapshot).some(e => e.engine === 'chatgpt')).toBe(false)
  })

  it('drops the rank and change when the snapshot number is a different one', () => {
    const [first] = engineBreakdownFromAnswers(live, snapshot)
    expect(first).toEqual({ engine: 'perplexity', value: 80, previous: null, rank: null, of: null })
  })

  it('keeps the rank and change when the snapshot says the same number', () => {
    const same = [{ ...snap('claude', 80, { rank: 2, of: 4 }), previous: 60 }]
    const claude = engineBreakdownFromAnswers(live, same).find(e => e.engine === 'claude')
    expect(claude).toEqual({ engine: 'claude', value: 80, previous: 60, rank: 2, of: 4 })
  })

  it('rounds to one decimal and matches engines however they are spelt', () => {
    const six = answers(
      ['ChatGPT'],
      [['named'], ['missed'], ['missed'], ['missed'], ['missed'], ['missed']],
    )
    const [chatgpt] = engineBreakdownFromAnswers(six, [snap('chatgpt', 16.7, { rank: 3, of: 5 })])
    expect(chatgpt).toEqual({ engine: 'chatgpt', value: 16.7, previous: null, rank: 3, of: 5 })
  })

  it('is empty without any answers', () => {
    expect(engineBreakdownFromAnswers(answers([], []), snapshot)).toEqual([])
  })
})

describe('engineSummary with engines that have no rank', () => {
  it('averages only the ranks there are, and has none when no engine has one', () => {
    const some = [
      snap('a', 10),
      snap('b', 20, { rank: 2, of: 4 }),
      snap('c', 30, { rank: 4, of: 4 }),
    ]
    expect(engineSummary(some).averageRank).toBe(3)
    expect(engineSummary([snap('a', 10)]).averageRank).toBeNull()
  })
})
