import { describe, expect, it } from 'vitest'

import { boldRuns, findTracker, TRACKER_ENGINES, trackerPath } from './index'

describe('AI visibility tracker content', () => {
  it('has the six engines from the brief, in order, with unique slugs', () => {
    expect(TRACKER_ENGINES.map(engine => engine.slug)).toEqual([
      'chatgpt',
      'google-ai-mode',
      'google-ai-overviews',
      'perplexity',
      'gemini',
      'claude',
    ])
  })

  it.each(TRACKER_ENGINES.map(engine => [engine.slug, engine] as const))(
    '%s is complete',
    (_slug, engine) => {
      expect(engine.features.items).toHaveLength(4)
      expect(engine.table.rows).toHaveLength(5)
      expect(engine.steps).toHaveLength(3)
      expect(engine.shapes).toHaveLength(3)
      expect(engine.missing).toHaveLength(3)
      expect(engine.faq).toHaveLength(6)
      expect(new Set(engine.faq.map(item => item.question)).size).toBe(6)
      expect(engine.seo.title.length).toBeLessThanOrEqual(70)
      expect(engine.seo.description.length).toBeLessThanOrEqual(170)
    },
  )

  it('uses reserved .example domains so no real site is implied', () => {
    const domains = TRACKER_ENGINES.flatMap(engine => engine.example.sources.map(s => s.domain))
    for (const domain of domains) expect(domain.split('/')[0]).toMatch(/\.example$/)
  })

  it('never sends the free-score button to the /explorer marketing page', () => {
    for (const engine of TRACKER_ENGINES) {
      expect(engine.hero.primary.href).not.toBe('/explorer')
      expect(engine.hero.primary.href.startsWith('/')).toBe(true)
    }
  })

  it('does not claim to track Google AI Mode', () => {
    const mode = findTracker('google-ai-mode')
    expect(mode?.status).toBe('soon')
    expect(mode?.notice).toMatch(/coming/i)
    const copy = JSON.stringify(mode)
    expect(copy).not.toMatch(/Signalor\.ai records/)
    expect(copy).not.toMatch(/What we track in/)
  })

  it('builds paths and finds engines', () => {
    expect(trackerPath('claude')).toBe('/ai-visibility-tracker/claude')
    expect(findTracker('nope')).toBeUndefined()
  })

  it('splits **bold** brand markers', () => {
    expect(boldRuns('Try **A** or **B**.')).toEqual([
      { text: 'Try ', bold: false },
      { text: 'A', bold: true },
      { text: ' or ', bold: false },
      { text: 'B', bold: true },
      { text: '.', bold: false },
    ])
  })
})
