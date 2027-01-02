import { describe, expect, it } from 'vitest'

import {
  phoneTab,
  pillarHint,
  standing,
  verdict,
  weakestFirst,
} from '@/features/catalyst/phone-score'
import type { MainPillar } from '@/features/catalyst/pillar-groups'
import type { VisibilityLeader } from '@/lib/api/kpis'

const brand = (visibility: number | null, is_you = false): VisibilityLeader => ({
  name: 'x',
  url: '',
  is_you,
  visibility,
})
const pillar = (key: string, score: number | null): MainPillar => ({
  key,
  label: key,
  score,
  reason: '',
  parts: [],
})

describe('verdict', () => {
  it('turns a score into a word', () => {
    expect([80, 79, 60, 59].map(verdict)).toEqual(['good', 'okay', 'okay', 'weak'])
  })
})

describe('standing', () => {
  it('says who leads, and the place otherwise', () => {
    expect(standing([brand(45, true), brand(12)])?.text).toBe('You lead')
    expect(standing([brand(12), brand(5, true), brand(3)])?.text).toBe('#2 of 3')
  })

  it('claims nothing without a number, a competitor or a clear first place', () => {
    expect(standing([brand(0, true), brand(0)])).toBeNull()
    expect(standing([brand(null, true), brand(4)])).toBeNull()
    expect(standing([brand(45, true)])).toBeNull()
    expect(standing([brand(9, true), brand(9)])).toBeNull()
    expect(standing([])).toBeNull()
  })
})

describe('pillars', () => {
  it('says what a pillar is about, and nothing for an unknown one', () => {
    expect([pillarHint('brand'), pillarHint('new_one')]).toEqual(['AI knows who you are', ''])
  })

  it('puts the weakest first and unmeasured ones last', () => {
    const sorted = weakestFirst([pillar('a', null), pillar('b', 80), pillar('c', 20)])
    expect(sorted.map(p => p.key)).toEqual(['c', 'b', 'a'])
  })
})

describe('phoneTab', () => {
  it('falls back to the score', () => {
    expect([phoneTab('fix'), phoneTab('nope'), phoneTab(null)]).toEqual(['fix', 'score', 'score'])
  })
})
