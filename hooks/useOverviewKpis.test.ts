import { describe, expect, it } from 'vitest'

import { answersDetail } from '@/hooks/useOverviewKpis'

describe('answersDetail', () => {
  it('says how many answers mentioned you and how many cited your site', () => {
    expect(answersDetail({ current: 15, naming: 12, naming_cited: 12 })).toBe(
      '12 of 15 answers mentioned you, 12 with a citation',
    )
  })

  it('leaves out the citation part when the server does not send it', () => {
    expect(answersDetail({ current: 15, naming: 3 })).toBe('3 of 15 answers mentioned you')
  })

  it('shows nothing before any answer has run', () => {
    expect(answersDetail({ current: 0, naming: 0, naming_cited: 0 })).toBeUndefined()
    expect(answersDetail(undefined)).toBeUndefined()
  })
})
