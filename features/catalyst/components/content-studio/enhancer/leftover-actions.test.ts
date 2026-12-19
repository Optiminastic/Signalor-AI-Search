import { describe, expect, it } from 'vitest'

import type { PageSection, PageSectionAudit } from '@/lib/api/content-sections'

import { leftoverActions } from './LeftoverActions'

const section = (fixes: number[], edits = 1): PageSection => ({
  index: 0,
  code: 'S1',
  heading: 'Intro',
  format: 'prose',
  format_label: 'Prose',
  guardrail: '',
  gap: '',
  blocks: [],
  edits: Array.from({ length: edits }, () => ({
    block: 0,
    current: 'a',
    proposed: 'b',
    segments: [],
  })),
  targets_total: 0,
  targets_present: 0,
  added: { primary: 0, local: 0, link: 0 },
  fixes,
})

const audit = (sections: PageSection[]): PageSectionAudit => ({
  url: 'https://x.example/',
  title: '',
  score: 0,
  sections,
  check_passed: true,
  check_issues: [],
  actions_linked: true,
  scanned_at: null,
  previous: null,
  needs_facts: [{ action_id: 2, missing: 'fabric weight' }],
})

const findings = [1, 2, 3].map(id => ({ action_id: id, title: `Action ${id}`, description: '' }))

describe('leftoverActions', () => {
  it('leaves out actions a section rewrite fixes and names the facts the rest need', () => {
    const left = leftoverActions(audit([section([1])]), findings)
    expect(left.map(l => [l.finding.action_id, l.missing])).toEqual([
      [2, 'fabric weight'],
      [3, ''],
    ])
  })

  it('does not count a section with no kept rewrite as fixing anything', () => {
    const left = leftoverActions(audit([section([1], 0)]), findings)
    expect(left.map(l => l.finding.action_id)).toEqual([1, 2, 3])
  })

  it('reads every action as unmatched on a scan saved before actions were linked', () => {
    const old = { ...audit([section([])]), actions_linked: false, needs_facts: [] }
    expect(leftoverActions(old, findings).map(l => l.missing)).toEqual(['', '', ''])
  })
})
