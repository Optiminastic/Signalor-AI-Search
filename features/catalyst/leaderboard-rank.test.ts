import { describe, expect, it } from 'vitest'

import { rankLeaders } from '@/features/catalyst/leaderboard-rank'
import type { LeaderEntry } from '@/features/catalyst/overview-metrics'

const OF = 24
function entry(name: string, named: number, isBrand = false): LeaderEntry {
  return {
    key: name,
    name,
    domain: '',
    isBrand,
    value: Math.round((named / OF) * 1000) / 10,
    previous: null,
    color: '#a1a1aa',
    named,
    of: OF,
  }
}

const names = (entries: LeaderEntry[]): string[] => rankLeaders(entries).map(r => r.entry.name)
const ranks = (entries: LeaderEntry[]): number[] => rankLeaders(entries).map(r => r.rank)

describe('rankLeaders', () => {
  it('ranks by visibility, highest first, whatever order they arrive in', () => {
    const list = [entry('Peec', 7), entry('Otterly', 10), entry('Profound', 8)]
    expect(names(list)).toEqual(['Otterly', 'Profound', 'Peec'])
    expect(ranks(list)).toEqual([1, 2, 3])
  })

  it('is not moved by anything but visibility, such as the order of the input', () => {
    const a = [entry('You', 3, true), entry('Rival', 5)]
    const b = [entry('Rival', 5), entry('You', 3, true)]
    expect(names(a)).toEqual(names(b))
  })

  it('gives tied brands the same rank, and the next brand skips the places taken', () => {
    const list = [entry('Beta', 8), entry('Alpha', 8), entry('Gamma', 2), entry('Top', 10)]
    expect(names(list)).toEqual(['Top', 'Alpha', 'Beta', 'Gamma'])
    expect(ranks(list)).toEqual([1, 2, 2, 4])
  })

  it('does not put your own brand first on a tie', () => {
    const list = [entry('Zed', 5), entry('You', 5, true), entry('Abe', 5)]
    expect(names(list)).toEqual(['Abe', 'You', 'Zed'])
    expect(ranks(list)).toEqual([1, 1, 1])
  })

  it('lists brands nobody named together at the bottom', () => {
    const list = [entry('Mid', 3), entry('None B', 0), entry('None A', 0)]
    expect(names(list)).toEqual(['Mid', 'None A', 'None B'])
    expect(ranks(list)).toEqual([1, 2, 2])
  })

  it('falls back to the percentage when the counts are not known', () => {
    const plain = (name: string, value: number): LeaderEntry => ({
      key: name,
      name,
      domain: '',
      isBrand: false,
      value,
      previous: null,
      color: '#a1a1aa',
    })
    expect(names([plain('Low', 10), plain('High', 30)])).toEqual(['High', 'Low'])
  })

  it('returns nothing for an empty board', () => {
    expect(rankLeaders([])).toEqual([])
  })
})

describe('the reason given for a rank', () => {
  const board = rankLeaders([entry('Otterly', 10), entry('Profound', 8), entry('You', 0, true)])
  const why = (name: string): string => board.find(r => r.entry.name === name)?.why ?? ''

  it('states the formula with the counts, so it can be checked', () => {
    expect(why('Otterly')).toContain('named in 10 of 24 tracked responses (41.7%)')
  })

  it('says how far ahead the leader is', () => {
    expect(why('Otterly')).toContain('#1')
    expect(why('Otterly')).toContain('8.4 points ahead of Profound')
  })

  it('says how far behind a lower brand is, and behind whom', () => {
    expect(why('Profound')).toContain('#2')
    expect(why('Profound')).toContain('8.4 points behind Otterly')
  })

  it('explains a brand nobody named', () => {
    expect(why('You')).toContain('named in 0 of 24 tracked responses (0%)')
    expect(why('You')).toContain('33.3 points behind Profound')
  })

  it('says who a brand is tied with and how ties are listed', () => {
    const tied = rankLeaders([entry('Peec', 8), entry('Profound', 8)])
    expect(tied[0]?.why).toContain('Tied at #1 with Profound')
    expect(tied[0]?.why).toContain('listed alphabetically')
    expect(tied[1]?.why).toContain('Tied at #1 with Peec')
  })

  it('still reads sensibly without counts', () => {
    const [only] = rankLeaders([
      {
        key: 'x',
        name: 'X',
        domain: '',
        isBrand: false,
        value: 12.5,
        previous: null,
        color: '#000',
      },
    ])
    expect(only?.why).toContain('AI visibility 12.5%')
  })
})
