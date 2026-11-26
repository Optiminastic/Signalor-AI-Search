import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { donutArcs, EngineDonut } from '@/features/catalyst/components/overview/EngineDonut'
import {
  bandOrder,
  PromptBand,
  STRENGTH_COLOR,
  strengthOf,
} from '@/features/catalyst/components/overview/PromptBand'
import type { EngineEntry } from '@/features/catalyst/overview-engines'
import type { PromptEntry } from '@/features/catalyst/overview-prompts'

const ENGINES: EngineEntry[] = [
  { engine: 'perplexity', value: 30, previous: 25, rank: 1, of: 5 },
  { engine: 'chatgpt', value: 10, previous: 12, rank: 3, of: 5 },
]

describe('EngineDonut', () => {
  it('sizes each arc by its share, leaving a gap, and starts each where the last ended', () => {
    const [a, b] = donutArcs([30, 10])
    expect(a && b).toBeTruthy()
    // 30 of 40 is three times 10 of 40 (before the fixed gap is taken off each).
    expect(((a?.length ?? 0) + 3) / ((b?.length ?? 0) + 3)).toBeCloseTo(3)
    expect(a?.offset).toBe(-0)
    expect(b?.offset).toBeCloseTo(-((a?.length ?? 0) + 3))
  })

  it('shows the average in the centre, or the engine being read', () => {
    const idle = renderToStaticMarkup(
      <EngineDonut engines={ENGINES} average={20} active={null} onActive={() => undefined} />,
    )
    expect(idle).toContain('>20%<')
    expect(idle).toContain('average')
    const reading = renderToStaticMarkup(
      <EngineDonut engines={ENGINES} average={20} active={1} onActive={() => undefined} />,
    )
    expect(reading).toContain('ChatGPT')
  })
})

const entry = (id: number, visibility: number): PromptEntry => ({
  id,
  prompt: `prompt ${id}`,
  visibility,
  avgPosition: visibility > 0 ? 2 : null,
  hits: [],
})

describe('PromptBand', () => {
  it('shades strong, partial and not named prompts', () => {
    expect([strengthOf(80), strengthOf(60), strengthOf(20), strengthOf(0)]).toEqual([
      'strong',
      'strong',
      'partial',
      'missing',
    ])
  })

  it('keeps the tracking order so strong prompts do not merge into one block', () => {
    expect(bandOrder([entry(3, 80), entry(1, 0), entry(2, 60)]).map(p => p.id)).toEqual([1, 2, 3])
  })

  it('draws a stripe per prompt and reads one out on hover', () => {
    const prompts = [entry(1, 80), entry(2, 0), entry(3, 40)]
    const idle = renderToStaticMarkup(
      <PromptBand prompts={prompts} active={null} onActive={() => undefined} />,
    )
    // A strong prompt gets a wide dark stripe, a partial one a thinner one, a missing one none.
    expect(idle).toContain(`width:max(2px, 80%);background-color:${STRENGTH_COLOR.strong}`)
    expect(idle).toContain(`width:max(2px, 40%);background-color:${STRENGTH_COLOR.partial}`)
    expect(idle.match(/width:max\(/g)).toHaveLength(2)
    expect(idle).toContain('Each stripe is one tracked prompt')
    const reading = renderToStaticMarkup(
      <PromptBand prompts={prompts} active={3} onActive={() => undefined} />,
    )
    expect(reading).toContain('prompt 3')
    expect(reading).toContain('40% of answers')
  })
})
