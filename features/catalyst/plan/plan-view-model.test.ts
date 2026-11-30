import { describe, expect, it } from 'vitest'

import { DEFAULT_LAGS, forecast } from '@/features/catalyst/plan/plan-forecast'
import { SAMPLE_DELIVERABLES } from '@/features/catalyst/plan/plan-sample'
import { filterDeliverables, timelineSteps } from '@/features/catalyst/plan/plan-view-model'

const byId = (id: string) => {
  const d = SAMPLE_DELIVERABLES.find(x => x.id === id)
  if (!d) throw new Error(`no sample ${id}`)
  return d
}
const steps = (id: string) => timelineSteps(byId(id), forecast(byId(id), DEFAULT_LAGS))

describe('filterDeliverables', () => {
  it('keeps everything, one pillar, or what waits on the client', () => {
    expect(filterDeliverables(SAMPLE_DELIVERABLES, 'all')).toHaveLength(5)
    expect(filterDeliverables(SAMPLE_DELIVERABLES, 'schema').map(d => d.id)).toEqual([
      'sample-1',
      'sample-5',
    ])
    expect(filterDeliverables(SAMPLE_DELIVERABLES, 'awaiting_client').map(d => d.id)).toEqual([
      'sample-2',
      'sample-4',
    ])
  })
})

describe('timelineSteps', () => {
  it('shows actual dates, the live lag and the verified impact once done', () => {
    expect(steps('sample-1')).toEqual([
      { label: 'Shared', value: 'Nov 2', state: 'done' },
      { label: 'Live', value: 'Nov 18 (16d)', state: 'done', emphasis: 'positive' },
      { label: 'Impact', value: '+8 pts vis', state: 'done', emphasis: 'positive' },
    ])
  })

  it('estimates live and the impact window while waiting on the client', () => {
    const [, live, impact] = steps('sample-2')
    expect(live).toEqual({ label: 'Live', value: 'Est. Nov 30', state: 'estimate' })
    expect(impact.value).toBe('Dec 14–Dec 21')
  })

  it('shows no forecast at all before it is shared', () => {
    expect(steps('sample-5').map(s => s.value)).toEqual(['Not shared', '-', '-'])
  })
})
