import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

/**
 * AI answers needed before a prompt's visibility can be trusted: two full sweeps over
 * the four engines. One answer per engine can swing a score from 0 to 100, so until then
 * the prompt is in its learning phase.
 */
export const LEARNING_MIN_ANSWERS = 8

/** Answers checked across every engine and date, however the table is filtered. */
function answersChecked(prompt: TrackedPrompt): number | null {
  return prompt.answers ?? null
}

/** True while the prompt has too few answers to trust its score. Unknown counts never learn. */
export function isLearning(prompt: TrackedPrompt): boolean {
  const answers = answersChecked(prompt)
  return answers !== null && answers < LEARNING_MIN_ANSWERS
}

/** What the "Learning" badge explains on hover. */
export function learningNote(prompt: TrackedPrompt): string {
  const answers = answersChecked(prompt) ?? 0
  return `Learning phase: ${String(answers)} of ${String(LEARNING_MIN_ANSWERS)} AI responses checked. The score can still swing a lot until more responses are in.`
}

/** How many of these prompts are still learning. */
export function learningCount(prompts: TrackedPrompt[]): number {
  return prompts.filter(isLearning).length
}
