import { describe, expect, it } from 'vitest'

import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import {
  bulkCounts,
  pageCount,
  pageRows,
  toggleAll,
  toggleId,
} from '@/features/catalyst/plan/plan-table'

describe('selection', () => {
  it('toggles one row on and off', () => {
    const on = toggleId(new Set(), 'sample-2')
    expect([...on]).toEqual(['sample-2'])
    expect([...toggleId(on, 'sample-2')]).toEqual([])
  })

  it('selects every visible row, then clears them', () => {
    const all = toggleAll(new Set(), SAMPLE_DELIVERABLES)
    expect(all.size).toBe(5)
    expect(toggleAll(all, SAMPLE_DELIVERABLES).size).toBe(0)
  })

  it('counts what the bulk bar can share and verify', () => {
    const picked = new Set(['sample-2', 'sample-4', 'sample-5', 'sample-1'])
    expect(bulkCounts(picked, SAMPLE_DELIVERABLES)).toEqual({ share: 1, verify: 2 })
  })
})

describe('paging', () => {
  const rows = Array.from({ length: 23 }, (_, i) => i)

  it('splits rows into pages of ten', () => {
    expect(pageCount(23)).toBe(3)
    expect(pageRows(rows, 3)).toEqual([20, 21, 22])
  })

  it('clamps a page past the end and always has one page', () => {
    expect(pageRows(rows, 9)).toEqual([20, 21, 22])
    expect(pageCount(0)).toBe(1)
  })
})
