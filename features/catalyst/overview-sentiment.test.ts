import { describe, expect, it } from 'vitest'

import {
  scoreBand,
  sentimentBreakdown,
  toneOf,
  toneShare,
} from '@/features/catalyst/overview-sentiment'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

function result(engine: string, mentioned: boolean, sentiment: string): PromptEngineResult {
  return {
    id: 0,
    engine,
    engineLabel: engine,
    mentioned,
    sentiment,
    position: null,
    snippet: '',
    checkedAt: '',
    confidence: null,
    citations: [],
    brandCited: false,
  }
}

function prompt(results: PromptEngineResult[]): TrackedPrompt {
  return {
    id: 1,
    prompt: 'p',
    isCustom: false,
    intent: '',
    promptType: '',
    score: 0,
    visibility: 0,
    avgPosition: null,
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

describe('sentimentBreakdown', () => {
  const prompts = [
    prompt([result('chatgpt', true, 'positive'), result('claude', true, 'Negative')]),
    prompt([result('chatgpt', true, 'neutral'), result('claude', false, 'positive')]),
    prompt([result('chatgpt', true, ''), result('claude', true, 'positive')]),
  ]

  it('counts the tone of answers that name you, ignoring the rest', () => {
    expect(sentimentBreakdown(prompts).overall).toEqual({
      notIdentified: 1,
      neutral: 1,
      negative: 1,
      positive: 2,
      total: 5,
    })
  })

  it('splits by engine in the engine card order', () => {
    const { byEngine } = sentimentBreakdown(prompts, ['claude', 'chatgpt'])
    expect(byEngine.map(e => e.engine)).toEqual(['claude', 'chatgpt'])
    expect(byEngine[0]?.split).toEqual({
      notIdentified: 0,
      neutral: 0,
      negative: 1,
      positive: 1,
      total: 2,
    })
  })

  it('is empty without answers', () => {
    expect(sentimentBreakdown([])).toEqual({
      overall: { notIdentified: 0, neutral: 0, negative: 0, positive: 0, total: 0 },
      byEngine: [],
    })
  })
})

describe('tone helpers', () => {
  it('reads a missing or unknown sentiment as not identified', () => {
    expect([toneOf('POSITIVE'), toneOf('negative'), toneOf('neutral'), toneOf('')]).toEqual([
      'positive',
      'negative',
      'neutral',
      'notIdentified',
    ])
  })

  it('gives shares and bands', () => {
    expect(
      toneShare({ notIdentified: 0, neutral: 1, negative: 2, positive: 1, total: 4 }, 'negative'),
    ).toBe(50)
    expect(
      toneShare({ notIdentified: 0, neutral: 0, negative: 0, positive: 0, total: 0 }, 'positive'),
    ).toBe(0)
    expect([scoreBand(74), scoreBand(50), scoreBand(39)]).toEqual([
      'positive',
      'neutral',
      'negative',
    ])
  })
})
