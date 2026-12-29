import { describe, expect, it } from 'vitest'

import {
  coverageLine,
  engineNames,
  startLabel,
} from '@/features/catalyst/components/backlinks/peek-words'
import type { FirstWins } from '@/lib/api/prompts'

const prompt = (id: number, buying: boolean): FirstWins['prompts'][number] => ({
  id,
  text: `p${String(id)}`,
  buying_intent: buying,
  answered_by: [],
})

describe('peek words', () => {
  it('names the engines', () => {
    expect(engineNames(['perplexity', 'chatgpt'])).toBe('Perplexity and ChatGPT')
    expect(engineNames(['other'])).toBe('other')
  })

  it('labels the button as the first ask, then as a retry once answers are in', () => {
    const fresh = {
      status: 'partial',
      engines: [],
      prompts: [prompt(1, true)],
      wins: [],
    } satisfies FirstWins
    const answered = {
      ...fresh,
      prompts: [{ ...prompt(1, true), answered_by: ['chatgpt'] }],
    } satisfies FirstWins
    expect(startLabel(fresh)).toBe('Check my top 3 buying prompts')
    expect(startLabel(answered)).toBe('Try the missing answers again')
  })

  it('says it asked buying prompts when all were buying', () => {
    const peek = {
      status: 'ready',
      engines: ['chatgpt', 'perplexity'],
      prompts: [prompt(1, true), prompt(2, true), prompt(3, true)],
      wins: [],
    } satisfies FirstWins
    expect(coverageLine(peek)).toBe('Asked ChatGPT and Perplexity your 3 top buying prompts.')
  })

  it('says so when stand-in prompts were used', () => {
    const peek = {
      status: 'ready',
      engines: ['chatgpt'],
      prompts: [prompt(1, true), prompt(2, false)],
      wins: [],
    } satisfies FirstWins
    expect(coverageLine(peek)).toContain('1 buying, the rest stand in')
  })
})
