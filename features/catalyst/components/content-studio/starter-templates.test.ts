import { describe, expect, it } from 'vitest'

import { articleSettingsSchema } from '@/lib/api/content-studio'

import { fillFromPrompts, STARTER_TEMPLATES, suggestStarter } from './starter-templates'

const base = articleSettingsSchema.parse({
  content: {},
  knowledge: {},
  formatting: {},
  structure: {},
  linking: {},
  images: {},
  translate: {},
  videos: {},
})

describe('starter templates', () => {
  it('suggests one from the prompts wording', () => {
    expect(suggestStarter(['oak vs teak for dining tables'])).toBe('starter-comparison')
    expect(suggestStarter(['best SUVs for families'])).toBe('starter-best-of')
    expect(suggestStarter(['how to oil an oak table'])).toBe('starter-how-to')
    expect(suggestStarter(['what is a returnship program'])).toBe('starter-explainer')
    expect(suggestStarter(['how to choose a 3D printer'])).toBe('starter-buying-guide')
    expect(suggestStarter(['customer story: a bakery doubled orders'])).toBe('starter-case-study')
    expect(suggestStarter(['we launched same-day delivery'])).toBe('starter-news')
  })

  it('each starter changes the content setup and keeps the rest', () => {
    const comparison = STARTER_TEMPLATES[1].apply(base)
    expect(comparison.content.article_type).toBe('comparison')
    expect(comparison.formatting.tables).toBe(true)
    expect(comparison.images).toEqual(base.images)
  })

  it('puts the prompts into the notes for the writer', () => {
    const filled = fillFromPrompts(base, ['how to oil oak', 'oak vs teak'])
    expect(filled.knowledge.notes).toContain('- how to oil oak\n- oak vs teak')
    expect(fillFromPrompts(base, [])).toBe(base)
  })
})
