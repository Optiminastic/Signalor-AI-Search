import { describe, expect, it } from 'vitest'

import { accessState } from '@/features/catalyst/access'

describe('accessState', () => {
  it('is visible when the server sent no access map, so nothing is hidden by mistake', () => {
    expect(accessState(undefined, 'competitors')).toBe('visible')
    expect(accessState({}, 'competitors')).toBe('visible')
  })

  it('returns the state the server set for the section', () => {
    const map = { competitors: 'blurred', backlinks: 'locked', prompts: 'visible' } as const
    expect(accessState(map, 'competitors')).toBe('blurred')
    expect(accessState(map, 'backlinks')).toBe('locked')
    expect(accessState(map, 'prompts')).toBe('visible')
  })

  it('treats a section the server did not mention as visible', () => {
    expect(accessState({ backlinks: 'locked' }, 'reports')).toBe('visible')
  })
})
