'use client'

import { useEffect, useState } from 'react'

import { reviewBrandProfile, updateBrandProfile } from '@/lib/api/brand-profile'
import { useSession } from '@/lib/auth-client'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { EMPTY_PROFILE, toSections, type ProfileValues } from './profile-fields'
import { useMarketCompetitors } from './use-market-competitors'
import { useProfileDraft, type DraftState } from './use-profile-draft'

export interface ProfileEditor {
  draft: DraftState
  values: ProfileValues
  change: (values: ProfileValues) => void
  /** Competitors for a newly picked market are being fetched. */
  suggesting: boolean
  saving: boolean
  error: string
  /** Saves and approves the profile; true when it worked. */
  save: () => Promise<boolean>
}

/** The brand profile step: the draft, the owner's edits, and saving them. */
export function useProfileEditor(): ProfileEditor {
  const { orgId, setPrompts } = useOnboardingWizardStore()
  const { data: session } = useSession()
  const draft = useProfileDraft(orgId)
  const [values, setValues] = useState<ProfileValues>(EMPTY_PROFILE)
  const { change, suggesting } = useMarketCompetitors({ orgId, values, setValues })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (draft.status === 'ready') setValues(draft.values)
  }, [draft])

  const save = async (): Promise<boolean> => {
    if (draft.status !== 'ready') return false
    const email = session?.user?.email ?? ''
    setSaving(true)
    setError('')
    try {
      await updateBrandProfile(draft.slug, email, toSections(values, draft.profile))
      await reviewBrandProfile(draft.slug, email, 'approve')
      setPrompts([]) // prompts are written again from the approved profile
      return true
    } catch {
      setError("Couldn't save the profile. Try again.")
      return false
    } finally {
      setSaving(false)
    }
  }

  return { draft, values, change, suggesting, saving, error, save }
}
