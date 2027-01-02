import { describe, expect, it } from 'vitest'

import type { TaskDetail } from '@/hooks/useTaskDetail'

import {
  activityOf,
  findingDetail,
  findPages,
  guideText,
  liftLabel,
  neighboursOf,
  pagePath,
  pagesCsv,
} from './action-page-model'

const task = (over: Partial<TaskDetail>): TaskDetail =>
  ({
    createdAt: '2026-12-17T10:00:00Z',
    startedAt: '',
    completedAt: '',
    verifiedAt: '',
    verificationMessage: '',
    measuredLift: null,
    ...over,
  }) as TaskDetail

describe('neighboursOf', () => {
  it('gives the actions on both sides', () => {
    expect(neighboursOf([5, 9, 7], 9)).toEqual({ position: 2, total: 3, previous: 5, next: 7 })
  })

  it('stops at the ends, and knows nothing about an action outside the list', () => {
    expect(neighboursOf([5, 9], 5).previous).toBeNull()
    expect(neighboursOf([5, 9], 9).next).toBeNull()
    expect(neighboursOf([5, 9], 1)).toEqual({ position: 0, total: 2, previous: null, next: null })
  })
})

describe('pages', () => {
  const pages = ['https://a.co/services/Ads?x=1', 'https://a.co/']

  it('shows the path, and searches without minding capitals', () => {
    expect(pagePath(pages[0])).toBe('/services/Ads?x=1')
    expect(pagePath('not a url')).toBe('not a url')
    expect(findPages(pages, ' ads ')).toEqual([pages[0]])
    expect(findPages(pages, '')).toHaveLength(2)
  })

  it('writes a CSV that a spreadsheet cannot run as a formula', () => {
    const csv = pagesCsv(['=HYPERLINK("x")'], 'Say "hi"')
    expect(csv).toBe('"Page URL","Problem"\r\n"\'=HYPERLINK(""x"")","Say ""hi"""')
  })
})

describe('activityOf', () => {
  it('lists only what was recorded, oldest first', () => {
    const log = activityOf(task({ startedAt: '2026-12-18T10:00:00Z' }))
    expect(log.map(e => e.date)).toEqual(['Dec 17, 2026', 'Dec 18, 2026'])
  })

  it('keeps the reason of a failed check, and drops it once verified', () => {
    const failed = task({ verificationMessage: 'Still there.' })
    expect(activityOf(failed).at(-1)?.text).toBe('Last check: Still there.')
    const passed = { ...failed, verifiedAt: '2026-12-20T10:00:00Z' }
    expect(activityOf(passed).at(-1)?.text).toContain('confirmed fixed')
  })
})

describe('the written text', () => {
  it('drops what the page already says elsewhere', () => {
    const why = 'Errors waste links.'
    expect(findingDetail({ why, description: 'Found on 10 pages.' })).toBe('')
    expect(findingDetail({ why, description: 'Found on 1 page.\nTechnical detail: 66%' })).toBe(
      'Technical detail: 66%',
    )
    expect(findingDetail({ why, description: `${why} More here.` })).toBe('More here.')
  })

  it('points to the page list where it is now', () => {
    expect(guideText('1. Open each page listed below.')).toBe('1. Open each page listed above.')
  })
})

describe('liftLabel', () => {
  it('never promises a number before it is measured', () => {
    expect(liftLabel(task({}))).toBeNull()
    expect(liftLabel(task({ measuredLift: 4 }))).toBe('+4 pts')
    expect(liftLabel(task({ measuredLift: -1 }))).toBe('-1 pts')
  })
})
