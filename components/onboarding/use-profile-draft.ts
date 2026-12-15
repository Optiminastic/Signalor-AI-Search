'use client'

import { useEffect, useState } from 'react'

import type { BrandProfile } from '@/lib/api/brand-profile'
import { draftBrandProfile } from '@/lib/api/onboarding-profile'

import { EMPTY_PROFILE, toValues, type ProfileValues } from './profile-fields'

export type DraftState =
  | { status: 'reading' }
  | { status: 'failed' }
  | { status: 'ready'; slug: string; profile: BrandProfile; values: ProfileValues }

/** Drafts (or loads) the brand's profile once for the brand created in the website step. */
export function useProfileDraft(orgId: number | null): DraftState {
  const [state, setState] = useState<DraftState>({ status: 'reading' })

  useEffect(() => {
    if (!orgId) {
      setState({ status: 'failed' })
      return
    }
    let active = true
    setState({ status: 'reading' })
    draftBrandProfile(orgId)
      .then(({ slug, profile }) => {
        if (!active) return
        if (!profile) return setState({ status: 'failed' })
        setState({
          status: 'ready',
          slug,
          profile,
          values: { ...EMPTY_PROFILE, ...toValues(profile) },
        })
      })
      .catch(() => active && setState({ status: 'failed' }))
    return () => {
      active = false
    }
  }, [orgId])

  return state
}
