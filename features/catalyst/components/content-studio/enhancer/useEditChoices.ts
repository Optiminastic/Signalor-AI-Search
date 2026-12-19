'use client'

import { useCallback } from 'react'

import type { SectionEdit } from '@/lib/api/content-sections'
import {
  useEnhancerChoicesStore,
  type Decision,
  type EditChoice,
} from '@/stores/useEnhancerChoicesStore'

import { editKey, type ChoiceLookup, type ChoiceScope } from './edit-choices'

export interface EditChoices {
  lookup: ChoiceLookup
  decide: (edit: SectionEdit, decision: Decision) => void
  setText: (edit: SectionEdit, text: string) => void
  markApplied: (keys: string[]) => void
}

const NONE: EditChoice = {}

/** The owner's saved Accept / Skip / edits for one brand page, kept on this device. */
export function useEditChoices(scope: ChoiceScope): EditChoices {
  const choices = useEnhancerChoicesStore(s => s.choices)
  const decideKey = useEnhancerChoicesStore(s => s.decide)
  const setTextKey = useEnhancerChoicesStore(s => s.setText)
  const markApplied = useEnhancerChoicesStore(s => s.markApplied)
  const lookup = useCallback<ChoiceLookup>(
    edit => choices[editKey(scope, edit)] ?? NONE,
    [choices, scope],
  )
  return {
    lookup,
    decide: (edit, decision) => decideKey(editKey(scope, edit), decision),
    setText: (edit, text) => setTextKey(editKey(scope, edit), text),
    markApplied,
  }
}
