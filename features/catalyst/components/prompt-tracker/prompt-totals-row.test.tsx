import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  promptTotals,
  PromptTotalsRow,
} from '@/features/catalyst/components/prompt-tracker/PromptTotalsRow'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

const row = (mentions: number, runs: number): TrackedPrompt =>
  ({ mentions, runs }) as unknown as TrackedPrompt
const render = (prompts: TrackedPrompt[]): string =>
  renderToStaticMarkup(
    <table>
      <PromptTotalsRow prompts={prompts} />
    </table>,
  )

describe('prompt totals', () => {
  it('adds up the responses', () => {
    expect(promptTotals([row(4, 4), row(1, 4), row(0, 2)])).toEqual({
      prompts: 3,
      mentions: 5,
      runs: 10,
    })
  })

  it('shows the total under the brand mentions column', () => {
    const html = render([row(4, 4), row(1, 4)])
    expect(html).toContain('2 prompts, 8 AI responses')
    expect(html).toContain('Named in 5 of 8 AI responses')
    expect(html).not.toContain('%</td>')
  })

  it('stays away for one prompt or before any response', () => {
    expect(render([row(4, 4)])).not.toContain('Total')
    expect(render([row(0, 0), row(0, 0)])).not.toContain('Total')
  })
})
