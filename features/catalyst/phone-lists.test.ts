import { describe, expect, it } from 'vitest'

import { citedNote, openRows, promptAnswers, readableLink } from '@/features/catalyst/phone-lists'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

function answer(engine: string, mentioned: boolean, checkedAt = '2026-12-31'): PromptEngineResult {
  return { id: 1, engine, engineLabel: engine, mentioned, checkedAt } as PromptEngineResult
}
const prompt = (results: PromptEngineResult[]): TrackedPrompt =>
  ({ id: 1, prompt: 'Best shoes?', results }) as TrackedPrompt

describe('promptAnswers', () => {
  it("uses each AI's latest answer only", () => {
    const row = promptAnswers(
      prompt([
        answer('chatgpt', false, '2026-12-01'),
        answer('chatgpt', true, '2026-12-31'),
        answer('gemini', false),
      ]),
    )
    expect(row.engines.map(e => [e.key, e.named])).toEqual([
      ['chatgpt', true],
      ['gemini', false],
    ])
    expect(row.named).toBe(1)
  })

  it('leaves out an AI the server hid', () => {
    const row = promptAnswers(
      prompt([answer('chatgpt', true), answer('Upgrade to see this', true)]),
    )
    expect(row.engines).toHaveLength(1)
    expect(row.hidden).toBe(1)
  })
})

describe('openRows', () => {
  it('counts the rows the server hid instead of listing them', () => {
    const rows = [{ name: 'Acme' }, { name: 'Upgrade to see this' }]
    expect(openRows(rows, r => r.name)).toEqual({ shown: [{ name: 'Acme' }], hidden: 1 })
  })
})

describe('readableLink', () => {
  it('keeps the address and drops the noise', () => {
    expect(readableLink('https://acme.com/blog/post/?utm_source=x#top')).toBe('acme.com/blog/post')
  })
})

describe('citedNote', () => {
  it('gives the share of links to your site', () => {
    const summary = { citations: 328, owned: 43 } as Parameters<typeof citedNote>[0]
    expect(citedNote(summary)).toBe('13% of links go to your site')
    expect(citedNote(undefined)).toBe('')
  })
})
