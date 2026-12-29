import { describe, expect, it } from 'vitest'

import { FREE_KIT } from '@/features/catalyst/components/backlinks/free-kit/free-kit-data'
import {
  doneCount,
  isSiteDone,
  kitProgress,
  parseTicks,
  tickKey,
} from '@/features/catalyst/components/backlinks/free-kit/free-kit-progress'

const G2 = FREE_KIT[0]

describe('free kit data', () => {
  it('lists the nine profiles from the plan, each with steps and a link', () => {
    expect(FREE_KIT.map(s => s.name)).toEqual([
      'G2',
      'Capterra',
      'Trustpilot',
      'Crunchbase',
      'AlternativeTo',
      'Behance',
      'Issuu',
      'Medium',
      'Quora',
    ])
    for (const site of FREE_KIT) {
      expect(site.url).toMatch(/^https:\/\//)
      expect(site.steps.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('has unique ids', () => {
    expect(new Set(FREE_KIT.map(s => s.id)).size).toBe(FREE_KIT.length)
  })
})

describe('free kit progress', () => {
  it('counts ticked steps for a profile', () => {
    const ticks = new Set([tickKey('g2', 0), tickKey('g2', 2), tickKey('capterra', 0)])
    expect(doneCount(G2, ticks)).toBe(2)
    expect(isSiteDone(G2, ticks)).toBe(false)
  })

  it('marks a profile done when every step is ticked', () => {
    const ticks = new Set(G2.steps.map((_, i) => tickKey('g2', i)))
    expect(isSiteDone(G2, ticks)).toBe(true)
    expect(kitProgress(FREE_KIT, ticks).sitesDone).toBe(1)
  })

  it('reports 0 percent with nothing ticked and 100 with everything ticked', () => {
    expect(kitProgress(FREE_KIT, new Set()).percent).toBe(0)
    const all = new Set(FREE_KIT.flatMap(s => s.steps.map((_, i) => tickKey(s.id, i))))
    expect(kitProgress(FREE_KIT, all)).toEqual({ sitesDone: FREE_KIT.length, percent: 100 })
  })

  it('handles an empty list without dividing by zero', () => {
    expect(kitProgress([], new Set()).percent).toBe(0)
  })

  it('reads saved ticks safely', () => {
    expect([...parseTicks('["g2:0","g2:1"]')]).toEqual(['g2:0', 'g2:1'])
    expect(parseTicks('[1,"a"]').size).toBe(1)
    expect(parseTicks('not json').size).toBe(0)
    expect(parseTicks(null).size).toBe(0)
  })
})
