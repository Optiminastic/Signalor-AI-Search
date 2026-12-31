import { describe, expect, it } from 'vitest'

import { changeLabel, needsCheck, positionLabel, type KeywordRow } from './keyword-view-model'

const NOW = new Date('2026-12-31T12:00:00Z')

function row(patch: Partial<KeywordRow> = {}): KeywordRow {
  return {
    keyword: 'running shoes',
    position: 4,
    previousPosition: 6,
    change: 2,
    url: 'https://acme.example/shoes',
    title: 'Shoes',
    checkedAt: '2026-12-30T12:00:00Z',
    locked: false,
    ...patch,
  }
}

describe('positionLabel', () => {
  it('shows the Google place', () => {
    expect(positionLabel(row())).toBe('#4')
  })

  it('says so when the brand is outside the results read', () => {
    expect(positionLabel(row({ position: null }))).toBe('Not in top 20')
  })

  it('says it has not been checked yet when there is no check', () => {
    expect(positionLabel(row({ position: null, checkedAt: null }))).toBe('Checking...')
  })

  it('hides the value of a masked row', () => {
    expect(positionLabel(row({ position: 0, locked: true }))).toBe('-')
  })
})

describe('changeLabel', () => {
  it('names places gained and lost', () => {
    expect(changeLabel(row({ change: 2 }))).toEqual({ text: 'Up 2', tone: 'up' })
    expect(changeLabel(row({ change: -3 }))).toEqual({ text: 'Down 3', tone: 'down' })
  })

  it('is neutral when nothing moved or there is no earlier check', () => {
    expect(changeLabel(row({ change: 0 }))).toEqual({ text: 'No change', tone: 'flat' })
    expect(changeLabel(row({ change: null }))).toEqual({ text: '-', tone: 'flat' })
  })
})

describe('needsCheck', () => {
  it('is true for a keyword never checked', () => {
    expect(needsCheck([row({ checkedAt: null })], NOW)).toBe(true)
  })

  it('is true once the newest check is over a week old', () => {
    expect(needsCheck([row({ checkedAt: '2026-12-20T12:00:00Z' })], NOW)).toBe(true)
  })

  it('is false when every keyword was checked this week', () => {
    expect(needsCheck([row()], NOW)).toBe(false)
  })

  it('ignores masked rows and an empty list', () => {
    expect(needsCheck([row({ locked: true, checkedAt: null })], NOW)).toBe(false)
    expect(needsCheck([], NOW)).toBe(false)
  })
})
