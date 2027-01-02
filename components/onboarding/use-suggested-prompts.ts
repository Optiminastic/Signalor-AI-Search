'use client'

import { useEffect, useState } from 'react'

import { suggestPrompts } from '@/services/onboarding.service'
import { promptsMatchSite, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { usePromptVolumes, type PromptVolumes } from './use-prompt-volumes'

export const MAX_PROMPTS = 15

export interface SuggestedPrompts {
  prompts: string[]
  setPrompts: (prompts: string[]) => void
  volumes: PromptVolumes
  /** The prompts are in, their search volume isn't yet. */
  measuring: boolean
  /** Nothing to show yet: writing the prompts or measuring them. */
  busy: boolean
  validCount: number
}

/** Writes the prompts once per website, and keeps the owner's edits after that. */
export function useSuggestedPrompts(): SuggestedPrompts {
  const { companyName, siteUrl, orgId, prompts, promptsFor, setPrompts } =
    useOnboardingWizardStore()
  // Prompts saved for another website (an earlier brand in this tab) are rewritten.
  const fresh = promptsMatchSite({ prompts, promptsFor, siteUrl })
  const [loading, setLoading] = useState(!fresh)
  const volumes = usePromptVolumes(orgId, loading ? [] : prompts)
  // Prompts appear together with their search volume, never before it.
  const measuring = !loading && prompts.length > 0 && !volumes.ready

  useEffect(() => {
    if (fresh) return
    let active = true
    void suggestPrompts({ brandName: companyName, brandUrl: siteUrl, orgId }).then(suggested => {
      if (active) {
        setPrompts(suggested)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const busy = loading || measuring
  const validCount = prompts.filter(Boolean).length

  return { prompts, setPrompts, volumes, measuring, busy, validCount }
}
