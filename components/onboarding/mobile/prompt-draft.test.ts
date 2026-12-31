import { describe, expect, it } from 'vitest'

import { withDraft } from './prompt-draft'

describe('withDraft', () => {
  const prompts = ['best ev?', 'cheapest ev?']

  it('changes the prompt being edited', () => {
    expect(withDraft(prompts, { index: 0, text: ' safest ev? ' })).toEqual([
      'safest ev?',
      'cheapest ev?',
    ])
  })

  it('adds a new prompt at the end', () => {
    expect(withDraft(prompts, { index: 2, text: 'longest range?' })).toHaveLength(3)
  })

  it('keeps the list as it was when nothing is written', () => {
    expect(withDraft(prompts, { index: 0, text: '  ' })).toBe(prompts)
    expect(withDraft(prompts, { index: 2, text: '' })).toBe(prompts)
    expect(withDraft(prompts, null)).toBe(prompts)
  })

  it('does not add the same prompt twice', () => {
    expect(withDraft(prompts, { index: 2, text: 'best ev?' })).toEqual(prompts)
  })
})
