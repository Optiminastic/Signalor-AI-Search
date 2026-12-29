import { describe, expect, it } from 'vitest'

import {
  CAMPAIGN_ENGINES,
  FACTS,
  HERO_TEXT,
  FAQ,
  SIGNAL_CARDS,
} from '@/features/site/components/campaign/content'
import { TRY_STEPS } from '@/features/site/components/campaign/try-content'

describe('campaign facts', () => {
  it('lists the four engines in order', () => {
    expect(CAMPAIGN_ENGINES).toEqual(['ChatGPT', 'Perplexity', 'Claude', 'Gemini'])
  })

  it('counts 4 AI engines and 10 GEO pillars', () => {
    const value = (label: RegExp): string | undefined => FACTS.find(f => label.test(f.label))?.value
    expect(value(/engines/i)).toBe('4')
    expect(value(/pillars/i)).toBe('10')
  })

  it('never says 8 engines, in the hero text or anywhere else on the pages', () => {
    expect(HERO_TEXT).not.toMatch(/\b[0-9]+ AI engines/)
    const everything = JSON.stringify([HERO_TEXT, FACTS, SIGNAL_CARDS, TRY_STEPS])
    expect(everything).not.toMatch(/\b8 AI engines|\beight\b/i)
  })

  it('lists only the four engines in the FAQ', () => {
    const faq = JSON.stringify(FAQ)
    expect(faq).toContain('four AI engines')
    expect(faq).not.toMatch(/Grok|DeepSeek|Copilot|AI Overviews/)
  })

  it('says ten GEO pillars, never five', () => {
    const everything = JSON.stringify([FACTS, TRY_STEPS])
    expect(everything).not.toMatch(/\bfive GEO pillars|\b5 GEO pillars/i)
    expect(JSON.stringify(TRY_STEPS)).toContain('ten GEO pillars')
  })
})
