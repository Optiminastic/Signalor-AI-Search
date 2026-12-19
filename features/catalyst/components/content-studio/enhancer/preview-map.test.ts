// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'

import type { PageSection } from '@/lib/api/content-sections'

import { gapsLabel, locateSections, readinessOf, sectionNumber } from './preview-map'

function section(index: number, over: Partial<PageSection> = {}): PageSection {
  return {
    index,
    code: `S${index + 1}`,
    heading: `Heading ${index + 1}`,
    format: 'prose',
    format_label: '2-col',
    guardrail: '',
    gap: '',
    blocks: [],
    edits: [{ block: 0, current: 'Old', proposed: 'New', segments: [] }],
    targets_total: 4,
    targets_present: 0,
    added: { primary: 0, local: 0, link: 0 },
    fixes: [],
    ...over,
  }
}

const PAGE = `<main>
  <section id="hero"><div><h1>Invest in   everything</h1><p>Online platform to invest in stocks.</p></div></section>
  <section id="trust"><h2>Trust with confidence</h2><ul><li>Free equity delivery</li></ul></section>
  <section id="other"><h2>Not scanned</h2></section>
</main>`

describe('readiness and labels', () => {
  it('rates a section by the share of target phrases it covers', () => {
    expect(readinessOf(section(0), false)).toBe('low')
    expect(readinessOf(section(0, { targets_present: 3 }), false)).toBe('review')
    expect(readinessOf(section(0, { targets_present: 4 }), false)).toBe('ready')
    expect(readinessOf(section(0, { edits: [] }), false)).toBe('low')
    expect(readinessOf(section(0, { edits: [], targets_total: 0 }), false)).toBe('ready')
    expect(readinessOf(section(0), true)).toBe('applied')
  })

  it('counts copy gaps and numbers sections from 01', () => {
    expect(gapsLabel(section(0), false)).toBe('1 copy gap')
    expect(gapsLabel(section(0), true)).toBe('No gaps')
    expect(gapsLabel(section(0, { edits: [] }), false)).toBe('No safe rewrite')
    expect(gapsLabel(section(0, { edits: [], targets_present: 4 }), false)).toBe('No gaps')
    expect(sectionNumber(0)).toBe('01')
    expect(sectionNumber(11)).toBe('12')
  })
})

describe('locateSections', () => {
  it('finds each section by its text and outlines its own block, not its neighbours', () => {
    document.body.innerHTML = PAGE
    const sections = [
      section(0, { blocks: [{ index: 0, tag: 'h1', text: 'Invest in everything' }] }),
      section(1, { blocks: [{ index: 0, tag: 'h2', text: 'Trust with confidence' }] }),
    ]
    const roots = locateSections(document, sections)
    expect(roots.get(0)?.id).toBe('hero')
    expect(roots.get(1)?.id).toBe('trust')
  })

  it('skips sections whose text is not on the page', () => {
    document.body.innerHTML = PAGE
    const roots = locateSections(document, [
      section(0, { blocks: [{ index: 0, tag: 'h2', text: 'Gone' }] }),
    ])
    expect(roots.size).toBe(0)
  })
})
