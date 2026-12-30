import { describe, expect, it } from 'vitest'

import { allowanceNote } from './allowance-note'

describe('allowanceNote', () => {
  it('says nothing when the plan has no cap', () => {
    expect(allowanceNote({ cap: 0, used: 12, remaining: null })).toBeNull()
    expect(allowanceNote(undefined)).toBeNull()
    expect(allowanceNote(null)).toBeNull()
  })

  it('says how many drafts are left', () => {
    expect(allowanceNote({ cap: 5, used: 2, remaining: 3 })).toBe('3 of 5 drafts left this month.')
  })

  it('says when they are all used and never goes negative', () => {
    expect(allowanceNote({ cap: 5, used: 5, remaining: 0 })).toBe(
      'You have used all 5 drafts this month.',
    )
    expect(allowanceNote({ cap: 5, used: 9, remaining: 0 })).toBe(
      'You have used all 5 drafts this month.',
    )
  })
})
