import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * The owner's decisions on Page Enhancer rewrites: Accept or Skip, their own edit of the
 * new copy, and when it went on the site. Keyed by brand, page and the rewrite's text,
 * so a choice survives leaving the page, a reload and a rescan that suggests the same
 * change. Kept on this device; the rewrites themselves live on the server.
 */

export type Decision = 'accept' | 'skip'

export interface EditChoice {
  decision?: Decision
  /** The owner's version of the new copy, when they edited it. */
  text?: string
  /** ISO time the change was applied to the site. */
  appliedAt?: string
}

interface EnhancerChoicesState {
  choices: Record<string, EditChoice>
  /** Pick a decision; picking the same one again clears it. */
  decide: (key: string, decision: Decision) => void
  setText: (key: string, text: string) => void
  markApplied: (keys: string[]) => void
}

function patch(
  choices: Record<string, EditChoice>,
  key: string,
  next: Partial<EditChoice>,
): Record<string, EditChoice> {
  return { ...choices, [key]: { ...choices[key], ...next } }
}

export const useEnhancerChoicesStore = create<EnhancerChoicesState>()(
  persist(
    set => ({
      choices: {},
      decide: (key, decision) =>
        set(state => {
          const same = state.choices[key]?.decision === decision
          return { choices: patch(state.choices, key, { decision: same ? undefined : decision }) }
        }),
      setText: (key, text) => set(state => ({ choices: patch(state.choices, key, { text }) })),
      markApplied: keys =>
        set(state => {
          const at = new Date().toISOString()
          let choices = state.choices
          for (const key of keys) choices = patch(choices, key, { appliedAt: at })
          return { choices }
        }),
    }),
    { name: 'signalor.enhancer-choices' },
  ),
)
