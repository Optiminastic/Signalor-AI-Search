import { describe, expect, it } from 'vitest'

import { ENGINE_PALETTE, engineColor } from '@/features/catalyst/constants'

describe('engineColor', () => {
  it('gives each engine its own fixed colour, whatever its rank', () => {
    expect(engineColor('perplexity', 4)).toBe('var(--cat-engine-1)')
    expect(engineColor('chatgpt', 0)).toBe('var(--cat-engine-2)')
    expect(engineColor('gemini')).toBe('var(--cat-engine-3)')
    expect(engineColor('claude')).toBe('var(--cat-engine-4)')
    expect(engineColor('copilot')).toBe('var(--cat-engine-5)')
  })

  it('keeps all 8 analysis engines distinct (real case: 5 colours for 8 engines made the bar one colour)', () => {
    const engines = [
      'chatgpt',
      'claude',
      'deepseek',
      'gemini',
      'google',
      'grok',
      'llama',
      'perplexity',
    ]
    expect(new Set(engines.map(e => engineColor(e))).size).toBe(8)
  })

  it('is case-insensitive and cycles the palette for unknown engines', () => {
    expect(engineColor('ChatGPT')).toBe(engineColor('chatgpt'))
    expect(engineColor('newbot', 2)).toBe(ENGINE_PALETTE[2])
    expect(engineColor('newbot', ENGINE_PALETTE.length + 1)).toBe(ENGINE_PALETTE[1])
  })
})
