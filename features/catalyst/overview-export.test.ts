import { describe, expect, it } from 'vitest'

import { overviewCsv } from '@/features/catalyst/overview-export'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const SERIES: PlayerSeries[] = [
  { key: 'you', label: 'Signalor', domain: '', color: '#000', points: [2, 6], isBrand: true },
  { key: 'r', label: 'Acme, Inc', domain: '', color: '#000', points: [7.5, 0], isBrand: false },
]

describe('overviewCsv', () => {
  const csv = overviewCsv(
    [
      { label: 'AI visibility', value: 6, previous: 2, unit: '%' },
      { label: 'AI traffic', value: null, previous: null, unit: '' },
    ],
    SERIES,
    ['Nov 5', 'Nov 12'],
  )
  const lines = csv.trim().split('\n')

  it('lists the headline numbers with their previous values', () => {
    expect(lines[0]).toBe('Metric,Value,Previous,Unit')
    expect(lines[1]).toBe('AI visibility,6,2,%')
    expect(lines[2]).toBe('AI traffic,,,number')
  })

  it('adds each brand per analysis, quoting names with commas and marking yours', () => {
    expect(lines[4]).toBe('Analysis,Signalor (you),"Acme, Inc"')
    expect(lines[5]).toBe('Nov 5,2,7.5')
    expect(lines[6]).toBe('Nov 12,6,0')
  })
})
