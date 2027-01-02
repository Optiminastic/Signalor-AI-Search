import { describe, expect, it } from 'vitest'

import {
  isLearning,
  learningCount,
  learningNote,
  LEARNING_MIN_ANSWERS,
} from '@/features/catalyst/components/prompt-tracker/learning-phase'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

function prompt(answers: number | undefined): TrackedPrompt {
  return { id: 1, prompt: 'p', answers } as TrackedPrompt
}

describe('learning phase', () => {
  it('learns until two sweeps of the four engines are in', () => {
    expect(LEARNING_MIN_ANSWERS).toBe(8)
    expect(isLearning(prompt(0))).toBe(true)
    expect(isLearning(prompt(7))).toBe(true)
    expect(isLearning(prompt(8))).toBe(false)
  })

  it('never learns when the response count is unknown', () => {
    expect(isLearning(prompt(undefined))).toBe(false)
  })

  it('says how many responses are in', () => {
    expect(learningNote(prompt(3))).toContain('3 of 8')
  })

  it('counts the prompts still learning', () => {
    expect(learningCount([prompt(1), prompt(9), prompt(4), prompt(undefined)])).toBe(2)
  })
})
