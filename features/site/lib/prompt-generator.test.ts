import { describe, expect, it } from 'vitest'

import { cleanField, formatPromptSet, generatePrompts, PROMPT_FIELD_MAX } from './prompt-generator'

const BASE = { brand: 'Acme', category: 'running shoe', customer: 'beginners' }

describe('generatePrompts', () => {
  it('returns null when a required field is missing', () => {
    expect(generatePrompts({ ...BASE, customer: '   ' })).toBeNull()
  })

  it('builds four groups in a fixed order', () => {
    const groups = generatePrompts(BASE)
    expect(groups?.map(g => g.type)).toEqual(['discovery', 'comparison', 'problem', 'brand'])
  })

  it('keeps the brand out of discovery and problem prompts', () => {
    const groups = generatePrompts(BASE) ?? []
    const unbranded = groups.filter(g => g.type === 'discovery' || g.type === 'problem')
    for (const prompt of unbranded.flatMap(g => g.prompts)) expect(prompt).not.toContain('Acme')
  })

  it('uses a placeholder when no competitor is given, and the name when it is', () => {
    const without = generatePrompts(BASE)?.[1]?.prompts[0]
    const withRival = generatePrompts({ ...BASE, competitor: 'Bolt' })?.[1]?.prompts[0]
    expect(without).toBe('Acme vs [competitor]: which is better for beginners?')
    expect(withRival).toBe('Acme vs Bolt: which is better for beginners?')
  })

  it('adds the location to discovery prompts only when given', () => {
    const groups = generatePrompts({ ...BASE, location: 'Leeds' })
    expect(groups?.[0]?.prompts[0]).toBe('What is the best running shoe for beginners in Leeds?')
    expect(generatePrompts(BASE)?.[0]?.prompts[0]).toBe(
      'What is the best running shoe for beginners?',
    )
  })

  it('picks "an" before a vowel', () => {
    const groups = generatePrompts({ ...BASE, category: 'email tool' })
    expect(groups?.[2]?.prompts[0]).toBe('How do I choose an email tool for beginners?')
  })
})

describe('cleanField', () => {
  it('collapses whitespace and caps the length', () => {
    expect(cleanField('  a \n  b ')).toBe('a b')
    expect(cleanField('x'.repeat(200))).toHaveLength(PROMPT_FIELD_MAX)
  })
})

describe('formatPromptSet', () => {
  it('writes upper-case headings with dashed prompts', () => {
    const text = formatPromptSet(generatePrompts(BASE) ?? [])
    expect(text.startsWith('DISCOVERY\n- What is the best running shoe')).toBe(true)
    expect(text).toContain('\n\nBRAND\n- Is Acme good for beginners?')
  })
})
