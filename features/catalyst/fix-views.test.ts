import { describe, expect, it } from 'vitest'

import { fixViews } from '@/features/catalyst/fix-views'
import type { Fix, FixGroup } from '@/lib/api/fixes'

function group(key: FixGroup['key'], count: number, severities: Fix['severity'][]): FixGroup {
  const items = severities.map((severity, id) => ({
    ...{ id, severity, title: 'x', why: '', kind: '', signalor: '' },
    ...{ pages_total: 0, pages: [], steps: [], locked: false },
  }))
  return { key, count, items }
}

describe('fixViews', () => {
  it('has the worst kind first and leaves out empty kinds', () => {
    const views = fixViews(group('on_page', 3, ['notice', 'critical', 'notice']))
    expect(views.map(v => [v.label, v.count])).toEqual([
      ['Critical', 1],
      ['Notices', 2],
    ])
  })

  it('puts the sites AI used before the other off-page fixes', () => {
    const views = fixViews(group('off_page', 5, ['warning']))
    expect(views.map(v => [v.key, v.count])).toEqual([
      ['sites', 4],
      ['warning', 1],
    ])
  })
})
