import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  barAt,
  barCenter,
  gridValues,
  labelStep,
  PAD_LEFT,
  PAD_TOP,
  stackSegments,
  yOfValue,
  type Frame,
} from '@/features/catalyst/components/overview/stacked-bars'
import { StackedBarChart } from '@/features/catalyst/components/overview/StackedBarChart'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

const FRAME: Frame = { width: 840, height: 300, max: 20, count: 4 }

describe('stacked bar geometry', () => {
  it('puts the max on the top gridline and 0 on the baseline', () => {
    expect(yOfValue(20, FRAME)).toBe(PAD_TOP)
    expect(yOfValue(0, FRAME)).toBeGreaterThan(yOfValue(10, FRAME))
  })

  it('stacks segments bottom-up without gaps', () => {
    const [first, second] = stackSegments(
      [
        { key: 'a', value: 5 },
        { key: 'b', value: 10 },
      ],
      FRAME,
    )
    expect(first?.y).toBeCloseTo(yOfValue(5, FRAME))
    expect((second?.y ?? 0) + (second?.height ?? 0)).toBeCloseTo(first?.y ?? -1)
    expect(second?.y).toBeCloseTo(yOfValue(15, FRAME))
  })

  it('maps a pointer position to its bar and clamps outside the plot', () => {
    expect(barAt(barCenter(2, FRAME), FRAME)).toBe(2)
    expect(barAt(0, FRAME)).toBe(0)
    expect(barAt(PAD_LEFT + 10_000, FRAME)).toBe(3)
  })

  it('spaces gridlines evenly and thins labels past eight bars', () => {
    expect(gridValues(20)).toEqual([0, 5, 10, 15, 20])
    expect(labelStep(8)).toBe(1)
    expect(labelStep(12)).toBe(2)
  })
})

const SERIES: PlayerSeries[] = [
  { key: 'you', label: 'Signalor', domain: '', color: '#4F8EF7', points: [2, 6], isBrand: true },
  {
    key: 'rival',
    label: 'Otterly',
    domain: '',
    color: '#F06BAA',
    points: [7.5, 0],
    isBrand: false,
  },
]

function render(series = SERIES): string {
  return renderToStaticMarkup(
    <StackedBarChart
      series={series}
      labels={['Nov 5', 'Nov 12']}
      width={840}
      height={300}
      max={20}
      label="Visibility vs competitors"
    />,
  )
}

describe('StackedBarChart', () => {
  it('highlights the latest analysis by default, striped and labelled', () => {
    const html = render()
    expect(html).toContain('fill="url(#')
    expect(html).toMatch(/font-weight="600"[^>]*>Nov 12</)
  })

  it('lists every brand at the active bar in the dark readout, yours marked', () => {
    const html = render()
    expect(html).toContain('Nov 12')
    expect(html).toContain('>6%<')
    expect(html).toContain('>0%<')
    expect(html).toContain('(you)')
  })

  it('keeps an all-zero analysis visible as a baseline mark', () => {
    const zeros: PlayerSeries[] = SERIES.map(s => ({ ...s, points: [0, 0] }))
    expect(render(zeros)).toContain('height="2"')
  })

  it('is keyboard reachable with an accessible name', () => {
    expect(render()).toContain('tabindex="0"')
    expect(render()).toContain('Visibility vs competitors. Use the left and right arrow keys')
  })
})
