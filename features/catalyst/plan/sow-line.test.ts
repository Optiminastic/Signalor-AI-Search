import { describe, expect, it } from 'vitest'

import { applyEdits, type SowActivity } from '@/features/catalyst/plan/master-sow'
import { MASTER_SOW } from '@/features/catalyst/plan/master-sow-data'
import { indexActivities, sowLineOf } from '@/features/catalyst/plan/sow-line'

const byId = indexActivities(MASTER_SOW)
const first = MASTER_SOW[0] as SowActivity

describe('sowLineOf', () => {
  it('reads the quantity and SLA of the activity named at the start of the title', () => {
    expect(sowLineOf(`${first.id} · ${first.activity}`, byId)).toEqual({
      id: first.id,
      qty: first.qty,
      sla: first.sla,
    })
  })

  it('is null for a deliverable that is not an SOW activity', () => {
    expect(sowLineOf('Missing H1 Tag', byId)).toBeNull()
    expect(sowLineOf('Fix robots.txt', byId)).toBeNull()
  })

  it('is null for an id the template does not have', () => {
    expect(sowLineOf('ZZZ-99 · Something else', byId)).toBeNull()
  })

  it('needs the id at the start, with the dot separator', () => {
    expect(sowLineOf(`Review ${first.id} · ${first.activity}`, byId)).toBeNull()
    expect(sowLineOf(`${first.id} ${first.activity}`, byId)).toBeNull()
  })

  it('shows the quantity and SLA the agency edited on the sheet', () => {
    const edited = indexActivities(
      applyEdits(MASTER_SOW, { [first.id]: { qty: '120 pages', sla: '5 Business Days' } }),
    )
    expect(sowLineOf(`${first.id} · ${first.activity}`, edited)).toMatchObject({
      qty: '120 pages',
      sla: '5 Business Days',
    })
  })
})
