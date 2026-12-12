import { describe, expect, it } from 'vitest'

import {
  compactCount,
  displayUrl,
  formatCount,
  monthLabel,
  monthYear,
  shortDate,
  toCsv,
} from './profile-format'

describe('profile-format', () => {
  it('formats counts with separators and compact bar labels', () => {
    expect(formatCount(797518)).toBe('797,518')
    expect(compactCount(950)).toBe('950')
    expect(compactCount(7400)).toBe('7.4K')
    expect(compactCount(21000)).toBe('21K')
    expect(compactCount(125_000)).toBe('125K')
    expect(compactCount(1_250_000)).toBe('1.3M')
  })

  it('reads months and dates', () => {
    expect(monthLabel('2026-11')).toBe('Nov')
    expect(monthYear('2026-01')).toBe('Jan 2026')
    expect(shortDate('2026-10-05')).toBe('Oct 5, 2026')
    expect(shortDate(null)).toBe('—')
  })

  it('strips the scheme from URLs for display', () => {
    expect(displayUrl('https://blog.example.com/post/')).toBe('blog.example.com/post')
  })

  it('writes quoted CSV and escapes quotes', () => {
    expect(toCsv(['a', 'b'], [['x "y"', 3]])).toBe('"a","b"\r\n"x ""y""","3"')
  })
})
