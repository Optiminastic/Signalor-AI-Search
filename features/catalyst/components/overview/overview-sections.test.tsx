import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  bandOrder,
  PromptBand,
  STRENGTH_COLOR,
  strengthOf,
} from '@/features/catalyst/components/overview/PromptBand'
import type { PromptEntry } from '@/features/catalyst/overview-prompts'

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
