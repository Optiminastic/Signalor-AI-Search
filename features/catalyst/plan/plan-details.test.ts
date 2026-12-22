import { describe, expect, it } from 'vitest'

import { forecastFormula, newDeliverableSchema } from '@/features/catalyst/plan/plan-details'
import { learnedLags } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'

const summary = learnedLags(SAMPLE_DELIVERABLES)
const byId = (id: string) => {
  const d = SAMPLE_DELIVERABLES.find(x => x.id === id)
  if (!d) throw new Error(`no sample ${id}`)
  return d
}

describe('forecastFormula', () => {
  it('shows the actual lag, live date and verified impact once delivered', () => {
    expect(forecastFormula(byId('sample-1'), summary).map(r => r.value)).toEqual([
      '16d (actual)',
      '14–21d (estimate)',
      'Nov 18',
      '+8 pts vis (verified)',
    ])
  })

  it('shows the median lag and estimated dates while waiting on the client', () => {
    const [lag, , live, impact] = forecastFormula(byId('sample-2'), summary)
    expect(lag?.value).toBe('16d (median estimate)')
    expect(live?.value).toBe('Est. Nov 30')
    expect(impact?.value).toBe('Dec 14–Dec 21')
  })

  it('marks a default lag, and gives no dates before sharing', () => {
    const [lag, , live, impact] = forecastFormula(byId('sample-4'), summary)
    expect(lag?.value).toBe('12d (default estimate)')
    const unshared = forecastFormula(byId('sample-5'), summary)
    expect([unshared[2]?.value, unshared[3]?.value]).toEqual(['Not shared yet', 'Not shared yet'])
    expect(live?.value).toBe('Est. Dec 2')
    expect(impact?.value).toBe('Dec 16–Dec 23')
  })
})

describe('newDeliverableSchema', () => {
  it('accepts a titled deliverable with a pillar and owner, trimming the title', () => {
    const parsed = newDeliverableSchema.safeParse({
      title: '  Fix sitemap  ',
      pillar: 'technical',
      owner: 'agency',
    })
    expect(parsed.success && parsed.data.title).toBe('Fix sitemap')
  })

  it('rejects a too-short title or an unknown pillar', () => {
    expect(
      newDeliverableSchema.safeParse({ title: 'ab', pillar: 'technical', owner: 'agency' }).success,
    ).toBe(false)
    expect(
      newDeliverableSchema.safeParse({ title: 'Fix it', pillar: 'seo', owner: 'agency' }).success,
    ).toBe(false)
  })
})
