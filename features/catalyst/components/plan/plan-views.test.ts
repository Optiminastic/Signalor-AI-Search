import { describe, expect, it } from 'vitest'

import { DEFAULT_PLAN_VIEW, PLAN_VIEWS } from '@/features/catalyst/components/plan/PlanToolbar'

describe('Plan views', () => {
  it('lists the Master SOW Sheet first, then the Smart Forecast, then SOW & Governance', () => {
    expect(PLAN_VIEWS.map(v => v.value)).toEqual(['master', 'forecast', 'sow'])
  })

  it('opens on the Master SOW Sheet', () => {
    expect(DEFAULT_PLAN_VIEW).toBe('master')
  })

  it('opens on the first view in the dropdown', () => {
    expect(PLAN_VIEWS[0]?.value).toBe(DEFAULT_PLAN_VIEW)
  })
})
