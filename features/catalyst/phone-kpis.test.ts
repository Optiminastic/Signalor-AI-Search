import { describe, expect, it } from 'vitest'

import { phoneKpiNote, phoneKpis } from '@/features/catalyst/phone-kpis'
import type { Kpi } from '@/hooks/useOverviewKpis'

function kpi(key: Kpi['key'], value: number | null = 45, detail?: string): Kpi {
  return {
    key,
    label: key,
    help: '',
    color: '#000',
    value,
    previous: null,
    unit: '%',
    changeUnit: 'pts',
    comparedWith: '',
    state: value === null ? 'empty' : 'ready',
    detail,
  }
}

describe('phoneKpis', () => {
  it('keeps the three numbers, in the order of the design', () => {
    const all = [kpi('readiness'), kpi('sov'), kpi('citations'), kpi('traffic'), kpi('visibility')]
    expect(phoneKpis(all).map(k => k.key)).toEqual(['visibility', 'citations', 'readiness'])
  })

  it('leaves out a number the server did not send', () => {
    expect(phoneKpis([kpi('visibility')])).toHaveLength(1)
  })
})

describe('phoneKpiNote', () => {
  it('gives the counts behind the visibility', () => {
    const detail = '18 of 40 responses mentioned you, 9 with a citation'
    expect(phoneKpiNote(kpi('visibility', 45, detail))).toBe('18 of 40 answers name you')
    expect(phoneKpiNote(kpi('visibility', 45))).toBe('of AI answers name you')
  })

  it('says what the number is out of', () => {
    expect(phoneKpiNote(kpi('readiness', 77))).toBe('out of 100')
    expect(phoneKpiNote(kpi('citations', 13))).toContain('your site')
  })

  it('says when an empty number will come', () => {
    expect(phoneKpiNote(kpi('citations', null))).toContain('next analysis')
  })
})
