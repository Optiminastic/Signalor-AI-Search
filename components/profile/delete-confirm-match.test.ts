import { describe, expect, it } from 'vitest'

import { matchesTyped } from './delete-confirm-match'

describe('matchesTyped', () => {
  it('ignores case and surrounding spaces', () => {
    expect(matchesTyped('  Delete My Account ', 'delete my account')).toBe(true)
    expect(matchesTyped('signalor', ' Signalor ')).toBe(true)
  })

  it('does not accept a partial or different text', () => {
    expect(matchesTyped('delete my', 'delete my account')).toBe(false)
    expect(matchesTyped('', 'delete my account')).toBe(false)
    expect(matchesTyped('delete  my account', 'delete my account')).toBe(false)
  })
})
