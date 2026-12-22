import { describe, expect, it } from 'vitest'

import type { PageSection, PageSectionAudit } from '@/lib/api/content-sections'
import type { EditChoice } from '@/stores/useEnhancerChoicesStore'

import {
  changeKinds,
  choicesCsv,
  editKey,
  plannedChanges,
  statusOf,
  whereInSection,
} from './edit-choices'

const SCOPE = { slug: 'shop', url: 'https://shop.example/' }

const SECTION: PageSection = {
  index: 1,
  code: 'S2',
  heading: 'Gifts for every occasion',
  format: 'list',
  format_label: 'Bullet list (3 items)',
  guardrail: '',
  gap: '',
  blocks: [
    { index: 0, tag: 'li', text: 'Christmas' },
    { index: 1, tag: 'li', text: 'Express dispatch in 1-3 days' },
    { index: 2, tag: 'li', text: 'Christmas gifts, made to order' },
  ],
  edits: [
    {
      block: 1,
      current: 'Express dispatch in 1-3 days',
      proposed: 'Custom gifts online dispatched in 1-3 days',
      segments: [
        { kind: 'primary', text: 'Custom gifts online' },
        { kind: 'text', text: ' dispatched in 1-3 days' },
      ],
    },
    {
      block: 2,
      current: 'Christmas gifts, made to order',
      proposed: 'Personalized Christmas gifts, made to order',
      segments: [
        { kind: 'link', text: 'Personalized Christmas gifts', path: '/collections/christmas' },
      ],
    },
  ],
  targets_total: 2,
  targets_present: 0,
  added: { primary: 1, local: 0, link: 1 },
  fixes: [],
}

function lookupFrom(
  map: Record<number, EditChoice>,
): (e: PageSection['edits'][number]) => EditChoice {
  return e => map[e.block] ?? {}
}

describe('edit choices', () => {
  it('only accepted changes are planned; waiting and skipped ones never go on the site', () => {
    const none = plannedChanges({ sections: [SECTION], lookup: lookupFrom({}), scope: SCOPE })
    expect(none).toHaveLength(0)
    const some = plannedChanges({
      sections: [SECTION],
      lookup: lookupFrom({ 1: { decision: 'accept' }, 2: { decision: 'skip' } }),
      scope: SCOPE,
    })
    expect(some.map(c => c.current)).toEqual(['Express dispatch in 1-3 days'])
  })

  it('uses the owner edit as the new text and says so', () => {
    const lookup = lookupFrom({ 1: { decision: 'accept', text: 'Gifts shipped in 1-3 days' } })
    const [change] = plannedChanges({ sections: [SECTION], lookup, scope: SCOPE })
    expect(change.next).toBe('Gifts shipped in 1-3 days')
    expect(change.kinds).toEqual(['Your own wording replaces the text'])
  })

  it('says where each change is and what it adds', () => {
    expect(whereInSection(SECTION, SECTION.edits[0])).toBe('List item 2 of 3')
    expect(changeKinds(SECTION.edits[0], {})).toEqual(['Adds keyword "Custom gifts online"'])
    expect(changeKinds(SECTION.edits[1], {})[0]).toBe(
      'Adds a link on "Personalized Christmas gifts" to /collections/christmas',
    )
  })

  it('sends a link only while its words are still in the text being applied', () => {
    const accept = lookupFrom({ 2: { decision: 'accept' } })
    const [kept] = plannedChanges({ sections: [SECTION], lookup: accept, scope: SCOPE })
    expect(kept.links).toEqual([
      { text: 'Personalized Christmas gifts', path: '/collections/christmas' },
    ])
    const edited = lookupFrom({ 2: { decision: 'accept', text: 'Christmas gifts, made for you' } })
    const [dropped] = plannedChanges({ sections: [SECTION], lookup: edited, scope: SCOPE })
    expect(dropped.links).toEqual([])
  })

  it('an applied change is no longer planned and keeps the same key after a rescan', () => {
    expect(statusOf({ decision: 'accept', appliedAt: 'x' })).toBe('applied')
    expect(editKey(SCOPE, SECTION.edits[0])).toBe(editKey(SCOPE, { ...SECTION.edits[0], block: 9 }))
  })

  it('the CSV carries every change with the decision and the text to apply', () => {
    const audit = { url: SCOPE.url, sections: [SECTION] } as unknown as PageSectionAudit
    const csv = choicesCsv(
      audit,
      lookupFrom({ 1: { decision: 'accept' }, 2: { decision: 'skip' } }),
    )
    const lines = csv.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[1]).toContain('Accepted')
    expect(lines[2]).toContain('Skipped')
  })
})
