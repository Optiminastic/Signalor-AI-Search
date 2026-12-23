import { describe, expect, it } from 'vitest'

import type { PageSection, SectionEdit } from '@/lib/api/content-sections'

import { impactOf, reasonFor } from './edit-impact'

const EDIT: SectionEdit = {
  block: 1,
  current: 'Gifts for everyone',
  proposed: 'Personalised gifts in Mumbai, see name planks',
  why: 'Buyers ask for "personalised gifts"; the line never says it.',
  segments: [
    { kind: 'primary', text: 'Personalised gifts' },
    { kind: 'text', text: ' in ' },
    { kind: 'local', text: 'Mumbai' },
    { kind: 'text', text: ', see ' },
    { kind: 'link', text: 'name planks', path: '/collections/planks' },
  ],
}

describe('edit impact', () => {
  it('explains each kind of addition', () => {
    const lines = impactOf(EDIT, {})
    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('"Personalised gifts"')
    expect(lines[1]).toContain('Mumbai')
    expect(lines[2]).toContain('/collections/planks')
  })

  it('says when the owner wrote their own wording', () => {
    expect(impactOf(EDIT, { text: 'My own text' })[0]).toContain('Your own wording')
  })

  it("falls back to the section's gap on older scans", () => {
    const section = { gap: 'Misses "custom gifts".' } as PageSection
    expect(reasonFor({ ...EDIT, why: '' }, section)).toBe('Misses "custom gifts".')
    expect(reasonFor(EDIT, section)).toContain('personalised gifts')
  })
})
