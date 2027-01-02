import { describe, expect, it } from 'vitest'

import { lessons } from '@/features/catalyst/competitor-advice'
import { neutralLabel, type AuditRow } from '@/features/catalyst/competitor-analysis'

function row(checks: [string, number | null][]): AuditRow {
  return {
    key: 'k',
    label: 'Pillar',
    you: 1,
    rival: 2,
    checks: checks.map(([label, gap]) => ({
      label: neutralLabel(label),
      you: 'No',
      rival: 'Yes',
      gap,
    })),
    main: null,
    reason: '',
  }
}

describe('lessons', () => {
  it('lists the widest leads first, each with a step and where to take it', () => {
    const found = lessons([row([['About page', 40]]), row([['Sites linking to you', 70]])])
    expect(found.map(l => l.label)).toEqual(['Sites linking to the site', 'About page'])
    expect(found[0]).toMatchObject({ place: { page: 'backlinks' }, you: 'No', rival: 'Yes' })
  })

  it('leaves out small leads, your own leads and checks not made on both sites', () => {
    const checks: [string, number | null][] = [
      ['Sitemap', 5],
      ['About page', -100],
      ['Contact details', null],
    ]
    expect(lessons([row(checks)])).toEqual([])
  })

  it('gives no advice on results, such as AI visibility', () => {
    expect(lessons([row([['AI visibility', 80]])])).toEqual([])
  })

  it('names the platform others mention the competitor on', () => {
    expect(lessons([row([['Others mention you on Reddit', 50]])])[0]?.advice).toContain('Reddit')
  })

  it('stops at five', () => {
    const labels = ['About page', 'Sitemap', 'Contact details', 'Domain rating', 'Recently updated']
    const checks = [...labels, 'First-hand experience'].map((l): [string, number] => [l, 50])
    expect(lessons([row(checks)])).toHaveLength(5)
  })
})
