import { describe, expect, it } from 'vitest'

import { sourceAction } from '@/features/catalyst/source-action'

describe('sourceAction', () => {
  it('compares against a competitor', () => {
    expect(sourceAction({ isBrand: false, isCompetitor: true })).toEqual({
      label: 'Compare',
      page: 'visibility',
      query: '?tab=competitors',
    })
  })

  it('sends any other site to Citation Gaps to get listed', () => {
    expect(sourceAction({ isBrand: false, isCompetitor: false })?.label).toBe('Get listed')
    expect(sourceAction({ isBrand: false, isCompetitor: false })?.query).toBe('?tab=gaps')
  })

  it('offers nothing for your own site', () => {
    expect(sourceAction({ isBrand: true, isCompetitor: false })).toBeNull()
  })
})
