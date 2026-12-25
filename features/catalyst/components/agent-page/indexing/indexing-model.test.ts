import { describe, expect, it } from 'vitest'

import { total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  changeFigure,
  fixableCount,
  indexedShare,
  indexSplit,
  reasonSplit,
} from '@/features/catalyst/components/agent-page/indexing/indexing-model'
import type { IndexingReason } from '@/lib/api/agent-mode-indexing'

const reason = (key: string, count: number, fixable: boolean): IndexingReason => ({
  key,
  label: key,
  explanation: '',
  fixable,
  count,
  urls: [],
})

const REASONS = [
  reason('crawled', 4, false),
  reason('noindex', 7, true),
  reason('redirect', 2, true),
  reason('soft_404', 1, false),
  reason('other', 1, false),
]

describe('indexSplit', () => {
  it('splits the checked pages into on Google and not', () => {
    const slices = indexSplit({ indexed: 41, notIndexed: 11 })
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['indexed', 41],
      ['not_indexed', 11],
    ])
    expect(total(slices)).toBe(52)
  })

  it('gives the share on Google as a whole percent, 0 when nothing was checked', () => {
    expect(indexedShare({ indexed: 41, notIndexed: 11 })).toBe(79)
    expect(indexedShare({ indexed: 0, notIndexed: 0 })).toBe(0)
  })
})

describe('reasonSplit', () => {
  it('orders reasons by how many pages they hold, without changing the input', () => {
    const slices = reasonSplit(REASONS)
    expect(slices.map(s => [s.key, s.count])).toEqual([
      ['noindex', 7],
      ['crawled', 4],
      ['redirect', 2],
      ['soft_404', 1],
      ['other', 1],
    ])
    expect(REASONS[0].key).toBe('crawled')
  })

  it('gives the leading reasons their own colour and the rest a shared one', () => {
    const colors = reasonSplit(REASONS).map(s => s.color)
    expect(new Set(colors.slice(0, 4)).size).toBe(4)
    expect(colors[4]).toBe('var(--cat-ink-3)')
  })

  it('counts the pages the owner can fix', () => {
    expect(fixableCount(REASONS)).toBe(9)
    expect(fixableCount([])).toBe(0)
  })
})

describe('changeFigure', () => {
  it('reads as a signed figure, and says when pages fell off', () => {
    expect(changeFigure(3)).toEqual({ value: '+3', note: 'since last week', fell: false })
    expect(changeFigure(-2)).toEqual({ value: '-2', note: 'since last week', fell: true })
  })

  it('covers the first check and a week with no change', () => {
    expect(changeFigure(null).note).toBe('first check')
    expect(changeFigure(0).note).toBe('no change since last week')
  })
})
