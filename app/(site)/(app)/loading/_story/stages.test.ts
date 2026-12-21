import { describe, expect, it } from 'vitest'

import { furthest, stageFor } from './stages'

const at = (phase: string, progress = 50, status = 'analyzing'): ReturnType<typeof stageFor> =>
  stageFor({ status, progress, phase })

describe('stageFor', () => {
  it('reads the Site Audit phase: crawlers, then prompts, then Lighthouse', () => {
    expect(at('Starting the site audit', 2, 'crawling')).toBe('crawling')
    expect(at('Running CodoSEO, SiteOne, LibreCrawl, Lighthouse, Prompts')).toBe('crawling')
    expect(at('Running Lighthouse, Prompts')).toBe('preparing')
    expect(at('Running Lighthouse')).toBe('scoring')
    expect(at('Finishing', 99)).toBe('scoring')
  })

  it('is planning once the run is complete', () => {
    expect(at('', 100, 'complete')).toBe('planning')
  })

  it('falls back to progress for the legacy pipeline', () => {
    expect(at('Fetching your pages', 5)).toBe('crawling')
    expect(at('Asking AI engines (3/10)', 40)).toBe('preparing')
    expect(at('Finding competitors AI engines cite', 70)).toBe('scoring')
    expect(at('Indexing your content', 92)).toBe('planning')
    expect(at('', 30, 'scoring')).toBe('scoring')
  })
})

describe('furthest', () => {
  it('never steps back', () => {
    expect(furthest('scoring', 'preparing')).toBe('scoring')
    expect(furthest('crawling', 'preparing')).toBe('preparing')
  })
})
