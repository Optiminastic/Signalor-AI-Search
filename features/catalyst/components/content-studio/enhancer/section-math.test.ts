import { describe, expect, it } from 'vitest'

import type { PageSection, PageSectionAudit } from '@/lib/api/content-sections'

import { addedSummary, hasGap, scoreWithApplied, sectionsCsv } from './section-math'

function section(index: number, over: Partial<PageSection> = {}): PageSection {
  return {
    index,
    code: `S${index + 1}`,
    heading: `Heading ${index + 1}`,
    format: 'prose',
    format_label: 'Prose (1 paragraph)',
    guardrail: 'Keep it prose.',
    gap: 'Missing "boutique hotel".',
    blocks: [{ index: 0, tag: 'p', text: 'Old text' }],
    edits: [{ block: 0, current: 'Old text', proposed: 'New, "better" text', segments: [] }],
    targets_total: 2,
    targets_present: 0,
    added: { primary: 2, local: 0, link: 1 },
    fixes: [],
    ...over,
  }
}

const AUDIT: PageSectionAudit = {
  url: 'https://bandra.example/',
  title: 'Bandra House',
  score: 25,
  sections: [section(0), section(1, { targets_present: 1, edits: [] })],
  check_passed: true,
  check_issues: [],
  actions_linked: true,
  scanned_at: null,
  previous: null,
  needs_facts: [],
}

describe('section math', () => {
  it('raises the score as sections are applied', () => {
    expect(scoreWithApplied(AUDIT, new Set())).toBe(25)
    expect(scoreWithApplied(AUDIT, new Set([0]))).toBe(75)
  })

  it('treats a page with no targets as fully covered', () => {
    expect(scoreWithApplied({ ...AUDIT, sections: [] }, new Set())).toBe(100)
  })

  it('shows a gap only while a rewrite is waiting', () => {
    expect(hasGap(AUDIT.sections[0], false)).toBe(true)
    expect(hasGap(AUDIT.sections[0], true)).toBe(false)
    expect(hasGap(AUDIT.sections[1], false)).toBe(false)
  })

  it('summarises what a rewrite adds', () => {
    expect(addedSummary(AUDIT.sections[0])).toBe('+2 Primary · +1 Link')
  })

  it('exports one quoted CSV row per rewrite', () => {
    const lines = sectionsCsv(AUDIT).split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[1]).toBe(
      'S1,Heading 1,Prose (1 paragraph),"Missing ""boutique hotel"".",Old text,"New, ""better"" text"',
    )
  })
})
