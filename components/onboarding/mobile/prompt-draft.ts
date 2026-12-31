/** The most prompts a brand can track from a phone. */
export const MAX_PHONE_PROMPTS = 10

/** A prompt being written. An index past the end of the list is a new one. */
export interface PromptDraft {
  index: number
  text: string
}

/** The prompts with what is being written included. Left empty: nothing added, nothing changed. */
export function withDraft(prompts: string[], draft: PromptDraft | null): string[] {
  const text = draft?.text.trim()
  if (!draft || !text) return prompts
  const next = [...prompts]
  next[Math.min(draft.index, prompts.length)] = text
  return [...new Set(next)]
}
